// Enroll once, verify before every session. An emailed one-time code is the
// only path past a failed check.
import sharp from "sharp";
import { randomUUID, randomInt } from "node:crypto";
import { learnerOrgPolicy } from "../orgAdmin/settings.js";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth, type AuthedRequest } from "../auth/middleware.js";
import { SESSION_COOKIE, hashToken } from "../auth/tokens.js";
import { sendFaceFallbackOtpEmail, sendFacePhotoUpdateCodeEmail } from "../auth/mailer.js";
import { recordAudit } from "../audit/service.js";
import { notify } from "../notifications/service.js";
import { staffCanSeeUser } from "../admin/staff.js";
import { detectFaces, cropFace } from "./detect.js";
import { assessQuality } from "./quality.js";
import { scoreLiveness } from "./liveness.js";
import { embedFace, cosineSimilarity, embeddingToBuffer, bufferToEmbedding, MATCH_THRESHOLD, UNCERTAIN_FLOOR } from "./embed.js";
import { faceCheckSignal } from "../proctoring/alerts.js";

export const faceRouter = Router();

const ENROLLMENT_UPLOADS_DIR = path.join(process.cwd(), "uploads", "face-enrollment");
const CHECK_UPLOADS_DIR = path.join(process.cwd(), "uploads", "face-check");

// Skipped outside production so local QA never gets locked out.
const faceCheckLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  // The in-test check runs about once a minute, on top of the start checks.
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV !== "production",
  handler: (_req, res) => {
    res.status(429).json({ error: "too_many_attempts" });
  },
});

// Only mismatch/uncertain burn a retry — retakes and spoofs don't.
const RETRY_LIMIT = 2;
// Separate, more lenient limit for no_face/multiple_faces/error — usually just lighting/camera,
// not an identity signal, but still needs an escape hatch instead of an infinite retry loop.
const ENVIRONMENTAL_RETRY_LIMIT = 3;
export const FALLBACK_ELIGIBLE_DECISIONS = ["mismatch", "uncertain", "no_face", "multiple_faces", "error"];

const OTP_TTL_MS = 10 * 60 * 1000;
// Shared by request and verify — a code is only 6 digits, so the verify side
// especially needs this to make brute-forcing impractical.
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV !== "production",
  handler: (_req, res) => {
    res.status(429).json({ error: "too_many_attempts" });
  },
});

// Guards against comparing an embedding from a since-replaced model.
const EMBEDDING_BYTES = 512 * Float32Array.BYTES_PER_ELEMENT;
function isCompatibleEmbedding(embedding: Buffer): boolean {
  return embedding.byteLength === EMBEDDING_BYTES;
}

function decodeImage(base64: string): Buffer {
  return Buffer.from(base64, "base64");
}

const enrollmentSchema = z
  .object({
    consentGiven: z.literal(true),
    // One shot (older clients) or up to 3 taken a moment apart; 3 are averaged.
    imageBase64: z.string().optional(),
    imagesBase64: z.array(z.string()).min(1).max(3).optional(),
    // Replacing an existing photo: the proof from a face check or an emailed code.
    proofId: z.string().uuid().optional(),
  })
  .refine((b) => !!b.imageBase64 || !!b.imagesBase64?.length, { message: "image_required" });

// A learner may replace their own photo this many times in 30 days.
export const FACE_UPDATES_PER_30_DAYS = 3;
const PROOF_TTL_MS = 15 * 60 * 1000;

async function selfUpdatesLast30Days(userId: string): Promise<number> {
  const r = await pool.query(
    `SELECT count(*)::int AS n FROM face_enrollment_changes WHERE user_id = $1 AND kind = 'self_update' AND created_at > now() - interval '30 days'`,
    [userId],
  );
  return r.rows[0].n;
}

// After the person withdrew face consent (and no staff reset since), a new
// photo needs an emailed code: otherwise withdrawing would swap a face freely.
async function enrolAfterWithdrawal(userId: string): Promise<boolean> {
  const r = await pool.query(`SELECT kind FROM face_enrollment_changes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`, [userId]);
  return r.rows[0]?.kind === "withdrawn";
}

// A real test (or a candidate's assessment) open right now: no photo change mid-test.
async function realTestOpen(userId: string): Promise<boolean> {
  const r = await pool.query(
    `SELECT 1 FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.user_id = $1 AND s.session_type = 'mocktest' AND s.completed_at IS NULL AND s.started_at > now() - interval '1 day'
       AND (s.delivery_mode = 'certified' OR u.role = 'candidate') LIMIT 1`,
    [userId],
  );
  return !!r.rowCount;
}

// The average of several embeddings, scaled back to unit length.
function averageEmbedding(list: Float32Array[]): Float32Array {
  const out = new Float32Array(list[0].length);
  for (const e of list) for (let i = 0; i < out.length; i++) out[i] += e[i];
  let n = 0;
  for (let i = 0; i < out.length; i++) n += out[i] * out[i];
  n = Math.sqrt(n) || 1;
  for (let i = 0; i < out.length; i++) out[i] /= n;
  return out;
}

// Tells the learner's Org Admins that their face photo was replaced.
async function tellOrgAdmins(userId: string, text: string) {
  const r = await pool.query(
    `SELECT a.id, coalesce(nullif(concat_ws(' ', u.first_name, u.last_name), ''), u.email) AS name
     FROM users u JOIN tenants t ON t.id = u.tenant_id AND t.type = 'cohort'
     JOIN users a ON a.tenant_id = u.tenant_id AND a.role = 'org_admin' AND a.deleted_at IS NULL
     WHERE u.id = $1`,
    [userId],
  );
  for (const a of r.rows) {
    await notify({
      userId: a.id,
      kind: "integrity_flag",
      title: "Face photo updated",
      body: text.replace("{{name}}", a.name),
      dedupeKey: `face-photo:${userId}:${new Date().toISOString().slice(0, 16)}:${a.id}`,
    }).catch(() => null);
  }
}

faceRouter.post("/enrollment", requireAuth, faceCheckLimiter, async (req: AuthedRequest, res, next) => {
  const client = await pool.connect();
  try {
    const body = enrollmentSchema.parse(req.body);
    const images = (body.imagesBase64 ?? [body.imageBase64!]).map(decodeImage);

    // Replacing a working photo needs proof that it's the same person, stays
    // within the limit, and never happens during a real test.
    const existing = (await client.query(`SELECT status, embedding FROM face_enrollments WHERE user_id = $1`, [req.user!.id])).rows[0];
    const hasPhoto = existing?.status === "enrolled" && isCompatibleEmbedding(existing.embedding);
    const isUpdate = hasPhoto || (await enrolAfterWithdrawal(req.user!.id));
    let proof: { id: string; method: "face" | "email_code" } | null = null;
    if (isUpdate) {
      proof =
        (
          await client.query(
            `SELECT id, method FROM face_update_proofs
             WHERE id = $1 AND user_id = $2 AND verified_at IS NOT NULL AND used_at IS NULL AND expires_at > now()
               AND ($3::boolean OR method = 'email_code')`,
            [body.proofId ?? null, req.user!.id, hasPhoto],
          )
        ).rows[0] ?? null;
      if (!proof) return res.status(403).json({ error: hasPhoto ? "update_needs_proof" : "code_needed_after_withdrawal" });
      if ((await selfUpdatesLast30Days(req.user!.id)) >= FACE_UPDATES_PER_30_DAYS) return res.status(429).json({ error: "update_limit" });
      if (await realTestOpen(req.user!.id)) return res.status(409).json({ error: "real_test_open" });
    }

    await client.query("BEGIN");

    // Distinct consent type — face biometric data has its own disclosure obligations.
    const consentResult = await client.query(
      `INSERT INTO consent_records (user_id, consent_version, consent_type, ip_address)
       VALUES ($1, $2, 'face_identity', $3) RETURNING id`,
      // v2 (13 Nov 2026): the text states who sees the photos and when they are deleted.
      [req.user!.id, "v2", req.ip],
    );
    const consentRecordId = consentResult.rows[0].id;

    // Each shot: one face, good enough to read, then its embedding.
    const good: { image: Buffer; embedding: Float32Array }[] = [];
    let firstReason: string | null = null;
    for (const image of images) {
      const faces = await detectFaces(image);
      if (faces.length !== 1) {
        firstReason ??= faces.length === 0 ? "No face detected. Sit in front of the camera and look straight at it." : "More than one face is in frame. Only you should be visible.";
        continue;
      }
      const quality = await assessQuality(image, faces[0]);
      if (!quality.ok) {
        firstReason ??= quality.reasons[0];
        continue;
      }
      const embedding = await embedFace(image, faces[0]);
      if (!embedding) {
        firstReason ??= "Could not read facial geometry — face the camera squarely.";
        continue;
      }
      good.push({ image, embedding });
    }
    // Three shots: at least two must be usable. One or two: all of them.
    const need = images.length >= 3 ? 2 : images.length;
    let failReason: string | null = good.length < need ? (firstReason ?? "Could not read facial geometry — face the camera squarely.") : null;
    // The shots must look like the same person.
    if (!failReason) {
      for (let i = 0; i < good.length && !failReason; i++)
        for (let j = i + 1; j < good.length; j++)
          if (cosineSimilarity(good[i].embedding, good[j].embedding) < MATCH_THRESHOLD) {
            failReason = "The photos don't look alike. Keep still, face the camera in good light and try again.";
            break;
          }
    }

    if (failReason) {
      // A first enrollment is marked failed (the learner retries); an update
      // never touches the photo that's already working.
      if (!hasPhoto) {
        await client.query(
          `INSERT INTO face_enrollments (user_id, embedding, status, consent_record_id)
           VALUES ($1, $2, 'failed', $3)
           ON CONFLICT (user_id) DO UPDATE SET status = 'failed', consent_record_id = EXCLUDED.consent_record_id, updated_at = now()`,
          [req.user!.id, Buffer.alloc(0), consentRecordId],
        );
      }
      await client.query("COMMIT");
      return res.status(200).json({ status: "failed", reasons: [failReason] });
    }

    const embedding = averageEmbedding(good.map((g) => g.embedding));
    await mkdir(ENROLLMENT_UPLOADS_DIR, { recursive: true });
    const fileName = `${req.user!.id}.jpg`;
    const sampleUri = `/uploads/face-enrollment/${fileName}`;
    await writeFile(path.join(ENROLLMENT_UPLOADS_DIR, fileName), good[0].image);

    await client.query(
      `INSERT INTO face_enrollments (user_id, embedding, status, sample_uri, consent_record_id)
       VALUES ($1, $2, 'enrolled', $3, $4)
       ON CONFLICT (user_id) DO UPDATE SET
         embedding = EXCLUDED.embedding, status = 'enrolled', sample_uri = EXCLUDED.sample_uri,
         consent_record_id = EXCLUDED.consent_record_id, updated_at = now()`,
      [req.user!.id, embeddingToBuffer(embedding), sampleUri, consentRecordId],
    );
    if (isUpdate && proof) {
      await client.query(`UPDATE face_update_proofs SET used_at = now() WHERE id = $1`, [proof.id]);
      await client.query(`INSERT INTO face_enrollment_changes (user_id, kind, proof, changed_by) VALUES ($1, 'self_update', $2, $1)`, [req.user!.id, proof.method]);
    }

    await client.query("COMMIT");
    if (isUpdate && proof) {
      await recordAudit({
        tenantId: req.user!.tenantId ?? null,
        actorId: req.user!.id,
        actorRole: req.user!.role,
        action: "face_photo.updated",
        targetType: "user",
        targetId: req.user!.id,
        details: { proof: proof.method },
        ip: req.ip ?? null,
      });
      await tellOrgAdmins(req.user!.id, "{{name}}, one of your learners updated their face photo for identity checks. It shows next to their test results for reviewers.");
    }
    res.status(201).json({ status: "enrolled" });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});

faceRouter.get("/enrollment/status", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const result = await pool.query(`SELECT status, embedding, updated_at FROM face_enrollments WHERE user_id = $1`, [req.user!.id]);
    const row = result.rows[0];
    const enrolled = row?.status === "enrolled" && isCompatibleEmbedding(row.embedding);
    // An organization can turn face checks off for its learners.
    const { faceCheckRequired } = await learnerOrgPolicy(req.user!.id);
    res.json({
      enrolled: enrolled || !faceCheckRequired,
      required: faceCheckRequired,
      // For Profile > Security: the photo on file and how many updates are left.
      hasPhoto: enrolled,
      updatedAt: enrolled ? row.updated_at : null,
      updatesLeft: Math.max(0, FACE_UPDATES_PER_30_DAYS - (await selfUpdatesLast30Days(req.user!.id))),
      // No photo since the person withdrew face consent: a new one needs an emailed code.
      codeNeeded: !enrolled && (await enrolAfterWithdrawal(req.user!.id)),
    });
  } catch (err) {
    next(err);
  }
});

// Practice Modules ask for one face check per sign-in (owner decision 25 Nov
// 2026): once the learner has passed a face check (or its emailed-code
// fallback) since signing in, further sets start without another. Tests
// still check every time.
faceRouter.get("/practice-check", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE];
    const signedIn = token
      ? (await pool.query(`SELECT created_at FROM auth_sessions WHERE session_token_hash = $1`, [hashToken(token)])).rows[0]?.created_at
      : null;
    if (!signedIn) return res.json({ needed: true });
    const passed = (
      await pool.query(
        `SELECT EXISTS (SELECT 1 FROM face_check_results WHERE user_id = $1 AND decision = 'match' AND created_at >= $2)
             OR EXISTS (SELECT 1 FROM face_fallback_otp_codes WHERE user_id = $1 AND used_at >= $2) AS ok`,
        [req.user!.id, signedIn],
      )
    ).rows[0]?.ok;
    res.json({ needed: !passed });
  } catch (err) {
    next(err);
  }
});

// Step 1 of a photo update, by face: a normal check against the current photo
// (one face, readable, live, a match). A pass gives a 15-minute proof.
faceRouter.post("/enrollment/update/verify-face", requireAuth, faceCheckLimiter, async (req: AuthedRequest, res, next) => {
  try {
    const { imageBase64 } = z.object({ imageBase64: z.string() }).parse(req.body);
    const enrollment = (await pool.query(`SELECT embedding, status FROM face_enrollments WHERE user_id = $1`, [req.user!.id])).rows[0];
    if (!enrollment || enrollment.status !== "enrolled" || !isCompatibleEmbedding(enrollment.embedding)) return res.status(409).json({ error: "no_photo" });
    const image = decodeImage(imageBase64);
    const faces = await detectFaces(image);
    if (faces.length !== 1)
      return res.json({ allowed: false, reason: faces.length === 0 ? "No face detected. Sit in front of the camera and look straight at it." : "More than one face is in frame. Only you should be visible." });
    const quality = await assessQuality(image, faces[0]);
    if (!quality.ok) return res.json({ allowed: false, reason: quality.reasons[0] });
    const liveness = await scoreLiveness(await cropFace(image, faces[0]));
    if (!liveness.isLive) return res.json({ allowed: false, reason: "Not a live face — looks like a photo or screen." });
    const probe = await embedFace(image, faces[0]);
    if (!probe) return res.json({ allowed: false, reason: "Could not read facial geometry — face the camera squarely." });
    if (cosineSimilarity(bufferToEmbedding(enrollment.embedding), probe) < MATCH_THRESHOLD)
      return res.json({ allowed: false, reason: "Face didn't match your current photo. Try again, or get a code by email instead." });
    const r = await pool.query(
      `INSERT INTO face_update_proofs (user_id, method, verified_at, expires_at) VALUES ($1, 'face', now(), $2) RETURNING id`,
      [req.user!.id, new Date(Date.now() + PROOF_TTL_MS)],
    );
    res.json({ allowed: true, proofId: r.rows[0].id });
  } catch (err) {
    next(err);
  }
});

// Step 1 of a photo update, by email: a 6-digit code to the account's address.
faceRouter.post("/enrollment/update/email-code", requireAuth, otpLimiter, async (req: AuthedRequest, res, next) => {
  try {
    const email = (await pool.query(`SELECT email FROM users WHERE id = $1`, [req.user!.id])).rows[0]?.email;
    if (!email) return res.status(404).json({ error: "user_not_found" });
    const code = randomInt(100000, 1000000).toString();
    const r = await pool.query(
      `INSERT INTO face_update_proofs (user_id, method, code_hash, expires_at) VALUES ($1, 'email_code', $2, $3) RETURNING id`,
      [req.user!.id, hashToken(code), new Date(Date.now() + OTP_TTL_MS)],
    );
    sendFacePhotoUpdateCodeEmail(email, code).catch((err) => console.error("failed to send face photo update code:", err));
    res.status(201).json({ proofId: r.rows[0].id });
  } catch (err) {
    next(err);
  }
});

faceRouter.post("/enrollment/update/email-code/verify", requireAuth, otpLimiter, async (req: AuthedRequest, res, next) => {
  try {
    const body = z.object({ proofId: z.string().uuid(), code: z.string() }).parse(req.body);
    const r = await pool.query(
      `UPDATE face_update_proofs SET verified_at = now(), expires_at = $4
       WHERE id = $1 AND user_id = $2 AND method = 'email_code' AND code_hash = $3 AND verified_at IS NULL AND expires_at > now()
       RETURNING id`,
      [body.proofId, req.user!.id, hashToken(body.code.trim()), new Date(Date.now() + PROOF_TTL_MS)],
    );
    if (!r.rowCount) return res.status(400).json({ error: "invalid_or_expired_code" });
    res.json({ verified: true, proofId: body.proofId });
  } catch (err) {
    next(err);
  }
});

// Staff and an Org Admin (their own organization's people) may see a person's
// face photo status and history, and reset it: the person then sets a new
// photo at their next check.
async function mayManageFace(req: AuthedRequest, userId: string): Promise<boolean> {
  const role = req.user!.role;
  if (role === "super_admin" || role === "admin") return staffCanSeeUser(req, userId);
  if (role === "org_admin") {
    const r = await pool.query(`SELECT 1 FROM users WHERE id = $1 AND tenant_id = $2`, [userId, req.user!.tenantId]);
    return !!r.rowCount;
  }
  return false;
}

faceRouter.get("/of/:userId", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const userId = String(req.params.userId);
    if (!z.string().uuid().safeParse(userId).success || !(await mayManageFace(req, userId))) return res.status(404).json({ error: "not_found" });
    const e = (await pool.query(`SELECT status, embedding, updated_at FROM face_enrollments WHERE user_id = $1`, [userId])).rows[0];
    const changes = await pool.query(
      `SELECT c.kind, c.proof, c.created_at, coalesce(nullif(concat_ws(' ', b.first_name, b.last_name), ''), b.email) AS by_name
       FROM face_enrollment_changes c LEFT JOIN users b ON b.id = c.changed_by
       WHERE c.user_id = $1 ORDER BY c.created_at DESC LIMIT 10`,
      [userId],
    );
    res.json({
      hasPhoto: e?.status === "enrolled" && isCompatibleEmbedding(e.embedding),
      updatedAt: e?.updated_at ?? null,
      changes: changes.rows.map((c) => ({ kind: c.kind, proof: c.proof, at: c.created_at, by: c.by_name })),
    });
  } catch (err) {
    next(err);
  }
});

faceRouter.post("/of/:userId/reset", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const userId = String(req.params.userId);
    if (!z.string().uuid().safeParse(userId).success || !(await mayManageFace(req, userId))) return res.status(404).json({ error: "not_found" });
    const r = await pool.query(`DELETE FROM face_enrollments WHERE user_id = $1 RETURNING id`, [userId]);
    await pool.query(`INSERT INTO face_enrollment_changes (user_id, kind, changed_by) VALUES ($1, 'staff_reset', $2)`, [userId, req.user!.id]);
    const target = (await pool.query(`SELECT tenant_id, email FROM users WHERE id = $1`, [userId])).rows[0];
    await recordAudit({
      tenantId: target?.tenant_id ?? null,
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: "face_photo.reset",
      targetType: "user",
      targetId: userId,
      targetLabel: target?.email ?? null,
      details: { hadPhoto: !!r.rowCount },
      ip: req.ip ?? null,
    });
    res.json({ reset: true });
  } catch (err) {
    next(err);
  }
});

const verifySchema = z.object({
  purpose: z.enum(["placement", "practice", "practice_test"]),
  imageBase64: z.string(),
  sessionId: z.string().uuid().optional(),
});

faceRouter.post("/verify", requireAuth, faceCheckLimiter, async (req: AuthedRequest, res, next) => {
  try {
    const body = verifySchema.parse(req.body);
    const image = decodeImage(body.imageBase64);

    const enrollmentResult = await pool.query(`SELECT embedding, status FROM face_enrollments WHERE user_id = $1`, [req.user!.id]);
    const enrollment = enrollmentResult.rows[0];

    await mkdir(CHECK_UPLOADS_DIR, { recursive: true });
    const fileName = `${randomUUID()}.jpg`;
    const sampleUri = `/uploads/face-check/${fileName}`;
    // Saved small (for a reviewer to look at); the checks below use the original.
    const sample = await sharp(image).rotate().resize(320, 320, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 60 }).toBuffer().catch(() => image);
    await writeFile(path.join(CHECK_UPLOADS_DIR, fileName), sample);

    // No usable enrollment — a setup gap, not fixable by retrying here.
    if (!enrollment || enrollment.status !== "enrolled" || !isCompatibleEmbedding(enrollment.embedding)) {
      const result = await pool.query(
        `INSERT INTO face_check_results (user_id, session_id, purpose, decision, sample_uri, flagged_for_review)
         VALUES ($1, $2, $3, 'error', $4, true) RETURNING id`,
        [req.user!.id, body.sessionId ?? null, body.purpose, sampleUri],
      );
      return res.status(201).json({ faceCheckId: result.rows[0].id, allowed: true, decision: "error" });
    }

    const faces = await detectFaces(image);

    // Not an identity failure, doesn't burn a RETRY_LIMIT retry — but still needs its own escape
    // hatch, since bad lighting/camera angle can otherwise never detect a face at all.
    if (faces.length !== 1) {
      const decision = faces.length === 0 ? "no_face" : "multiple_faces";
      const result = await pool.query(
        `INSERT INTO face_check_results (user_id, session_id, purpose, decision, face_count, sample_uri)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [req.user!.id, body.sessionId ?? null, body.purpose, decision, faces.length, sampleUri],
      );
      if (body.sessionId) await faceCheckSignal(req.user!.id, body.sessionId, decision).catch((err) => console.error("face check signal failed:", err));
      const envRetries = await countRecentFailures(req.user!.id, body.purpose, ["no_face", "multiple_faces", "error"]);
      return res.status(201).json({
        faceCheckId: result.rows[0].id,
        allowed: false,
        decision,
        retake: true,
        fallbackEligible: envRetries >= ENVIRONMENTAL_RETRY_LIMIT,
        reason: faces.length === 0 ? "No face detected. Sit in front of the camera and look straight at it." : "More than one face is in frame. Only you should be visible.",
      });
    }

    const [box] = faces;
    const quality = await assessQuality(image, box);
    if (!quality.ok) {
      const result = await pool.query(
        `INSERT INTO face_check_results (user_id, session_id, purpose, decision, face_count, sample_uri)
         VALUES ($1, $2, $3, 'error', 1, $4) RETURNING id`,
        [req.user!.id, body.sessionId ?? null, body.purpose, sampleUri],
      );
      const envRetries = await countRecentFailures(req.user!.id, body.purpose, ["no_face", "multiple_faces", "error"]);
      return res.status(201).json({
        faceCheckId: result.rows[0].id,
        allowed: false,
        decision: "error",
        retake: true,
        fallbackEligible: envRetries >= ENVIRONMENTAL_RETRY_LIMIT,
        reason: quality.reasons[0],
      });
    }

    const liveness = await scoreLiveness(await cropFace(image, box));
    if (!liveness.isLive) {
      // Attack attempt — never reaches fallback, always flagged.
      const result = await pool.query(
        `INSERT INTO face_check_results (user_id, session_id, purpose, decision, liveness_score, spoof_detected, face_count, sample_uri, flagged_for_review)
         VALUES ($1, $2, $3, 'spoof', $4, true, 1, $5, true) RETURNING id`,
        [req.user!.id, body.sessionId ?? null, body.purpose, liveness.live, sampleUri],
      );
      if (body.sessionId) await faceCheckSignal(req.user!.id, body.sessionId, "spoof").catch((err) => console.error("face check signal failed:", err));
      return res.status(201).json({
        faceCheckId: result.rows[0].id,
        allowed: false,
        decision: "spoof",
        retake: false,
        fallbackEligible: false,
        reason: "Not a live face — looks like a photo or screen.",
      });
    }

    const probeEmbedding = await embedFace(image, box);
    if (!probeEmbedding) {
      const result = await pool.query(
        `INSERT INTO face_check_results (user_id, session_id, purpose, decision, liveness_score, face_count, sample_uri)
         VALUES ($1, $2, $3, 'error', $4, 1, $5) RETURNING id`,
        [req.user!.id, body.sessionId ?? null, body.purpose, liveness.live, sampleUri],
      );
      return res.status(201).json({
        faceCheckId: result.rows[0].id,
        allowed: false,
        decision: "error",
        retake: true,
        reason: "Could not read facial geometry — face the camera squarely.",
      });
    }

    const similarity = cosineSimilarity(bufferToEmbedding(enrollment.embedding), probeEmbedding);
    const decision = similarity >= MATCH_THRESHOLD ? "match" : similarity >= UNCERTAIN_FLOOR ? "uncertain" : "mismatch";

    const result = await pool.query(
      `INSERT INTO face_check_results (user_id, session_id, purpose, decision, similarity_score, liveness_score, face_count, sample_uri, flagged_for_review)
       VALUES ($1, $2, $3, $4, $5, $6, 1, $7, $8) RETURNING id`,
      [req.user!.id, body.sessionId ?? null, body.purpose, decision, similarity, liveness.live, sampleUri, decision !== "match"],
    );

    if (body.sessionId) await faceCheckSignal(req.user!.id, body.sessionId, decision).catch((err) => console.error("face check signal failed:", err));

    // uncertain/mismatch both count toward RETRY_LIMIT and look the same to the learner.
    const retriesUsed = await countRecentFailures(req.user!.id, body.purpose, ["mismatch", "uncertain"]);

    res.status(201).json({
      faceCheckId: result.rows[0].id,
      allowed: decision === "match",
      decision,
      retake: false,
      fallbackEligible: decision !== "match" && retriesUsed >= RETRY_LIMIT,
      retriesRemaining: Math.max(0, RETRY_LIMIT - retriesUsed),
      reason: decision === "match" ? undefined : "Face didn't match your enrolled photo. Please try again.",
    });
  } catch (err) {
    next(err);
  }
});

const otpRequestSchema = z.object({ faceCheckId: z.string().uuid() });

faceRouter.post("/otp/request", requireAuth, otpLimiter, async (req: AuthedRequest, res, next) => {
  try {
    const body = otpRequestSchema.parse(req.body);
    const checkResult = await pool.query(`SELECT decision FROM face_check_results WHERE id = $1 AND user_id = $2`, [
      body.faceCheckId,
      req.user!.id,
    ]);
    const check = checkResult.rows[0];
    if (!check || !FALLBACK_ELIGIBLE_DECISIONS.includes(check.decision)) {
      return res.status(403).json({ error: "not_fallback_eligible" });
    }

    const userResult = await pool.query(`SELECT email FROM users WHERE id = $1`, [req.user!.id]);
    const email = userResult.rows[0]?.email;
    if (!email) return res.status(404).json({ error: "user_not_found" });

    const code = randomInt(100000, 1000000).toString();
    await pool.query(
      `INSERT INTO face_fallback_otp_codes (user_id, face_check_id, code_hash, expires_at) VALUES ($1, $2, $3, $4)`,
      [req.user!.id, body.faceCheckId, hashToken(code), new Date(Date.now() + OTP_TTL_MS)],
    );
    sendFaceFallbackOtpEmail(email, code).catch((err) => console.error("failed to send face fallback OTP email:", err));
    res.status(201).json({ sent: true });
  } catch (err) {
    next(err);
  }
});

const otpVerifySchema = z.object({ faceCheckId: z.string().uuid(), code: z.string() });

faceRouter.post("/otp/verify", requireAuth, otpLimiter, async (req: AuthedRequest, res, next) => {
  try {
    const body = otpVerifySchema.parse(req.body);
    const result = await pool.query(
      `SELECT id FROM face_fallback_otp_codes
       WHERE user_id = $1 AND face_check_id = $2 AND code_hash = $3 AND used_at IS NULL AND expires_at > now()
       ORDER BY created_at DESC LIMIT 1`,
      [req.user!.id, body.faceCheckId, hashToken(body.code)],
    );
    const row = result.rows[0];
    if (!row) return res.status(400).json({ error: "invalid_or_expired_code" });

    await pool.query(`UPDATE face_fallback_otp_codes SET used_at = now() WHERE id = $1`, [row.id]);
    res.json({ allowed: true, faceCheckId: body.faceCheckId });
  } catch (err) {
    next(err);
  }
});

// Counts the given decisions since the user's last match for this purpose.
async function countRecentFailures(userId: string, purpose: string, decisions: string[]): Promise<number> {
  const result = await pool.query(
    `SELECT count(*)::int AS n FROM face_check_results
     WHERE user_id = $1 AND purpose = $2 AND decision = ANY($3)
       AND created_at > COALESCE(
         (SELECT max(created_at) FROM face_check_results WHERE user_id = $1 AND purpose = $2 AND decision = 'match'),
         '1970-01-01'::timestamptz
       )`,
    [userId, purpose, decisions],
  );
  return result.rows[0].n;
}

