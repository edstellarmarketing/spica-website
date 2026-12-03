import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, Calculator, Gauge, Layers, ListChecks, Medal, Scale, Target, TrendingUp } from "lucide-react";
import { PageHero } from "@/components/page/PageHero";
import { MockFrame } from "@/components/page/Visuals";
import { ReportMock } from "@/components/home/Mocks";
import { LEVELS } from "@/lib/levels";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("Understanding your score"),
  description: "How to read a Spica score report: the Spica score, CEFR levels, a level for each skill, detailed scores, your goal and what to work on next.",
};
}

const PARTS: [React.ElementType, string, string][] = [
  [Gauge, "Spica score and CEFR level", "Your overall result: a Spica score from 10 to 90 and the CEFR level it stands for."],
  [Layers, "A level for each skill", "Speaking, listening, reading and writing each get their own level, for the skills the test measures."],
  [BarChart3, "Detailed scores", "Listening and reading comprehension, fluency, pronunciation, grammar, vocabulary, and spelling and punctuation."],
  [Target, "Your goal", "If you or your organisation set a goal, each skill shows whether it is above, meets or is below that goal."],
  [TrendingUp, "What to work on next", "Practice tips for the question types where you lost the most marks."],
  [ListChecks, "Your answers", "How many answers were right for each type of question."],
  [Medal, "Certificate", "After a real test, a certificate with a code and QR code that anyone can check."],
];

// How the level is worked out (owner request 25 Nov 2026): the level comes
// from which levels of questions are right, not from the percentage.
const HOW: [React.ElementType, string, string][] = [
  [Layers, "A level for each skill", "Every question has a CEFR level, from A1 to C2. For each skill, Spica checks the levels in order, starting at A1. You reach a level when you get enough of its questions right, for example about 7 in 10 at B2. Higher levels ask for more."],
  [Gauge, "A score for each skill", "Each level has its own band on the Spica scale, for example 55 to 69 for B2. The share of that skill's answers you got right places you within the band."],
  [Calculator, "One overall score", "Your overall Spica score is the average of your skill scores. Every skill counts the same."],
  [Scale, "Your overall level", "Your overall level is the band your overall score falls in. Each skill's own level is shown next to it, so a strong or weak skill is never hidden."],
];

export default async function UnderstandingScorePage() {
  const tr = await getT();
  return (
    <>
      <PageHero
        crumbs={[{ href: "/levels", label: "English levels" }, { label: "Understanding your score" }]}
        eyebrow={tr("Score reports")}
        icon={<BarChart3 size={16} />}
        title={
          <>{tr("Understanding your")}{" "}<span className="ph-accent">{tr("Spica score")}</span>
          </>
        }
        lead={tr("Every Spica test ends in a score report. Here is what each part means.")}
        actions={
          <>
            <Link className="btn primary" href="/demo">{tr("See sample reports")}{" "}<ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="btn ghost" href="/levels">{tr("English levels")}</Link>
          </>
        }
        visual={
          <MockFrame>
            <ReportMock />
          </MockFrame>
        }
      />
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("The report, part by part")}</p>
            <h2>{tr("What you will see")}</h2>
          </div>
          <div className="grid g3">
            {PARTS.map(([I, h, t], i) => (
              <div key={h} className="card icard" data-reveal style={{ ["--i" as string]: i % 3 }}>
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
        <div className="wrap split">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("The Spica scale")}</p>
            <h2>{tr("Which score means which level")}</h2>
            <p className="muted">{tr("The same scale is used for every Spica test, so results from different tests can be compared. A score from 10 to 19 is below A1.")}</p>
          </div>
          <div className="table-wrap" data-reveal>
            <table className="t">
              <thead>
                <tr>
                  <th>{tr("Spica score")}</th>
                  <th>{tr("CEFR level")}</th>
                  <th>{tr("In short")}</th>
                </tr>
              </thead>
              <tbody>
                {LEVELS.map((l) => (
                  <tr key={l.code}>
                    <td>
                      <b>{tx(tr, l.range)}</b>
                    </td>
                    <td>
                      <Link href={`/levels/${l.slug}`}>
                        {tx(tr, l.code)} · {tx(tr, l.name)}
                      </Link>
                    </td>
                    <td>{tx(tr, l.summary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section" id="how-levels">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Behind the score")}</p>
            <h2>{tr("How your level is worked out")}</h2>
            <p className="muted">{tr("Your level is not taken from the percentage of answers you got right. It comes from how hard the questions you answered correctly were.")}</p>
          </div>
          <ol className="steps-list">
            {HOW.map(([I, h, t], i) => (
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
        </div>
      </section>
      <section className="section alt">
        <div className="wrap split">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Two examples")}</p>
            <h2>{tr("Same percentage, different level")}</h2>
            <p className="muted">{tr("Two people both answer 77% of the questions right.")}</p>
            <ul className="ticks">
              <li>{tr("The percentage shows how many of all your answers were right.")}</li>
              <li>{tr("The level shows the hardest level you can handle. Many easy questions right cannot, on their own, lift you to a higher level.")}</li>
            </ul>
          </div>
          <div className="table-wrap" data-reveal>
            <table className="t">
              <thead>
                <tr>
                  <th></th>
                  <th>{tr("Person A")}</th>
                  <th>{tr("Person B")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{tr("Answers right")}</td>
                  <td>77%</td>
                  <td>77%</td>
                </tr>
                <tr>
                  <td>{tr("B2 questions")}</td>
                  <td>{tr("About 7 in 10 right in every skill")}</td>
                  <td>{tr("Fewer than 7 in 10 right")}</td>
                </tr>
                <tr>
                  <td>{tr("Each skill's level")}</td>
                  <td>B2</td>
                  <td>B1</td>
                </tr>
                <tr>
                  <td>{tr("Overall Spica score")}</td>
                  <td>66</td>
                  <td>51</td>
                </tr>
                <tr>
                  <td>
                    <b>{tr("Overall level")}</b>
                  </td>
                  <td>
                    <b>B2</b>
                  </td>
                  <td>
                    <b>B1</b>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("How answers are marked")}</p>
            <h2>{tr("What counts as a right answer")}</h2>
          </div>
          <ul className="ticks" style={{ maxWidth: 820 }}>
            <li>{tr("Multiple-choice answers are right or wrong.")}</li>
            <li>{tr("Typed sentences are checked word by word. One small slip, such as a missing “a” or “the” or a small typo, is accepted; a missing or different word is not. Capital letters and full stops are only tips. In dictation, numbers are written in words.")}</li>
            <li>{tr("Spoken answers are judged on what you say and how clearly you are understood, never on your accent.")}</li>
            <li>{tr("Longer writing tasks are judged on covering the task, grammar, vocabulary and organisation; longer speaking tasks on the task, grammar, vocabulary and how smoothly you speak.")}</li>
            <li>{tr("Practice and mock tests are marked the same way as real tests, so you know where you stand. Only a real test gives a certificate.")}</li>
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Good to know")}</p>
            <h2>{tr("A few things about scores")}</h2>
          </div>
          <ul className="ticks" style={{ maxWidth: 820 }}>
            <li>{tr("If some answers are still being scored, the report says so. Check back a little later.")}</li>
            <li>{tr("You see your scores, but not the questions or the correct answers of a real test.")}</li>
            <li>{tr("You can ask once for each result for a person to review it.")}</li>
            <li>{tr("Spica scores are Spica's own measure of English. They are not an official result of any other exam board and are not designed for immigration, visa or university admission decisions that require a specific approved test.")}</li>
          </ul>
        </div>
      </section>
    </>
  );
}
