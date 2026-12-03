"use client";

import { useT } from "@/lib/i18n/client";
import { tx } from "@/lib/i18n/languages";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

// Demo request. Posts FormData to Edstellar's form system at
// NEXT_PUBLIC_FORM_ENDPOINT (set by Edstellar's web team). The hidden
// "website" field is a trap for spam robots.
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT || "";

export function DemoForm() {
  const tr = useT();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!String(data.get("email") || "").match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) return setErr("Enter a valid work email.");
    if (!data.get("consent")) return setErr("Please tick the box so we can reply to you.");
    setErr(null);
    if (data.get("website")) return setState("done");
    data.set("platform", "spica");
    data.set("source", "spica-website");
    if (!ENDPOINT) return setErr("Demo requests are not connected yet: Edstellar's form system is linked before launch.");
    setState("sending");
    try {
      const r = await fetch(ENDPOINT, { method: "POST", body: data });
      setState(r.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }
  if (state === "done")
    return (
      <div className="h-done" role="status">
        <CheckCircle2 size={36} />
        <h3>{tr("Thank you, we've got your request")}</h3>
        <p>{tr("An Edstellar specialist will reply within one business day to arrange your demo.")}</p>
      </div>
    );
  return (
    <form className="h-form" onSubmit={submit} noValidate>
      <div className="h-form-grid">
        <label>{tr("Full name")}<input name="name" required autoComplete="name" />
        </label>
        <label>{tr("Work email")}<input name="email" type="email" required autoComplete="email" />
        </label>
        <label>{tr("Company or institution")}<input name="company" required autoComplete="organization" />
        </label>
        <label>{tr("Job title")}<input name="title" autoComplete="organization-title" />
        </label>
        <label>{tr("I'm interested in")}<select name="interest" defaultValue="">
            <option value="" disabled>{tr("Choose one")}</option>
            <option>{tr("Testing and training employees")}</option>
            <option>{tr("Testing job candidates")}</option>
            <option>{tr("Admissions or student placement")}</option>
            <option>{tr("Training courses we run")}</option>
            <option>{tr("Something else")}</option>
          </select>
        </label>
        <label>{tr("People to test or train")}<select name="size" defaultValue="">
            <option value="" disabled>{tr("Choose one")}</option>
            <option>{tr("Under 50")}</option>
            <option>50–249</option>
            <option>250–999</option>
            <option>{tr("1,000 or more")}</option>
          </select>
        </label>
        <label className="h-span2">{tr("What would you like to achieve? (optional)")}<textarea name="message" rows={3} placeholder={tr("For example: we hire 200 support agents a month and need to check spoken English before interviews.")} />
        </label>
        <input name="website" tabIndex={-1} autoComplete="off" className="h-trap" aria-hidden="true" />
      </div>
      <label className="h-consent">
        <input type="checkbox" name="consent" value="yes" />
        <span>{tr("I agree that Edstellar may use these details to reply to my request, as described in the")}{" "}<a href="/legal/privacy">{tr("privacy policy")}</a>.
        </span>
      </label>
      {err && (
        <p className="h-err" role="alert">
          {tx(tr, err)}
        </p>
      )}
      {state === "error" && (
        <p className="h-err" role="alert">{tr("Something went wrong. Please try again in a moment.")}</p>
      )}
      <div className="h-form-foot">
        <button className="h-btn primary" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : tr("Book my demo")}
        </button>
        <small>{tr("We reply within one business day.")}</small>
      </div>
    </form>
  );
}
