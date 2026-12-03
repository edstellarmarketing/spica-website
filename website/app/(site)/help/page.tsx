import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import { Award, Building2, LifeBuoy, MonitorCheck, Rocket } from "lucide-react";
import { APP_URL, company } from "@/lib/site";
import { PageHero } from "@/components/page/PageHero";

const TOPIC_ICON: Record<string, React.ElementType> = {
  "Getting started": Rocket,
  "Taking a real test": MonitorCheck,
  "Results and certificates": Award,
  "For organisations": Building2,
};

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Help centre"), description: "Help with Spica: getting started, taking a real test, results and certificates, and guides for organisations." };
}

const TOPICS: [string, string[]][] = [
  ["Getting started", ["Create an account and take the free placement test", "Choose a plan", "Practice Modules, practice tests and mock tests"]],
  ["Taking a real test", ["What you need: computer, browser, camera, microphone, internet", "The system check, ID and photo, screen sharing", "The rules during the test, and what happens if the connection drops"]],
  ["Results and certificates", ["When results come", "Download, share and add your certificate to LinkedIn", "Ask for a person to review your score"]],
  ["For organisations", ["Set up your organisation and add people", "Licences, credits, batches and programs", "Company sign-in, automatic accounts, API keys"]],
];

export default async function HelpPage() {
  const tr = await getT();
  return (
    <>
    <PageHero
      crumbs={[{ label: "Help centre" }]}
      eyebrow={tr("Help centre")}
      icon={<LifeBuoy size={16} />}
      tone="moss"
      title={
        <>{tr("How can we")}{" "}<span className="ph-accent">{tr("help?")}</span>
        </>
      }
      lead={tr("Short guides for learners, test takers and organisations. If you are signed in, the Help page in Spica answers questions about your own account.")}
      actions={
        <>
          <a className="btn primary" href={`${APP_URL}/help`}>{tr("Open Help in Spica")}</a>
          <a className="btn ghost" href="/contact?topic=support">{tr("Contact support")}</a>
        </>
      }
    />
    <section className="section">
      <div className="wrap">
        <div className="grid g2">
          {TOPICS.map(([t, items], k) => {
            const I = TOPIC_ICON[t] ?? Rocket;
            return (
            <div className="card icard" key={t} data-reveal style={{ ["--i" as string]: k % 2 }}>
              <span className="icard-icon">
                <I size={20} />
              </span>
              <h3>{tx(tr, t)}</h3>
              <ul className="ticks">
                {items.map((i) => (
                  <li key={i}>{tx(tr, i)}</li>
                ))}
              </ul>
            </div>
            );
          })}
        </div>
        <p className="muted" style={{ marginTop: 16, fontSize: "0.9rem" }}>{tr("The full help centre with step-by-step articles is coming soon. Support:")}{" "}{tx(tr, company.supportEmail)}.
        </p>
      </div>
    </section>
    </>
  );
}
