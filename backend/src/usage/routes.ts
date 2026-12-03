import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../auth/middleware.js";
import { requireStaff } from "../admin/staff.js";
import { deviceOf, recordUsage, usageSummary, USAGE_EVENTS } from "./service.js";

export const usageRouter = Router();

const batchSchema = z.object({
  lang: z.string().max(10).nullable().optional(),
  device: z.string().max(10).nullable().optional(),
  events: z.array(z.object({ event: z.enum(USAGE_EVENTS), path: z.string().max(300).nullable().optional() })).max(25),
});

// The app sends small batches of "screen opened" and "feature used" events.
// A "view as" session can't post (requireAuth blocks it), so staff looking at
// someone's account are never counted as that person.
usageRouter.post("/events", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const body = batchSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ error: "invalid_events" });
    const lang = body.data.lang ? body.data.lang.split("-")[0].toLowerCase().replace(/[^a-z]/g, "").slice(0, 5) || null : null;
    const n = await recordUsage(req.user!, body.data.events, lang, deviceOf(body.data.device));
    res.status(202).json({ recorded: n });
  } catch (err) {
    next(err);
  }
});

usageRouter.get("/summary", requireAuth, async (req: AuthedRequest, res, next) => {
  if (!requireStaff(req, res)) return;
  try {
    res.json(await usageSummary(Number(req.query.days) || 30));
  } catch (err) {
    next(err);
  }
});
