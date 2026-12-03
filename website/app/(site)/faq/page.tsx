import { T } from "@/lib/i18n/T";
import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { PageHero } from "@/components/page/PageHero";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("FAQ"),
  description: "Answers to common questions about Spica's English tests, test day, scores and certificates, prices, organisations and privacy.",
};
}

// Answers repeat what the rest of the site says; keep them in step.
const GROUPS: { title: string; items: [string, React.ReactNode][] }[] = [
  {
    title: "The tests",
    items: [
      ["Which test should I take?", <><T>{"It depends on what you need to know. See"}</T>{" "}<Link href="/tests"><T>{"Which test do I need?"}</T></Link>{" "}<T>{"on the Tests page."}</T></>],
      ["How long does a test take?", "From 20 to 35 minutes (Speaking & Listening) to 45 to 70 minutes (Professional English). Each test page shows its usual time and the longest it can take."],
      ["Is there a free test?", "Yes. The placement test is free and gives a level for each skill. Before every real test you can also take a free sample with the same checks."],
      ["Will an accent lower the score?", "Speaking is scored on how clearly you are understood, not on your accent. British, American and Indian spellings are all accepted."],
      ["How are answers scored?", <><T>{"AI scores spoken and written answers against clear rules for each task; multiple-choice answers are marked by fixed rules. People review every proctoring flag. See"}</T>{" "}<Link href="/how-ai-is-used"><T>{"How AI is used"}</T></Link>.</>],
    ],
  },
  {
    title: "Test day",
    items: [
      ["What do I need?", <><T>{"A laptop or desktop computer with a camera, a microphone and an up-to-date browser, a stable connection and a quiet room. See"}</T>{" "}<Link href="/how-to-take-a-test"><T>{"How to take a test"}</T></Link>.</>],
      ["What if something goes wrong during the test?", "If a fault on our side stops you from finishing, you can ask for a new attempt or a refund."],
      ["Do job candidates need an account?", "No. Candidates open the link in their invitation, take one proctored test, and the recruiter receives the report."],
    ],
  },
  {
    title: "Scores and certificates",
    items: [
      ["Is a Spica certificate official or accredited?", "It is Spica's own certificate. It shows a CEFR level and anyone can check it online. It is not a government or visa certificate."],
      ["How long is a certificate valid?", "12 months. It can be extended for another 12 months or made valid for life."],
      ["How does someone check my certificate?", <><T>{"They enter its code on the"}</T>{" "}<Link href="/certificate-check"><T>{"certificate check page"}</T></Link>{" "}<T>{"or scan its QR code."}</T></>],
      ["Why is my level lower or higher than my percentage suggests?", <><T>{"Your level comes from how hard the questions you answered correctly were, not from the share of answers right. The Spica score next to it shows where you are within the level. See"}</T>{" "}<Link href="/understanding-your-score#how-levels"><T>{"How your level is worked out"}</T></Link>.</>],
      ["Can I ask for my score to be reviewed?", "Yes, once for each result. A person reviews it and may confirm it, change it or offer a new attempt."],
      ["When can I retake a test?", "After a final assessment below your goal, after 30 days. After a Level Test that was not passed, the next one at that level opens after 7 days."],
    ],
  },
  {
    title: "Prices and payment",
    items: [
      ["Which currency are prices in?", "US dollars, for everyone, India included. In India, 18% GST is added."],
      ["Can I cancel a monthly subscription?", "Yes, at any time in Plans. You keep Full access to the end of the month you paid for and are not charged again."],
      ["Can I get a refund?", <><T>{"A purchase you have not started using can be refunded within 14 days. See"}</T>{" "}<Link href="/legal/refunds"><T>{"Refunds and cancellation"}</T></Link>.</>],
    ],
  },
  {
    title: "Organisations",
    items: [
      ["Can we try Spica first?", <><T>{"Yes. Ask about a pilot on the"}</T>{" "}<Link href="/demo"><T>{"Demo page"}</T></Link>.</>],
      ["Can we use our own sign-in and branding?", "Yes. Organisations can add their logo and colour, and on Enterprise use company sign-in (SAML or OpenID Connect) and automatic accounts (SCIM)."],
      ["Do unused credits come back?", "Yes. Credits for invitations that expire unused, and for tests stopped before the first question, go back to your balance."],
    ],
  },
  {
    title: "Privacy",
    items: [
      ["How is our data protected?", <><T>{"Data is encrypted, recordings and photos are deleted on a fixed schedule, and data is never sold or used to train AI models. See"}</T>{" "}<Link href="/security"><T>{"Security and trust"}</T></Link>.</>],
      ["Can I delete my data?", <><T>{"Yes. You can download or delete your data at any time. See the"}</T>{" "}<Link href="/legal"><T>{"privacy notices"}</T></Link>.</>],
    ],
  },
];

export default async function FaqPage() {
  const tr = await getT();
  return (
    <>
      <PageHero
        crumbs={[{ href: "/help", label: "Resources" }, { label: "FAQ" }]}
        eyebrow="FAQ"
        icon={<HelpCircle size={16} />}
        title={
          <>{tr("Frequently asked")}{" "}<span className="ph-accent">{tr("questions")}</span>
          </>
        }
        lead={tr("Quick answers about the tests, test day, scores and certificates, prices, organisations and privacy.")}
        actions={
          <div className="faq-jump">
            {GROUPS.map((g) => (
              <a key={g.title} href={`#${g.title.toLowerCase().replace(/\s+/g, "-")}`}>
                {tx(tr, g.title)}
              </a>
            ))}
          </div>
        }
      />
      {GROUPS.map((g, i) => (
        <section key={g.title} id={g.title.toLowerCase().replace(/\s+/g, "-")} className={`section faq-section${i % 2 ? " alt" : ""}`}>
          <div className="wrap split">
            <div className="sec-head" data-reveal>
              <h2>{tx(tr, g.title)}</h2>
            </div>
            <div className="faq">
              {g.items.map(([q, a]) => (
                <details key={q}>
                  <summary>{tx(tr, q)}</summary>
                  <p>{tx(tr, a)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
