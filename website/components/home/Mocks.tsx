"use client";

import { useT } from "@/lib/i18n/client";
import { tx } from "@/lib/i18n/languages";
import { BadgeCheck, CheckCircle2, Clock, Mic, ScanFace, ShieldCheck, Users } from "lucide-react";

// Product pictures built from HTML, with made-up people and figures.

const SKILLS: [string, number, string][] = [
  ["Speaking", 67, "B2"],
  ["Listening", 72, "C1"],
  ["Reading", 61, "B2"],
  ["Writing", 58, "B2"],
];

export function ScoreDial({ score = 64, level = "B2", size = 132 }: { score?: number; level?: string; size?: number }) {
  const tr = useT();
  const pct = (score - 10) / 80;
  return (
    <div className="h-dial" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" className="h-dial-track" />
        <circle cx="60" cy="60" r="52" className="h-dial-val" pathLength={1} style={{ strokeDasharray: `${pct} 1` }} />
      </svg>
      <div>
        <b>{tx(tr, level)}</b>
        <small>{tr("Spica")}{" "}{tx(tr, score)}</small>
      </div>
    </div>
  );
}

export function ReportMock() {
  const tr = useT();
  return (
    <div className="h-mock h-report" aria-label={tr("Sample score report with made-up results")}>
      <div className="h-mock-head">
        <span className="h-avatar">{tr("PR")}</span>
        <div>
          <b>{tr("Priya Raman")}</b>
          <small>{tr("English 4 Skills Essentials · Real test")}</small>
        </div>
        <span className="h-chip ok">
          <BadgeCheck size={14} />{" "}{tr("Certified")}</span>
      </div>
      <div className="h-report-body">
        <ScoreDial score={64} level="B2" />
        <div className="h-bars">
          {SKILLS.map(([s, v, l]) => (
            <div key={s} className="h-bar">
              <span>{tx(tr, s)}</span>
              <span className="h-track">
                <i style={{ width: `${((v - 10) / 80) * 100}%` }} />
              </span>
              <b>{tx(tr, v)}</b>
              <em>{tx(tr, l)}</em>
            </div>
          ))}
        </div>
      </div>
      <div className="h-report-foot">
        <div>
          <small>{tr("Strongest")}</small>
          <b>{tr("Listening")}</b>
        </div>
        <div>
          <small>{tr("Work on next")}</small>
          <b>{tr("Writing accuracy")}</b>
        </div>
        <div>
          <small>{tr("Answered")}</small>
          <b>{tr("68 of 70")}</b>
        </div>
      </div>
    </div>
  );
}

export function FloatChips() {
  const tr = useT();
  return (
    <>
      <div className="h-float h-f1">
        <ScanFace size={18} />
        <div>
          <b>{tr("Identity confirmed")}</b>
          <small>{tr("ID and face check")}</small>
        </div>
      </div>
      <div className="h-float h-f2">
        <ShieldCheck size={18} />
        <div>
          <b>{tr("Certificate valid")}</b>
          <small>{tr("Checked by an employer")}</small>
        </div>
      </div>
    </>
  );
}

export function CandidatesMock() {
  const tr = useT();
  const rows: [string, string, string, string][] = [
    ["AK", "Arjun Kumar", "B2", "ok"],
    ["ML", "Mei Lin", "C1", "ok"],
    ["DO", "Daniel Okafor", "B1", "warn"],
    ["SR", "Sofia Rossi", "B2", "ok"],
  ];
  return (
    <div className="h-mock">
      <div className="h-mock-title">
        <Users size={16} />{" "}{tr("Customer support associate")}{" "}<span className="h-chip">{tr("Minimum B2")}</span>
      </div>
      {rows.map(([i, n, l, s]) => (
        <div className="h-row" key={n}>
          <span className="h-avatar sm">{tx(tr, i)}</span>
          <span className="h-row-name">
            {tx(tr, n)}
            <small>{tr("Speaking & Listening · 20–35 min")}</small>
          </span>
          <b>{tx(tr, l)}</b>
          <span className={`h-chip ${s}`}>{s === "ok" ? tr("Meets minimum") : tr("Below minimum")}</span>
        </div>
      ))}
    </div>
  );
}

export function TeamMock() {
  const tr = useT();
  const teams: [string, number, number][] = [
    ["Support, Chennai", 82, 12],
    ["Sales, Bengaluru", 64, 9],
    ["New joiners", 41, 15],
  ];
  return (
    <div className="h-mock">
      <div className="h-mock-title">
        <Users size={16} />{" "}{tr("Progress to B2 by team")}</div>
      {teams.map(([t, p, n]) => (
        <div className="h-team" key={t}>
          <div>
            <b>{tx(tr, t)}</b>
            <small>{tx(tr, n)}{" "}{tr("learners")}</small>
          </div>
          <span className="h-track wide">
            <i style={{ width: `${p}%` }} />
          </span>
          <b>{tx(tr, p)}%</b>
        </div>
      ))}
      <div className="h-note">
        <Clock size={14} />{" "}{tr("3 learners haven't practised this week ·")}{" "}<u>{tr("Send reminder")}</u>
      </div>
    </div>
  );
}

export function PracticeMock() {
  const tr = useT();
  return (
    <div className="h-mock">
      <div className="h-mock-title">
        <Mic size={16} />{" "}{tr("Practice · Repeats · B1")}</div>
      <div className="h-wave" aria-hidden="true">
        {Array.from({ length: 32 }, (_, i) => (
          <i key={i} style={{ height: `${18 + ((i * 37) % 60)}%` }} />
        ))}
      </div>
      <p className="h-quote">{tr("“She asked if I could help her move the boxes after lunch.”")}</p>
      <div className="h-feedback">
        <CheckCircle2 size={16} />{" "}{tr("Every word right. Pace natural. Try linking “help her” more smoothly.")}</div>
    </div>
  );
}

export function CertificateMock() {
  const tr = useT();
  return (
    <div className="h-mock h-cert">
      <div className="h-cert-top">
        <b>{tr("Spica")}</b>
        <small>{tr("Certificate of English level")}</small>
      </div>
      <div className="h-cert-name">{tr("Priya Raman")}</div>
      <div className="h-cert-row">
        <ScoreDial score={64} level="B2" size={92} />
        <ul>
          <li>
            <CheckCircle2 size={14} />{" "}{tr("Proctored real test")}</li>
          <li>
            <CheckCircle2 size={14} />{" "}{tr("Identity verified")}</li>
          <li>
            <CheckCircle2 size={14} />{" "}{tr("Valid until Jan 2028")}</li>
        </ul>
      </div>
      <div className="h-cert-code">{tr("Sample certificate · code SAMPLE")}</div>
    </div>
  );
}
