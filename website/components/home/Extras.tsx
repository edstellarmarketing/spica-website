"use client";

import { useT } from "@/lib/i18n/client";
import { tx } from "@/lib/i18n/languages";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { LEVELS } from "@/lib/levels";
import { NO_PRICE, SHOW_PRICES, money } from "@/lib/prices";
import { app } from "@/lib/site";

// Home sections added from the reference design (17 Nov 2026): the learner's
// journey, the CEFR scale explorer with level-test facts, and why teams choose Spica.

const STEPS: [string, string][] = [
  ["Find your level", "A placement test places you on the CEFR scale, from A1 to C2, with a level for each skill."],
  ["Get a study plan", "Spica sets weekly tasks toward your goal level and date."],
  ["Practise every skill", "Practice Modules and practice tests for speaking, listening, reading and writing, with feedback on every answer."],
  ["Take mock tests", "Timed like the real test, so you know how ready you are before it counts."],
  ["Take the proctored test", "Online, with camera, ID and face checks, or a manual check by a person."],
  ["Get your certificate", "With a QR code, a public check page and Add to LinkedIn."],
];

// Certify only: no placement test, plan or practice (owner, 20 Nov 2026).
const DIRECT_STEPS: [string, string][] = [
  ["Sign up", "Create an account and agree to the Privacy Notice. No placement test or study plan needed."],
  ["Buy the test", "One real test for the test you need, or a Level test for one level. Organisations send an invitation instead."],
  ["Free sample and checks", "See the format first, then a quick device check and identity check."],
  ["Take the proctored test", "The same real test as after preparation, online, with camera, ID and face checks, or a manual check by a person."],
  ["Get your score report", "Your Spica score and CEFR level, overall and for each skill."],
  ["Get your certificate", "With a QR code, a public check page and Add to LinkedIn."],
];

export function Journey({ direct = false }: { direct?: boolean }) {
  const tr = useT();
  return (
    <ol className="h-journey">
      {(direct ? DIRECT_STEPS : STEPS).map(([h, d], i) => (
        <li key={h} data-reveal style={{ ["--i" as string]: i }}>
          <span className="h-journey-num">{i + 1}</span>
          <b>{tx(tr, h)}</b>
          <small>{tx(tr, d)}</small>
        </li>
      ))}
    </ol>
  );
}

const BANDS: [string, string[]][] = [
  ["Basic user", ["A1", "A2"]],
  ["Independent user", ["B1", "B2"]],
  ["Proficient user", ["C1", "C2"]],
];

export function CefrExplorer() {
  const tr = useT();
  const [code, setCode] = useState("B2");
  const l = LEVELS.find((x) => x.code === code)!;
  return (
    <div className="h-cefr">
      <div className="h-cefr-pick">
        {BANDS.map(([band, codes]) => (
          <div key={band} className="h-cefr-band">
            <small>{tx(tr, band)}</small>
            <div>
              {codes.map((c) => (
                <button key={c} type="button" aria-pressed={c === code} onClick={() => setCode(c)}>
                  {tx(tr, c)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="h-cefr-card" key={l.code}>
        <div className="h-cefr-top">
          <b>{tx(tr, l.code)}</b>
          <span>
            {tx(tr, l.name)}{" "}{tr("· Spica")}{" "}{tx(tr, l.range)}
          </span>
        </div>
        <p>{tx(tr, l.summary)}</p>
        <ul>
          <li>
            <b>{tr("Speaking:")}</b> {tx(tr, l.speaking)}
          </li>
          <li>
            <b>{tr("Listening:")}</b> {tx(tr, l.listening)}
          </li>
          <li>
            <b>{tr("Reading:")}</b> {tx(tr, l.reading)}
          </li>
          <li>
            <b>{tr("Writing:")}</b> {tx(tr, l.writing)}
          </li>
        </ul>
        <Link href={`/levels/${l.slug}`} className="h-link">{tr("More about")}{" "}{tx(tr, l.code)} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

const ROWS: [string, string, string][] = [
  ["Lessons, practice and a personal study plan", "Rarely", "Yes"],
  ["Proctored test with ID, face and voice checks", "Varies", "Rarely"],
  ["Certificate anyone can check online", "Varies", "Rarely"],
  ["Separate questions for practice, mock and real tests", "Varies", "Not applicable"],
  ["Tools for HR teams, recruiters and colleges", "Varies", "Rarely"],
  ["Training partner behind the platform", "Rarely", "Rarely"],
];

export function WhyCompare() {
  const tr = useT();
  const cell = (v: string) =>
    v === "Yes" ? (
      <span className="h-yes">
        <Check size={16} aria-hidden="true" />{" "}{tr("Yes")}</span>
    ) : (
      <span className="h-meh">
        <Minus size={14} aria-hidden="true" /> {tx(tr, v)}
      </span>
    );
  return (
    <div className="h-why">
      <table>
        <thead>
          <tr>
            <th>{tr("What you get")}</th>
            <th>{tr("Typical test-only platform")}</th>
            <th>{tr("Typical learning-only app")}</th>
            <th className="h-why-us">{tr("Spica")}</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([what, test, learn], i) => (
            <tr key={what}>
              <td>{tx(tr, what)}</td>
              <td>{cell(test)}</td>
              <td>{cell(learn)}</td>
              <td className="h-why-us">
                {i === ROWS.length - 1 ? (
                  <span className="h-yes">
                    <Check size={16} aria-hidden="true" />{" "}{tr("Edstellar")}</span>
                ) : (
                  cell("Yes")
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="h-why-note">{tr("A general comparison of typical product categories, not of named products.")}</p>
    </div>
  );
}

// Ways to a result: a direct certificate, preparation then certificate, Full access, or a level test.
export function Routes() {
  const tr = useT();
  const R = [
    { tag: "Certify only, no preparation", title: "Take the real test", price: SHOW_PRICES ? tr("from {{price}}", { price: money("assessment:placement", "USD") }) : NO_PRICE, text: "Already know your English? Skip the preparation: a free sample, then one proctored test, your score report and a certificate anyone can check.", cert: true },
    { tag: "Prepare, then certify", title: "Preparation + real test", price: SHOW_PRICES ? tr("from {{price}}", { price: money("prep:placement", "USD") }) : NO_PRICE, text: "30 days of practice and mock tests for one test, then the real test with a certificate.", cert: true, featured: true },
    { tag: "Everything", title: "Full access", price: SHOW_PRICES ? tr("{{price}} a month", { price: money("full", "USD") }) : NO_PRICE, text: "Every test, unlimited practice tests, 2 mock tests a month in each test, and one final assessment with a certificate.", cert: true },
    { tag: "One level", title: "Level test (A1–C2)", price: SHOW_PRICES ? `${money("level", "USD")}` : NO_PRICE, text: "Check one level at a time: a passed or not-passed result with a score report, and a level certificate when passed.", cert: false },
  ];
  return (
    <div className="h-routes">
      {R.map((r) => (
        <a key={r.title} href={app.signUp} className={`h-route${r.featured ? " feat" : ""}`} data-reveal>
          <span className="h-route-tag">{tx(tr, r.tag)}</span>
          <b>{tx(tr, r.title)}</b>
          <small>{tx(tr, r.text)}</small>
          <span className="h-route-foot">
            <em>{tx(tr, r.price)}</em>
            <span className={r.cert ? "yes" : "no"}>{r.cert ? <><Check size={14} aria-hidden="true" />{" "}{tr("Certificate")}</> : tr("Score report")}</span>
          </span>
        </a>
      ))}
    </div>
  );
}
