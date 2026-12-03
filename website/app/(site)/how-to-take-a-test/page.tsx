import { T } from "@/lib/i18n/T";
import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, BookOpenCheck, ClipboardList, Laptop, MonitorCheck, Rocket, ShoppingCart, UserPlus } from "lucide-react";
import { PageHero } from "@/components/page/PageHero";
import { app } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("How to take a test"),
  description: "How to take a Spica English test, step by step: create an account, choose a test, prepare, the free sample, test day, results and your certificate.",
};
}

const STEPS: [React.ElementType, string, React.ReactNode][] = [
  [UserPlus, "Create a free account", "Sign up and take the free placement test. It gives you a level for each skill, so you know where you start."],
  [
    ShoppingCart,
    "Choose your test",
    <><T>{"Pick the test that fits what you need and buy it, or take it with Full access. If your employer or a recruiter invited you, open the link in their email instead: job candidates do not need an account."}</T></>,
  ],
  [BookOpenCheck, "Prepare", "Use Practice Modules for every question type, practice tests you can pause, and timed mock tests, depending on your plan."],
  [MonitorCheck, "Take the free sample", "A short sample with the same checks makes sure your camera, microphone and screen sharing work before the real test."],
  [
    ClipboardList,
    "Test day",
    <><T>{"Take a photo of yourself and, where required, of your identity document. Share your whole screen, stay alone in a quiet room and follow the"}</T>{" "}
      <Link href="/legal/test-rules"><T>{"test rules"}</T></Link><T>{". Every question has its own timer."}</T></>,
  ],
  [Award, "Results and certificate", "You get a full score report. After a real test, your certificate is issued once every answer is scored and the checks are clear."],
];

const NEED = [
  "A laptop or desktop computer",
  "A camera and a microphone",
  "An up-to-date browser (the system check tells you if yours works)",
  "A stable internet connection",
  "A quiet room where you can be alone",
  "An identity document, where your test needs one",
];

export default async function HowToTakeATestPage() {
  const tr = await getT();
  return (
    <>
      <PageHero
        crumbs={[{ href: "/tests", label: "Tests" }, { label: "How to take a test" }]}
        eyebrow={tr("Step by step")}
        icon={<Rocket size={16} />}
        title={
          <>{tr("How to take a")}{" "}<span className="ph-accent">{tr("Spica test")}</span>
          </>
        }
        lead={tr("From signing up to sharing your certificate, in six steps.")}
        actions={
          <>
            <a className="btn primary" href={app.signUp}>{tr("Start free")}{" "}<ArrowRight size={17} aria-hidden="true" />
            </a>
            <Link className="btn ghost" href="/tests">{tr("Choose a test")}</Link>
          </>
        }
      />
      <section className="section">
        <div className="wrap">
          <ol className="steps-list">
            {STEPS.map(([I, h, t], i) => (
              <li key={h} data-reveal style={{ ["--i" as string]: i % 3 }}>
                <span className="steps-num">{i + 1}</span>
                <span className="icard-icon">
                  <I size={20} />
                </span>
                <div>
                  <h3>{tx(tr, h)}</h3>
                  <p className="muted">{tx(tr, t)}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="muted" style={{ marginTop: 20 }} data-reveal>
            {tr("How is the level worked out from the answers?")}{" "}
            <Link href="/understanding-your-score#how-levels">{tr("How your level is worked out")}</Link>
          </p>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap split">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">
              <Laptop size={14} />{" "}{tr("What you need")}</p>
            <h2>{tr("Before test day")}</h2>
            <p className="muted">{tr("A system check runs first, so you will know if anything needs fixing.")}</p>
          </div>
          <ul className="ticks" data-reveal>
            {NEED.map((n) => (
              <li key={n}>{tx(tr, n)}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
