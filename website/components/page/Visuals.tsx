import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  KeyRound,
  ListChecks,
  Lock,
  MonitorUp,
  ScanFace,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { LICENCE_BANDS, NO_PRICE, QUOTE, SHOW_PRICES, money } from "@/lib/prices";
import type { TestInfo } from "@/lib/tests";
import { SKILL_ICON } from "./looks";

// Pictures for the right-hand side of page heroes. Built from HTML; any
// people or figures shown are labelled as examples.

// Wraps a Home page mock so its styles (scoped to .h) apply.
export function MockFrame({ children }: { children: React.ReactNode }) {
  return <div className="h ph-mock">{children}</div>;
}

export async function TestFacts({ t }: { t: TestInfo }) {
  const tr = await getT();
  const isLevel = t.id === "level";
  return (
    <div className="vcard">
      <div className="vcard-head">
        <b>{tx(tr, t.name)}</b>
        <span className="vchip">
          <Clock size={13} /> {tx(tr, t.minutes)}
        </span>
      </div>
      <div className="facts">
        <div>
          <small>{tr("Questions")}</small>
          <b>{tx(tr, t.questions)}</b>
        </div>
        <div>
          <small>{tr("Parts")}</small>
          <b>{tx(tr, t.parts.length)}</b>
        </div>
        <div>
          <small>{isLevel ? tr("Level test") : tr("Real test")}</small>
          {SHOW_PRICES ? <><b>{money(t.priceKey, "USD")}</b>
          <small>{money(t.priceKey, "USD")}</small></> : <b>{isLevel ? tr("Score report") : tr("Certificate")}</b>}
        </div>
        <div>
          <small>{tr("Organisations")}</small>
          <b>{tx(tr, t.credits)}</b>
          <small>{tr(t.credits > 1 ? "credits" : "credit")}{" "}{tr("per person")}</small>
        </div>
      </div>
      <div className="vskills">
        {t.skills.map((s) => {
          const I = SKILL_ICON[s];
          return (
            <span key={s}>
              <I size={15} /> {tx(tr, s)}
            </span>
          );
        })}
      </div>
      <div className="vfoot">
        <CheckCircle2 size={15} /> {isLevel ? tr("Passed or not passed at the chosen level") : tr("Score report and certificate with a QR code")}
      </div>
    </div>
  );
}

export async function PriceMock() {
  const tr = await getT();
  const lowest = Math.min(...LICENCE_BANDS.map((b) => b.usd));
  return (
    <div className="vstack">
      <div className="vcard">
        <div className="vcard-head">
          <b>{tr("Full access")}</b>
          <span className="vchip">
            <Sparkles size={13} />{" "}{tr("Most complete")}</span>
        </div>
        <div className="vprice">
          {SHOW_PRICES ? <>{money("full", "USD")} <small>{tr("a month")}</small></> : <small>{tr(NO_PRICE)}</small>}
        </div>
        <ul className="vlist">
          <li>
            <CheckCircle2 size={15} />{" "}{tr("All five main tests and every Practice Module")}</li>
          <li>
            <CheckCircle2 size={15} />{" "}{tr("2 mock tests a month in each test")}</li>
          <li>
            <CheckCircle2 size={15} />{" "}{tr("One final assessment with a certificate")}</li>
        </ul>
        <div className="vfoot">
          <Clock size={15} />{" "}{tr("One month at a time. Nothing renews by surprise.")}</div>
      </div>
      <div className="vcard vmini">
        <b>{tr("Free")}</b>
        <span>{tr("A placement test and practice every week")}</span>
      </div>
      <div className="vcard vmini alt">
        <b>{tr("Organisations")}</b>
        <span>{SHOW_PRICES ? <>{tr("From US$")}{tx(tr, lowest)}{" "}{tr("per learner-month")}</> : tr(QUOTE)}</span>
      </div>
    </div>
  );
}

export async function SecurityMock() {
  const tr = await getT();
  const checks: [React.ElementType, string, string][] = [
    [UserCheck, "Identity", "ID check before the test"],
    [ScanFace, "Face", "Camera checks during the test"],
    [MonitorUp, "Screen", "Screen sharing for proctored tests"],
    [Eye, "People", "Every flag reviewed by a person"],
  ];
  return (
    <div className="vstack">
      <div className="vcard">
        <div className="vcard-head">
          <b>{tr("Proctored final assessment")}</b>
          <span className="vchip ok">
            <ShieldCheck size={13} />{" "}{tr("Protected")}</span>
        </div>
        <ul className="vchecks">
          {checks.map(([I, h, t]) => (
            <li key={h}>
              <span>
                <I size={17} />
              </span>
              <div>
                <b>{tx(tr, h)}</b>
                <small>{tx(tr, t)}</small>
              </div>
              <CheckCircle2 size={17} className="vok" />
            </li>
          ))}
        </ul>
      </div>
      <div className="vrow">
        <div className="vcard vmini">
          <Lock size={17} />
          <span>{tr("Encrypted in transit and at rest")}</span>
        </div>
        <div className="vcard vmini">
          <KeyRound size={17} />
          <span>{tr("Two-step sign-in for staff")}</span>
        </div>
      </div>
    </div>
  );
}

export async function AudienceTiles({ items }: { items: { label: string; icon: React.ElementType; tone: string }[] }) {
  const tr = await getT();
  return (
    <div className="tiles">
      {items.map((a, i) => {
        const I = a.icon;
        return (
          <div key={a.label} className={`tile tone-${a.tone}`} style={{ ["--i" as string]: i }}>
            <span>
              <I size={22} />
            </span>
            <b>{tx(tr, a.label)}</b>
          </div>
        );
      })}
      <div className="tile tile-scale">
        <b>{tr("One scale")}</b>
        <small>{tr("10–90 · CEFR A1–C2")}</small>
      </div>
    </div>
  );
}

export async function JourneyMock() {
  const tr = await getT();
  const steps: [React.ElementType, string, string][] = [
    [ListChecks, "Know", "A level for each skill from one placement test"],
    [TrendingUp, "Improve", "A study plan for that level, with feedback on every answer"],
    [BadgeCheck, "Prove", "A proctored final assessment and a certificate anyone can check"],
  ];
  return (
    <div className="journey">
      {steps.map(([I, h, t], i) => (
        <div key={h} className="vcard jstep" style={{ ["--i" as string]: i }}>
          <span className="jnum">{i + 1}</span>
          <span className="jicon">
            <I size={20} />
          </span>
          <div>
            <b>{tx(tr, h)}</b>
            <small>{tx(tr, t)}</small>
          </div>
        </div>
      ))}
    </div>
  );
}

export async function DocMock({ lines }: { lines: string[] }) {
  const tr = await getT();
  return (
    <div className="vcard vdoc">
      <div className="vcard-head">
        <b>
          <FileCheck2 size={16} />{" "}{tr("Documents")}</b>
      </div>
      <ul className="vlist">
        {lines.map((l) => (
          <li key={l}>
            <CheckCircle2 size={15} /> {tx(tr, l)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function ConnectMock({ items }: { items: string[] }) {
  const tr = await getT();
  return (
    <div className="connect">
      <div className="connect-hub">
        <b>{tr("Spica")}</b>
        <small>{tr("Enterprise")}</small>
      </div>
      <div className="connect-grid">
        {items.map((x, i) => (
          <span key={x} className="vchip" style={{ ["--i" as string]: i }}>
            {tx(tr, x)}
          </span>
        ))}
      </div>
    </div>
  );
}
