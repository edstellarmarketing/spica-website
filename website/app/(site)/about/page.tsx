import { T } from "@/lib/i18n/T";
import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Heart, Layers, Lock, Scale, Search, ShieldCheck, UserCheck, Users } from "lucide-react";
import { EDSTELLAR } from "@/lib/edstellar";
import { PageHero } from "@/components/page/PageHero";
import { JourneyMock } from "@/components/page/Visuals";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("About"),
  description: "Spica is built by Edstellar to give organisations and individuals one place to learn, practise and certify English.",
};
}

const PROBLEMS: [React.ElementType, string, string][] = [
  [Building2, "Companies", "Spend money on English training without seeing who needs it or whether it worked."],
  [Search, "Recruiters", "Spend interviews finding out that a candidate's English is not good enough."],
  [Users, "Learners", "Have few affordable ways to show their level to an employer."],
];

const VALUES: [React.ElementType, string, React.ReactNode][] = [
  [Scale, "Fair", "Speaking is scored on how clearly you are understood, not on your accent, and British, American and Indian spellings are all accepted."],
  [UserCheck, "Trustworthy", "AI scores the answers, and people review flags and any score someone asks to have checked."],
  [
    Lock,
    "Private",
    <><T>{"Data protected, deleted on a fixed schedule, and never sold."}</T>{" "}<Link href="/security"><T>{"How we protect it"}</T></Link>.
    </>,
  ],
];

export default async function AboutPage() {
  const tr = await getT();
  return (
    <>
      <PageHero
        crumbs={[{ label: "About" }]}
        eyebrow={tr("About Spica")}
        icon={<Heart size={16} />}
        tone="plum"
        title={
          <>{tr("English you can")}{" "}<span className="ph-accent">{tr("measure, improve and prove")}</span>
          </>
        }
        lead={tr("Spica is built by Edstellar, a corporate training company, to give organisations and individuals one place to learn, practise and certify English.")}
        visual={<JourneyMock />}
      />
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Why we built it")}</p>
            <h2>{tr("Three problems, one platform")}</h2>
            <p className="muted">{tr("Spica answers all three: tests on one scale that reports the CEFR levels, practice for every question type, and a proctored final test with a certificate anyone can check online.")}</p>
          </div>
          <div className="grid g3">
            {PROBLEMS.map(([I, h, t], i) => (
              <div key={h} className="card icard" data-reveal style={{ ["--i" as string]: i }}>
                <span className="icard-icon">
                  <I size={20} />
                </span>
                <h3>{tx(tr, h)}</h3>
                <p className="muted">{tx(tr, t)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("What we stand for")}</p>
            <h2>{tr("Fair, trustworthy and private")}</h2>
          </div>
          <div className="grid g3">
            {VALUES.map(([I, h, t], i) => (
              <div key={h} className="card icard" data-reveal style={{ ["--i" as string]: i }}>
                <span className="icard-icon">
                  <I size={20} />
                </span>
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
            <p className="eyebrow">
              <ShieldCheck size={14} />{" "}{tr("How Spica is built")}</p>
            <h2>{tr("Built so a result means something")}</h2>
            <ul className="ticks">
              <li>{tr("Every question is written to CEFR-based specifications, checked automatically and answered blind by a separate reviewer.")}</li>
              <li>{tr("Practice, mock and real tests use separate question banks. Real-test questions are never shown afterwards.")}</li>
              <li>{tr("Every test taker gets the same time, and each recording plays once, in a clear female or male voice.")}</li>
              <li>{tr("Speaking is scored on how clearly you are understood, not on your accent.")}</li>
              <li>{tr("People decide every proctoring flag. Nothing fails anyone automatically.")}</li>
              <li>{tr("Menus and instructions in 18 languages.")}</li>
            </ul>
          </div>
          <div className="card" data-reveal>
            <p className="eyebrow">
              <Layers size={14} />{" "}{tr("At a glance")}</p>
            <div className="about-stats">
              <div>
                <b>5</b>
                <span>{tr("main tests, plus Level Tests from A1 to C2")}</span>
              </div>
              <div>
                <b>10–90</b>
                <span>{tr("one Spica scale, reported on the CEFR levels")}</span>
              </div>
              <div>
                <b>{tr("Minutes")}</b>
                <span>{tr("for most results; spoken answers can take a little longer")}</span>
              </div>
              <div>
                <b>{tr("Online")}</b>
                <span>{tr("certificates anyone can check with a code or QR code")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">
              <Building2 size={14} />{" "}{tr("Built by Edstellar")}</p>
            <h2>{tr("Training and testing from the same partner")}</h2>
            <p className="muted">{tr("Spica is built by Edstellar, a corporate training company. Organisations can pair English testing with training programmes and the rest of the Edstellar platforms.")}</p>
          </div>
          <div className="grid g4">
            {EDSTELLAR.map(([name, text], i) => (
              <div className="card" key={name} data-reveal style={{ ["--i" as string]: i }}>
                <CheckCircle2 size={18} className="about-tick" aria-hidden="true" />
                <h3>{tx(tr, name)}</h3>
                <p className="muted">{tx(tr, text)}</p>
              </div>
            ))}
          </div>
          <div className="actions" style={{ marginTop: 24 }}>
            <Link className="btn primary" href="/demo">{tr("Book a demo")}{" "}<ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="btn ghost" href="/contact">{tr("Contact us")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
