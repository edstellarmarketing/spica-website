import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Check, Compass, CreditCard, GraduationCap, Rocket, User, X } from "lucide-react";
import { IndividualPlans } from "@/components/IndividualPlans";
import { PageHero } from "@/components/page/PageHero";
import { PriceMock } from "@/components/page/Visuals";
import { CREDIT_BANDS, EDUCATION_DISCOUNT, LICENCE_BANDS, NO_PRICE, PILOT, QUOTE, SHOW_PRICES, money } from "@/lib/prices";
import { app } from "@/lib/site";
import { TESTS } from "@/lib/tests";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("Pricing"),
  description: "Spica pricing for individuals and organisations: free placement test, Full access by the month, single tests, learner licences and credits for tests and recruitment.",
};
}

const FAQ: [string, string][] = [
  ...(SHOW_PRICES ? [] : ([["Where can I see prices?", "In Spica, after a free sign-up: open Plans. Organisations: book a demo or talk to us for a quote."]] as [string, string][])),
  ["Which currency are prices in?", "US dollars, for everyone, India included. In India, 18% GST is added."],
  ["How do I pay?", "By card, in US dollars, in every country. Organisations on Business and Enterprise can also pay by invoice and purchase order."],
  ["Is tax included?", "Prices are before tax. In India, 18% GST is added; elsewhere, other taxes as the law requires."],
  ["Can I cancel a monthly subscription?", "Yes, at any time in Plans. You keep Full access to the end of the month you paid for and are not charged again."],
  ["Can I get a refund?", "A purchase you have not started using can be refunded within 14 days. Time already used and months not yet used are not refunded; the monthly subscription is the flexible option. A test that a fault on our side stopped can be taken again or refunded. Full rules are in the Terms."],
  ["Do unused credits come back?", "Yes. Credits for invitations that expire unused, and for tests stopped before the first question, go back to your balance."],
];

export default async function PricingPage() {
  const tr = await getT();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Pricing" }]}
        eyebrow="Pricing"
        icon={<CreditCard size={16} />}
        tone="moss"
        title={
          <>{SHOW_PRICES ? tr("Simple prices,") : tr("Simple plans,")}{" "}<span className="ph-accent">{tr("nothing renews by surprise")}</span>
          </>
        }
        lead={SHOW_PRICES ? tr("Start free. Pay for a single test, a month of everything, or licences and credits for your organisation.") : tr("Start free. Choose a single test, a month of everything, or licences and credits for your organisation.")}
        actions={
          <>
            <a className="btn primary" href="#individuals">{tr("For individuals")}{" "}<ArrowRight size={17} aria-hidden="true" />
            </a>
            <a className="btn ghost" href="#organisations">{tr("For organisations")}</a>
          </>
        }
        visual={<PriceMock />}
      />
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">
              <Compass size={14} />{" "}{tr("Choose")}</p>
            <h2>{tr("Which plan is right for you?")}</h2>
            <p className="muted">{tr("Start from what you want to achieve. You can always start free and move up later.")}</p>
          </div>
          <div className="grid g4 goals">
            {[
              ["I want to know my level", "A free placement test gives your level for each skill, plus practice every week.", "Free", app.signUp, "Start free"],
              ["I need a certificate soon", "Take one real test with a score report and a certificate anyone can check.", SHOW_PRICES ? tr("from {{price}}", { price: money("assessment:placement", "USD") }) : NO_PRICE, "#individuals", "See single tests"],
              ["I want to pass one test", "30 days of practice and mock tests for that test, then the real test.", SHOW_PRICES ? tr("from {{price}}", { price: money("prep:placement", "USD") }) : NO_PRICE, "#individuals", "See preparation"],
              ["I want to improve overall", "Every main test, unlimited practice tests, mock tests and a final assessment.", SHOW_PRICES ? tr("{{price}} a month", { price: money("full", "USD") }) : NO_PRICE, "#individuals", "See Full access"],
            ].map(([h, d, price, href, cta]) => (
              <a className="card goal" href={href} key={h} data-reveal>
                <h3>{tx(tr, h)}</h3>
                <p className="muted">{tx(tr, d)}</p>
                <span className="path-tag">{tx(tr, price)}</span>
                <span className="goal-cta">
                  {tx(tr, cta)} <ArrowRight size={15} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
          <p className="muted" style={{ marginTop: 14 }}>{tr("Buying for a team?")}{" "}<a href="#organisations">{tr("See licences and credits for organisations")}</a>.
          </p>

          <div className="table-wrap" style={{ marginTop: 32 }} data-reveal>
            <table className="t compare">
              <thead>
                <tr>
                  <th />
                  <th>{tr("Free")}</th>
                  <th>{tr("Preparation + test")}</th>
                  <th>{tr("Full access")}</th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Tests covered", "Try any test", "One test of your choice", "All five main tests"],
                    ["Placement test with a level for each skill", true, true, true],
                    ["Practice tests", "2 a month", "Unlimited, for that test", "Unlimited"],
                    ["Mock tests under real conditions", "1 a month", "2 a month, for that test", "2 a month in each test"],
                    ["Score reports", "Summary", "Full", "Full"],
                    ["Real test with a certificate", false, "That test", "One final assessment"],
                    ["Price", "Free", SHOW_PRICES ? tr("from {{price}}", { price: money("prep:placement", "USD") }) : NO_PRICE, SHOW_PRICES ? tr("{{price}} a month", { price: money("full", "USD") }) : NO_PRICE],
                  ] as [string, string | boolean, string | boolean, string | boolean][]
                ).map(([row, ...cells]) => (
                  <tr key={row}>
                    <td>
                      <b>{tx(tr, row)}</b>
                    </td>
                    {cells.map((c, i) => (
                      <td key={i}>
                        {c === true ? <Check size={18} className="yes" aria-label={tr("Included")} /> : c === false ? <X size={18} className="no" aria-label={tr("Not included")} /> : tx(tr, c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ marginTop: 10, fontSize: "0.88rem" }}>{tr("One month of Full access includes up to 10 mock tests: 2 in each of the five main tests. Level Tests (A1–C2) are bought separately.")}</p>
        </div>
      </section>

      <section className="section alt" id="individuals">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">
              <User size={14} />{" "}{tr("For individuals")}</p>
            <h2>{tr("Learn, practise and get certified")}</h2>
          </div>
          <IndividualPlans />
        </div>
      </section>

      <section className="section alt" id="organisations">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">
              <Building2 size={14} />{" "}{tr("For organisations")}</p>
            <h2>{tr("Licences for learners, credits for tests")}</h2>
          </div>
          <p className="lead">{tr("Companies, universities and training providers buy")}{" "}<b>{tr("learner licences")}</b>{tr(". Recruiters and anyone giving single tests use")}{" "}
            <b>{tr("credits")}</b>{SHOW_PRICES ? tr(". Prices in US dollars.") : "."}</p>
          <div className="grid g3" style={{ marginTop: 28 }}>
            {LICENCE_BANDS.map((b) => (
              <div key={b.tier} className={`card plan${b.tier === "Business" ? " featured" : ""}`} data-reveal>
                <h3>{tx(tr, b.tier)}</h3>
                {SHOW_PRICES ? (
                  <div className="price">{tr("US$")}{tx(tr, b.usd)} <small>{tr("per learner-month")}</small>
                  </div>
                ) : (
                  <div className="price"><small>{tr(QUOTE)}</small></div>
                )}
                <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>
                  {b.from === 1 ? tr("Any number of licences") : tr("{{n}}+ licences in one purchase", { n: b.from })}
                </p>
                <ul className="ticks">
                  {b.tier === "Starter" && (
                    <>
                      <li>{tr("Full access for every learner")}</li>
                      <li>{tr("Up to 3 managers and 5 batches")}</li>
                      <li>{tr("Reports by person and batch")}</li>
                      <li>{tr("Certificates from the final assessment")}</li>
                    </>
                  )}
                  {b.tier === "Business" && (
                    <>
                      <li>{tr("Everything in Starter")}</li>
                      <li>{tr("Unlimited managers and batches")}</li>
                      <li>{tr("Manager licence pools and requests")}</li>
                      <li>{tr("Audit log and scheduled reports")}</li>
                      <li>{tr("Secure proctoring")}</li>
                      <li>{tr("Invoice and purchase order")}</li>
                    </>
                  )}
                  {b.tier === "Enterprise" && (
                    <>
                      <li>{tr("Everything in Business")}</li>
                      <li>{tr("Company sign-in (SSO) and automatic accounts (SCIM)")}</li>
                      <li>{tr("API and webhooks")}</li>
                      <li>{tr("Required two-step sign-in and IP limits")}</li>
                      <li>{tr("Data governance controls")}</li>
                      <li>{tr("Dedicated account manager")}</li>
                    </>
                  )}
                </ul>
                <Link className={`btn ${b.tier === "Business" ? "primary" : "ghost"}`} href="/contact">
                  {b.tier === "Enterprise" ? tr("Talk to us") : tr("Get started")}
                </Link>
              </div>
            ))}
          </div>
          <div className="perks" data-reveal>
            <div>
              <User size={20} />
              <span>{tr("One licence gives one learner Full access for one month, including a final assessment with a certificate.")}</span>
            </div>
            {SHOW_PRICES && <div>
              <GraduationCap size={20} />
              <span>{tr("Universities and colleges:")}{" "}{tx(tr, EDUCATION_DISCOUNT)}{tr("% off.")}</span>
            </div>}
            <div>
              <Rocket size={20} />
              <span>{tr("Pilot:")}{" "}{tx(tr, PILOT.licences)}{" "}{tr("licences for")}{" "}{tx(tr, PILOT.days)}{" "}{tr("days to try Spica with your team.")}</span>
            </div>
          </div>

          <h3 style={{ marginTop: 40 }}>{tr("Credits for tests and recruitment")}</h3>
          <div className={SHOW_PRICES ? "grid g2" : ""}>
            {SHOW_PRICES && <div className="table-wrap">
              <table className="t">
                <thead>
                  <tr>
                    <th>{tr("Credits bought at once")}</th>
                    <th>{tr("Price per credit")}</th>
                  </tr>
                </thead>
                <tbody>
                  {CREDIT_BANDS.map((b, i) => (
                    <tr key={b.from}>
                      <td>{CREDIT_BANDS[i + 1] ? `${b.from}–${CREDIT_BANDS[i + 1].from - 1}` : `${b.from}+`}</td>
                      <td>{tr("US$")}{tx(tr, b.usd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}
            <div className="table-wrap">
              <table className="t">
                <thead>
                  <tr>
                    <th>{tr("Test")}</th>
                    <th>{tr("Credits per person")}</th>
                  </tr>
                </thead>
                <tbody>
                  {TESTS.map((t) => (
                    <tr key={t.slug}>
                      <td>{tx(tr, t.name)}</td>
                      <td>{tx(tr, t.credits)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap faq" style={{ maxWidth: 820 }}>
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Questions")}</p>
            <h2>{tr("Billing questions")}</h2>
          </div>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{tx(tr, q)}</summary>
              <p>{tx(tr, a)}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
