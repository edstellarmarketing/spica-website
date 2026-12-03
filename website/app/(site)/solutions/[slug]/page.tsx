import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SOLUTIONS } from "@/lib/solutions";
import { SOLUTION_EXTRAS } from "@/lib/solutionExtras";
import { CREDIT_BANDS, EDUCATION_DISCOUNT, LICENCE_BANDS, PILOT, QUOTE, SHOW_PRICES, money } from "@/lib/prices";
import { TESTS } from "@/lib/tests";
import { app } from "@/lib/site";
import { ArrowRight, CheckCircle2, CreditCard, HelpCircle, Lightbulb, Sparkles } from "lucide-react";
import { PageHero } from "@/components/page/PageHero";
import { MockFrame } from "@/components/page/Visuals";
import { SOLUTION_LOOK, TEST_LOOK } from "@/components/page/looks";
import { CandidatesMock, CertificateMock, PracticeMock, ReportMock, TeamMock } from "@/components/home/Mocks";

// The product picture shown beside each audience's headline.
const MOCK: Record<string, React.ReactNode> = {
  companies: <TeamMock />,
  recruiters: <CandidatesMock />,
  universities: <ReportMock />,
  "training-providers": <PracticeMock />,
  individuals: <CertificateMock />,
};

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = SOLUTIONS.find((x) => x.slug === slug);
  const tr = await getT();
  return s ? { title: tr("Spica for {{name}}", { name: tr(s.name) === s.name ? s.name.toLowerCase() : tr(s.name) }), description: `${s.headline}. ${s.answer}` } : {};
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const tr = await getT();
  const { slug } = await params;
  const s = SOLUTIONS.find((x) => x.slug === slug);
  if (!s) notFound();
  const cta = s.cta.href === "SIGNUP" ? app.signUp : s.cta.href;
  const look = SOLUTION_LOOK[s.slug];
  const Icon = look.icon;
  const tests = s.tests.map((t) => TESTS.find((x) => x.slug === t)!).filter(Boolean);
  const extra = SOLUTION_EXTRAS[s.slug];
  const licences = s.slug === "companies" || s.slug === "universities" || s.slug === "training-providers";
  const off = (usd: number) => (s.slug === "universities" ? Math.round(usd * (100 - EDUCATION_DISCOUNT)) / 100 : usd);
  return (
    <>
      <PageHero
        crumbs={[{ href: "/solutions", label: "Solutions" }, { label: s.name }]}
        eyebrow={`For ${s.name.toLowerCase()}`}
        icon={<Icon size={16} />}
        tone={look.tone}
        title={s.headline}
        lead={s.answer}
        actions={
          <>
            <a className="btn primary" href={cta}>
              {tx(tr, s.cta.label)} <ArrowRight size={17} aria-hidden="true" />
            </a>
            <Link className="btn ghost" href="/demo">{tr("See a demo")}</Link>
          </>
        }
        visual={<MockFrame>{tx(tr, MOCK[s.slug])}</MockFrame>}
      />

      {extra && (
        <section className="section">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">
                <Sparkles size={14} />{" "}{tr("What changes")}</p>
              <h2>{tr("What you gain")}</h2>
            </div>
            <div className="grid g3">
              {extra.benefits.map(([h, t], i) => (
                <div className={`card gain tone-${look.tone}`} key={h} data-reveal style={{ ["--i" as string]: i }}>
                  <span className="gain-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{tx(tr, h)}</h3>
                  <p className="muted">{tx(tr, t)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section alt">
        <div className="wrap">
          <div className="sec-head" data-reveal style={{ maxWidth: 760 }}>
            <p className="eyebrow">{tr("The problem")}</p>
            <h2>{tx(tr, s.problem)}</h2>
          </div>
          <div className="grid g3 steps">
            {s.steps.map(([h, t], i) => (
              <div className="card step" key={h} data-reveal style={{ ["--i" as string]: i }}>
                <h3>{tx(tr, h)}</h3>
                <p className="muted">{tx(tr, t)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid g2">
          <div data-reveal>
            <p className="eyebrow">{tr("What you get")}</p>
            <h2>{tr("Everything in one place")}</h2>
            <ul className="ticks">
              {s.features.map((f) => (
                <li key={f}>{tx(tr, f)}</li>
              ))}
            </ul>
          </div>
          <div className={`card example tone-${look.tone}`} data-reveal>
            <p className="example-tag">
              <Lightbulb size={15} />{" "}{tr("For example")}</p>
            <p className="example-text">{tx(tr, s.example)}</p>
            <h3 style={{ marginTop: 22 }}>{tr("Tests that fit best")}</h3>
            <div className="mini-tests">
              {tests.map((t) => {
                const T = (TEST_LOOK[t.slug] ?? { icon: CheckCircle2 }).icon;
                return (
                  <Link key={t.slug} href={`/tests/${t.slug}`} className={`tone-${TEST_LOOK[t.slug]?.tone ?? "clay"}`}>
                    <span className="chooser-icon">
                      <T size={17} />
                    </span>
                    <span>
                      <b>{tx(tr, t.name)}</b>
                      <small>{tx(tr, t.short)}</small>
                    </span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
            <Link className="btn ghost" href="/pricing" style={{ marginTop: 16 }}>{tr("See pricing")}</Link>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap grid g2">
          <div data-reveal>
            <p className="eyebrow">
              <CreditCard size={14} />{" "}{tr("Pricing")}</p>
            <h2>{s.slug === "recruiters" ? tr("Pay per candidate, with credits") : s.slug === "individuals" ? tr("Start free, pay when you are ready") : tr("Licences per learner, per month")}</h2>
            <p className="muted">
              {s.slug === "recruiters"
                ? tr("Buy credits once and spend them as you invite. Each test costs a fixed number of credits, and credits for invitations that expire unused come back.")
                : s.slug === "individuals"
                  ? tr("Try everything free, then choose a month of everything, preparation for one test, or just the real test.")
                  : tr("One licence gives one learner Full access for one month. The more licences you buy at once, the less each costs.") + (SHOW_PRICES && s.slug === "universities" ? " " + tr("Universities and colleges get {{n}}% off.", { n: EDUCATION_DISCOUNT }) : "")}
            </p>
            <div className="actions">
              <Link className="btn primary" href="/pricing">{SHOW_PRICES ? tr("See full pricing") : tr("See the plans")}{" "}<ArrowRight size={17} aria-hidden="true" />
              </Link>
              {s.slug !== "individuals" && (
                <Link className="btn ghost" href="/contact">{tr("Ask for a quote")}</Link>
              )}
            </div>
          </div>
          <div className="card price-box" data-reveal>
            {s.slug === "recruiters" ? (
              <table className="t">
                <thead>
                  <tr>
                    <th>{tr("Test per candidate")}</th>
                    <th>{tr("Credits")}</th>
                    {SHOW_PRICES && <th>{tr("At $")}{tx(tr, CREDIT_BANDS[0].usd)}{" "}{tr("a credit")}</th>}
                  </tr>
                </thead>
                <tbody>
                  {TESTS.filter((t) => t.id !== "level").map((t) => (
                    <tr key={t.slug}>
                      <td>{tx(tr, t.name)}</td>
                      <td>{tx(tr, t.credits)}</td>
                      {SHOW_PRICES && <td>${t.credits * CREDIT_BANDS[0].usd}</td>}
                    </tr>
                  ))}
                  {SHOW_PRICES && <tr>
                    <td colSpan={3} className="muted">{tr("Credits cost")}{" "}{CREDIT_BANDS.map((b) => `$${b.usd}${b.from > 1 ? ` ${tr("from {{n}}", { n: b.from })}` : ""}`).join(", ")}.
                    </td>
                  </tr>}
                </tbody>
              </table>
            ) : s.slug === "individuals" ? (
              <ul className="ticks">
                <li>
                  <b>{tr("Free:")}</b>{" "}{tr("placement test, weekly practice, 2 practice tests and 1 mock test a month")}</li>
                {SHOW_PRICES ? <>
                <li>
                  <b>{tr("Full access:")}</b> {money("full", "USD")}{" "}{tr("a month")}</li>
                <li>
                  <b>{tr("Preparation + test:")}</b>{" "}{tr("from")}{" "}{money("prep:placement", "USD")}
                </li>
                <li>
                  <b>{tr("Real test only:")}</b>{" "}{tr("from")}{" "}{money("assessment:placement", "USD")}
                </li>
                </> : <li>{tr("Full access, preparation + test, or a real test only. Prices are shown after a free sign-up.")}</li>}
              </ul>
            ) : (
              <>
                <div className="price-bands">
                  {LICENCE_BANDS.map((b) => (
                    <div key={b.tier}>
                      <small>{tx(tr, b.tier)}</small>
                      <b>{SHOW_PRICES ? `$${off(b.usd)}` : tr(QUOTE)}</b>
                      <span>{SHOW_PRICES ? <>{tr("per learner-month")}{b.from > 1 ? `, ${tr("{{n}}+ licences in one purchase", { n: b.from })}` : ""}</> : b.from > 1 ? tr("{{n}}+ licences in one purchase", { n: b.from }) : tr("Any number of licences")}</span>
                    </div>
                  ))}
                </div>
                {licences && (
                  <p className="muted" style={{ marginBottom: 0 }}>{tr("Want to try first? A pilot gives")}{" "}{tx(tr, PILOT.licences)}{" "}{tr("licences for")}{" "}{tx(tr, PILOT.days)}{" "}{tr("days.")}</p>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {extra && (
        <section className="section">
          <div className="wrap narrow">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">
                <HelpCircle size={14} />{" "}{tr("Questions")}</p>
              <h2>{tr("Common questions from")}{" "}{tr(s.name) === s.name ? s.name.toLowerCase() : tr(s.name)}</h2>
            </div>
            <div className="faq">
              {extra.faq.map(([q, a]) => (
                <details key={q}>
                  <summary>{tx(tr, q)}</summary>
                  <p>{tx(tr, a)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
