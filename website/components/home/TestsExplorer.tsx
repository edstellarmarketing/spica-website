"use client";

import { useT } from "@/lib/i18n/client";
import { tx } from "@/lib/i18n/languages";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock, ListChecks } from "lucide-react";
import { TESTS } from "@/lib/tests";

const FILTERS = [
  { id: "all", label: "All tests" },
  { id: "work", label: "For work" },
  { id: "hire", label: "For hiring" },
  { id: "place", label: "For placement" },
];
const TAGS: Record<string, string[]> = {
  "english-4-skills-essentials": ["work", "hire"],
  "professional-english": ["work", "hire"],
  "speaking-and-listening": ["hire", "work"],
  writing: ["hire", "work"],
  "english-placement": ["place"],
};
const LEVELS: [string, string][] = [
  ["A1", "Beginner"],
  ["A2", "Elementary"],
  ["B1", "Intermediate"],
  ["B2", "Upper intermediate"],
  ["C1", "Advanced"],
  ["C2", "Proficient"],
];

export function TestsExplorer() {
  const tr = useT();
  const [f, setF] = useState("all");
  const tests = TESTS.filter((t) => t.id !== "level" && (f === "all" || TAGS[t.slug]?.includes(f)));
  return (
    <>
      <div className="h-filters" role="group" aria-label={tr("Filter tests")}>
        {FILTERS.map((x) => (
          <button key={x.id} aria-pressed={x.id === f} onClick={() => setF(x.id)}>
            {tx(tr, x.label)}
          </button>
        ))}
      </div>
      <div className="h-tests">
        {tests.map((t) => (
          <Link key={t.slug} href={`/tests/${t.slug}`} className="h-test">
            <div className="h-test-meta">
              <span>
                <Clock size={14} /> {t.minutes.replace("About ", "")}
              </span>
              <span>
                <ListChecks size={14} /> {tx(tr, t.questions)}{" "}{tr("questions")}</span>
            </div>
            <h3>{tx(tr, t.name)}</h3>
            <p>{tx(tr, t.short)}</p>
            <div className="h-skills">
              {(["Speaking", "Listening", "Reading", "Writing"] as const).map((s) => (
                <span key={s} className={t.skills.includes(s) ? "on" : ""}>
                  {tx(tr, s)}
                </span>
              ))}
            </div>
            <span className="h-link">{tr("Explore the test")}{" "}<ArrowRight size={15} />
            </span>
          </Link>
        ))}
      </div>
      <div className="h-levels">
        <div className="h-levels-copy">
          <h3>{tr("Level tests, one for every level")}</h3>
          <p>{tr("28 questions, all at the chosen level. A clear passed or not passed, with results for each skill. To pass: 70% overall and at least 50% in every skill.")}</p>
          <Link href="/tests/level-tests" className="h-link">{tr("How level tests work")}{" "}<ArrowRight size={15} />
          </Link>
        </div>
        <div className="h-level-cards">
          {LEVELS.map(([c, n], i) => (
            <Link key={c} href="/tests/level-tests" className="h-level" style={{ ["--i" as string]: i }}>
              <b>{tx(tr, c)}</b>
              <small>{tx(tr, n)}</small>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
