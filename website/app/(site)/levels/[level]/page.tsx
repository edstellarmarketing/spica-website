import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, Briefcase, BookOpen, Headphones, Layers, Mic, PenLine, TrendingUp } from "lucide-react";
import { AT_WORK } from "@/lib/levelExtras";
import { NO_PRICE, SHOW_PRICES, money } from "@/lib/prices";
import { PageHero } from "@/components/page/PageHero";
import { LEVELS } from "@/lib/levels";
import { app } from "@/lib/site";
import { LevelScale } from "@/components/page/LevelScale";

export function generateStaticParams() {
  return LEVELS.map((l) => ({ level: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ level: string }> }): Promise<Metadata> {
  const { level } = await params;
  const l = LEVELS.find((x) => x.slug === level);
  const tr = await getT();
  return l ? { title: tr("{{code}} English level ({{name}})", { code: l.code, name: tr(l.name) }), description: `What ${l.code} English means in speaking, listening, reading and writing. ${l.summary}` } : {};
}

export default async function LevelPage({ params }: { params: Promise<{ level: string }> }) {
  const tr = await getT();
  const { level } = await params;
  const i = LEVELS.findIndex((x) => x.slug === level);
  if (i < 0) notFound();
  const l = LEVELS[i];
  const prev = LEVELS[i - 1];
  const next = LEVELS[i + 1];
  const skills: [React.ElementType, string, string][] = [
    [Mic, "Speaking", l.speaking],
    [Headphones, "Listening", l.listening],
    [BookOpen, "Reading", l.reading],
    [PenLine, "Writing", l.writing],
  ];
  return (
    <>
      <PageHero
        crumbs={[{ href: "/levels", label: "English levels" }, { label: l.code }]}
        eyebrow={`Spica score ${l.range}`}
        icon={<Layers size={16} />}
        title={
          <>
            {tx(tr, l.code)}{" "}{tr("English:")}{" "}<span className="ph-accent">{tx(tr, l.name)}</span>
          </>
        }
        lead={l.summary}
        actions={
          <>
            <a className="btn primary" href={app.signUp}>{tr("Find your level free")}{" "}<ArrowRight size={17} aria-hidden="true" />
            </a>
            <Link className="btn ghost" href="/tests/level-tests">{tr("Take the")}{" "}{tx(tr, l.code)}{" "}{tr("Level Test")}</Link>
          </>
        }
        visual={<LevelScale active={l.code} />}
      />
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Skill by skill")}</p>
            <h2>{tr("At")}{" "}{tx(tr, l.code)}{tr(", you can…")}</h2>
          </div>
          <div className="icon-cards">
            {skills.map(([I, h, t], k) => (
              <div key={h} className="icard" data-reveal style={{ ["--i" as string]: k }}>
                <span className="icard-icon">
                  <I size={20} />
                </span>
                <h3>{tx(tr, h)}</h3>
                <p className="muted">{tx(tr, t)}</p>
              </div>
            ))}
          </div>
          <p className="muted" style={{ marginTop: 20, fontSize: "0.92rem" }}>{tr("People often have different levels in different skills. A Spica score report shows a level for each skill.")}</p>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap grid g2">
          <div data-reveal>
            <p className="eyebrow">
              <Briefcase size={14} />{" "}{tr("At work")}</p>
            <h2>{tr("What")}{" "}{tx(tr, l.code)}{" "}{tr("looks like at work")}</h2>
            <ul className="ticks">
              {(AT_WORK[l.code] ?? []).map((w) => (
                <li key={w}>{tx(tr, w)}</li>
              ))}
            </ul>
          </div>
          <div className="card" data-reveal>
            <p className="eyebrow">
              <BadgeCheck size={14} />{" "}{tr("Prove it")}</p>
            <h3>{tr("The")}{" "}{tx(tr, l.code)}{" "}{tr("Level Test")}</h3>
            <dl className="lv-facts">
              <div>
                <dt>{tr("Questions")}</dt>
                <dd>{tr("About 28, all at")}{" "}{tx(tr, l.code)}</dd>
              </div>
              <div>
                <dt>{tr("Skills")}</dt>
                <dd>{tr("All four")}</dd>
              </div>
              <div>
                <dt>{tr("Pass mark")}</dt>
                <dd>{tr("70% overall, at least 50% in each skill")}</dd>
              </div>
              <div>
                <dt>{tr("Price")}</dt>
                <dd>
                  {SHOW_PRICES ? money("level", "USD") : tr(NO_PRICE)}
                </dd>
              </div>
            </dl>
            <p className="muted" style={{ fontSize: "0.9rem" }}>{tr("A passed or not-passed result with a score report, and a level certificate when you pass; you can retake it after 7 days. Every full test also reports levels from A1 to C2.")}</p>
            <div className="actions">
              <a className="btn primary small" href={app.signUp}>{tr("Take the")}{" "}{tx(tr, l.code)}{" "}{tr("Level Test")}</a>
              <Link className="btn ghost small" href="/tests">{tr("Compare the tests")}</Link>
            </div>
          </div>
        </div>
      </section>

      {next && (
        <section className="section">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">
                <TrendingUp size={14} />{" "}{tr("Next step")}</p>
              <h2>{tr("From")}{" "}{tx(tr, l.code)}{" "}{tr("to")}{" "}{tx(tr, next.code)}
              </h2>
              <p className="muted">{tr("At {{code}}, a person {{what}}", { code: next.code, what: tr(next.summary).charAt(0).toLowerCase() + tr(next.summary).slice(1) })}</p>
            </div>
            <div className="grid g3 steps">
              {[
                ["Find your weakest skill", "A free placement test shows your level in each skill, so you know where to start."],
                ["Practise with a plan", tr("Spica sets weekly tasks toward {{level}}, with Practice Modules for every question type and feedback on every answer.", { level: next.code })],
                ["Check you are ready", tr("Timed mock tests show how close you are; then take the {{level}} Level Test or a full test to prove it.", { level: next.code })],
              ].map(([h, t], k) => (
                <div className="card step" key={h} data-reveal style={{ ["--i" as string]: k }}>
                  <h3>{tx(tr, h)}</h3>
                  <p className="muted">{tx(tr, t)}</p>
                </div>
              ))}
            </div>
            <div className="actions" style={{ marginTop: 20 }}>
              <a className="btn primary" href={app.signUp}>{tr("Start free")}{" "}<ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}

      <section className="section alt">
        <div className="wrap level-nav">
          {prev ? (
            <Link href={`/levels/${prev.slug}`} className="tcard">
              <span className="tcard-more">
                <ArrowLeft size={16} aria-hidden="true" /> {tx(tr, prev.code)} · {tx(tr, prev.name)}
              </span>
              <p className="muted">{tx(tr, prev.summary)}</p>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/levels/${next.slug}`} className="tcard">
              <span className="tcard-more">
                {tx(tr, next.code)} · {tx(tr, next.name)} <ArrowRight size={16} aria-hidden="true" />
              </span>
              <p className="muted">{tx(tr, next.summary)}</p>
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
