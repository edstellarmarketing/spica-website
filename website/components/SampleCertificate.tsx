"use client";

import { useT } from "@/lib/i18n/client";
import { tx } from "@/lib/i18n/languages";
import { app } from "@/lib/site";

// A picture of a certificate with made-up details, linking to the live sample.
export function SampleCertificate() {
  const tr = useT();
  const skills: [string, number][] = [
    ["Speaking", 67],
    ["Listening", 66],
    ["Reading", 49],
    ["Writing", 48],
  ];
  return (
    <a className="cert" href={app.sampleCertificate} style={{ textDecoration: "none", color: "inherit" }} aria-label={tr("Open the sample certificate")}>
      <div className="cert-top">
        <b>{tr("Spica")}</b>
        <span>{tr("English 4 Skills Essentials")}</span>
      </div>
      <div className="cert-name">{tr("Sample Candidate")}</div>
      <div className="muted" style={{ fontSize: "0.86rem" }}>{tr("Certificate of English level")}</div>
      <div className="cert-level">
        <strong>B2</strong>
        <div>
          <div style={{ fontWeight: 600 }}>{tr("Spica score 58")}</div>
          <div className="muted" style={{ fontSize: "0.82rem" }}>{tr("CEFR level, out of 90")}</div>
        </div>
      </div>
      <div className="bars">
        {skills.map(([s, v]) => (
          <div className="bar-row" key={s}>
            <span>{tx(tr, s)}</span>
            <span>
              <i style={{ width: `${((v - 10) / 80) * 100}%` }} />
            </span>
            <span>{tx(tr, v)}</span>
          </div>
        ))}
      </div>
      <div className="cert-foot">
        <span>{tr("Identity verified · Proctored")}</span>
        <span>{tr("Check: SPC-…-SAMPLE")}</span>
      </div>
    </a>
  );
}
