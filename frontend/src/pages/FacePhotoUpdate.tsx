import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, Mail, ScanFace } from "lucide-react";
import { Button } from "@/components/Button";
import { FaceCheck } from "@/components/FaceCheck";
import { useCamera } from "@/hooks/useCamera";
import { ROUTES } from "@/constants/routes";
import {
  getFaceEnrollmentStatus,
  requestFaceUpdateCode,
  verifyFaceForUpdate,
  verifyFaceUpdateCode,
  type FaceEnrollmentStatus,
} from "@/api/faceCheck";
import { tr } from "@/i18n/tr";
import { trServer } from "@/i18n/serverText";

const BACK = `${ROUTES.PROFILE}?tab=security`;

// Profile > Security > Update my face photo. First the learner proves it's
// them (a face check against the current photo, or a code sent by email);
// then 3 new photos are taken and averaged. With no photo yet, it goes
// straight to taking one (after a withdrawal, an emailed code comes first).
export function FacePhotoUpdate() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<FaceEnrollmentStatus | null>(null);
  const [proofId, setProofId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getFaceEnrollmentStatus()
      .then(setStatus)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <Shell onBack={() => navigate(BACK)}><p className="text-sm text-error">{tr("Your face photo details couldn't be loaded. Try again.")}</p></Shell>;
  if (!status) return <Shell onBack={() => navigate(BACK)}><p className="text-sm text-muted">{tr("Loading…")}</p></Shell>;

  if (status.hasPhoto && (status.updatesLeft ?? 0) <= 0)
    return (
      <Shell onBack={() => navigate(BACK)}>
        <p className="text-sm text-ink">{tr("You've updated your face photo 3 times in the last 30 days. Ask your administrator to reset it.")}</p>
      </Shell>
    );

  const needsProof = status.hasPhoto || status.codeNeeded;
  if (needsProof && !proofId)
    return <ProveItsYou byFace={!!status.hasPhoto} onBack={() => navigate(BACK)} onProof={setProofId} />;

  return <FaceCheck mode="enroll" proofId={proofId ?? undefined} onBack={() => navigate(BACK)} onComplete={() => navigate(BACK, { replace: true })} />;
}

function Shell({ onBack, children }: { onBack: () => void; children: React.ReactNode }) {
  return (
    <div className="app-surface min-h-screen flex items-center justify-center px-4 py-10">
      <div className="bg-surface border border-rule rounded-card p-6 max-w-sm w-full flex flex-col items-center gap-4 text-center">
        <button onClick={onBack} className="self-start flex items-center gap-1 text-sm text-muted hover:text-ink cursor-pointer">
          <ArrowLeft size={16} /> {tr("Back to Profile")}
        </button>
        <ScanFace size={32} className="text-navy-deep" />
        <h2 className="font-display font-bold text-xl text-ink">{tr("Update my face photo")}</h2>
        {children}
      </div>
    </div>
  );
}

// Step 1: a face check against the current photo, or an emailed code.
function ProveItsYou({ byFace, onBack, onProof }: { byFace: boolean; onBack: () => void; onProof: (proofId: string) => void }) {
  const [mode, setMode] = useState<"face" | "email">(byFace ? "face" : "email");
  return (
    <Shell onBack={onBack}>
      <p className="text-sm text-muted -mt-2">
        {mode === "face"
          ? tr("First, confirm it's you with a quick face check against your current photo.")
          : tr("First, confirm it's you with a code we send to your email address.")}
      </p>
      {mode === "face" ? <FaceProof onProof={onProof} /> : <EmailProof onProof={onProof} />}
      {byFace && (
        <button onClick={() => setMode(mode === "face" ? "email" : "face")} className="text-xs font-semibold text-navy-deep hover:underline cursor-pointer">
          {mode === "face" ? tr("Get a code by email instead") : tr("Use a face check instead")}
        </button>
      )}
    </Shell>
  );
}

function FaceProof({ onProof }: { onProof: (proofId: string) => void }) {
  const { active, videoRef, start, stop, capture } = useCamera();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    start().catch(() => setError(tr("The camera couldn't start. Allow camera access and try again.")));
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function check() {
    const img = capture();
    if (!img) return setError(tr("The photo couldn't be taken. Try again."));
    setBusy(true);
    setError(null);
    try {
      const r = await verifyFaceForUpdate(img);
      if (r.allowed && r.proofId) {
        stop();
        onProof(r.proofId);
      } else setError(r.reason ? trServer(r.reason) : tr("Face didn't match your current photo. Try again, or get a code by email instead."));
    } catch {
      setError(tr("The check couldn't be done. Try again."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-card bg-ink aspect-[4/3] object-cover" />
      {error && <p className="text-sm text-error">{error}</p>}
      <Button onClick={check} disabled={!active || busy}>
        <Camera size={16} className="inline me-1.5" />
        {busy ? tr("Checking…") : tr("Check my face")}
      </Button>
    </>
  );
}

function EmailProof({ onProof }: { onProof: (proofId: string) => void }) {
  const [sent, setSent] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function send() {
    setBusy(true);
    setError(null);
    try {
      setSent((await requestFaceUpdateCode()).proofId);
    } catch {
      setError(tr("The code couldn't be sent. Try again in a few minutes."));
    } finally {
      setBusy(false);
    }
  }
  async function verify() {
    if (!sent || !code.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const r = await verifyFaceUpdateCode(sent, code.trim());
      if (r.verified) onProof(r.proofId);
    } catch {
      setError(tr("That code is wrong or has expired."));
    } finally {
      setBusy(false);
    }
  }
  if (!sent)
    return (
      <>
        {error && <p className="text-sm text-error">{error}</p>}
        <Button onClick={send} disabled={busy}>
          <Mail size={16} className="inline me-1.5" />
          {busy ? tr("Sending…") : tr("Email me a code")}
        </Button>
      </>
    );
  return (
    <div className="flex flex-col gap-2 items-center w-full">
      <p className="text-xs text-muted">{tr("We've sent a 6-digit code to your email. It expires in 10 minutes.")}</p>
      <input
        type="text"
        inputMode="numeric"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="123456"
        className="w-full rounded-card border border-rule bg-surface px-3 py-2 text-sm text-ink text-center tracking-widest focus:border-navy focus:outline-none"
      />
      {error && <p className="text-sm text-error">{error}</p>}
      <Button onClick={verify} disabled={busy || !code.trim()} className="w-full">
        {busy ? tr("Checking…") : tr("Confirm code")}
      </Button>
      <button type="button" onClick={send} disabled={busy} className="text-xs text-muted hover:text-ink cursor-pointer disabled:opacity-50">
        {tr("Send a new code")}
      </button>
    </div>
  );
}
