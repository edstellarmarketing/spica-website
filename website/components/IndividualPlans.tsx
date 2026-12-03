"use client";

import { useT } from "@/lib/i18n/client";
import { tx } from "@/lib/i18n/languages";
import { type Currency, NO_PRICE, SHOW_PRICES, money } from "@/lib/prices";
import { app } from "@/lib/site";
import { TESTS } from "@/lib/tests";

// Individual plans, in US dollars. Prices come from lib/prices.ts.
export function IndividualPlans() {
  const tr = useT();
  // One price list in US dollars for everyone, India included (20 Nov 2026).
  const c: Currency = "USD";
  const tests = TESTS.filter((t) => t.id !== "level");
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, margin: "8px 0 24px" }}>
        <p className="muted" style={{ margin: 0 }}>{SHOW_PRICES ? tr("Prices in US dollars, before tax. In India, 18% GST is added.") : tr("Prices are shown in Spica after a free sign-up, in US dollars. Organisations get a quote.")}</p>
      </div>

      <div className="grid g3">
        <div className="card plan">
          <h3>{tr("Free")}</h3>
          {SHOW_PRICES && <div className="price">{money("free", c)}</div>}
          <ul className="ticks">
            <li>{tr("One placement test with a level for each skill")}</li>
            <li>{tr("3 practice sessions a week")}</li>
            <li>{tr("2 practice tests and 1 mock test a month")}</li>
            <li>{tr("Summary reports")}</li>
          </ul>
          <a className="btn ghost" href={app.signUp}>{tr("Start free")}</a>
        </div>
        <div className="card plan featured">
          <span className="pill clay" style={{ alignSelf: "flex-start" }}>{tr("Most complete")}</span>
          <h3>{tr("Full access")}</h3>
          <div className="price">
            {SHOW_PRICES ? <>{money("full", c)} <small>{tr("a month")}</small></> : <small>{tr(NO_PRICE)}</small>}
          </div>
          <ul className="ticks">
            <li>{tr("All five main tests and every Practice Module (Level Tests are bought separately)")}</li>
            <li>{tr("Unlimited practice tests")}</li>
            <li>{tr("2 mock tests a month in each test")}</li>
            <li>{tr("Full progress and score reports")}</li>
            <li>{tr("One final assessment with a certificate")}</li>
          </ul>
          <p className="muted" style={{ fontSize: "0.88rem", margin: 0 }}>{tr("One month at a time: buy another month when you need it, or subscribe monthly and cancel any time.")}</p>
          <a className="btn primary" href={app.signUp}>{tr("Get Full access")}</a>
        </div>
        <div className="card plan">
          <h3>{tr("One test")}</h3>
          <div className="price">
            {SHOW_PRICES ? <><small>{tr("from")}</small> {money("assessment:placement", c)}</> : <small>{tr(NO_PRICE)}</small>}
          </div>
          <ul className="ticks">
            <li>{tr("A real, proctored test with a score report and certificate")}</li>
            <li>{tr("A free sample first, with the same checks")}</li>
            <li>{tr("Or preparation + test: 30 days of practice for that test, then the real test")}</li>
          </ul>
          <a className="btn ghost" href={app.signUp}>{tr("Choose a test")}</a>
        </div>
      </div>

      <h3 style={{ marginTop: 40 }}>{tr("Single tests")}</h3>
      <div className="table-wrap">
        <table className="t">
          <thead>
            <tr>
              <th>{tr("Test")}</th>
              <th>{tr("Real test only")}</th>
              <th>{tr("Preparation + test (30 days)")}</th>
            </tr>
          </thead>
          <tbody>
            {tests.map((t) => (
              <tr key={t.slug}>
                <td>{tx(tr, t.name)}</td>
                <td>{SHOW_PRICES ? money(t.priceKey, c) : "✓"}</td>
                <td>{t.prepKey ? (SHOW_PRICES ? money(t.prepKey, c) : "✓") : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 style={{ marginTop: 40 }}>{tr("Other options")}</h3>
      <div className="table-wrap">
        <table className="t">
          <tbody>
            <tr>
              <td>
                <b>{tr("Level Test")}</b> (A1–C2)
              </td>
              {SHOW_PRICES && <td>{money("level", c)}</td>}
              <td>{tr("Passed or not passed at one level, with a level certificate when you pass.")}</td>
            </tr>
            <tr>
              <td>
                <b>{tr("Practice pack")}</b>
              </td>
              {SHOW_PRICES && <td>{money("pack", c)}</td>}
              <td>{tr("30 days of Practice Modules in every question type, toward a level you choose.")}</td>
            </tr>
            <tr>
              <td>
                <b>{tr("Certificate: 12 more months")}</b>
              </td>
              {SHOW_PRICES && <td>{money("certExtend", c)}</td>}
              <td>{tr("Certificates are valid for 12 months; extend once the test is done.")}</td>
            </tr>
            <tr>
              <td>
                <b>{tr("Certificate: lifetime")}</b>
              </td>
              {SHOW_PRICES && <td>{money("certLifetime", c)}</td>}
              <td>{tr("The certificate never expires.")}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
