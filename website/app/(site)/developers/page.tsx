import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { Code2, KeyRound, Users, Webhook } from "lucide-react";
import { APP_URL } from "@/lib/site";
import { PageHero } from "@/components/page/PageHero";
import { ConnectMock } from "@/components/page/Visuals";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Developers"), description: "The Spica API, webhooks, company sign-in (SAML, OpenID Connect) and SCIM for connecting HR, learning and hiring systems." };
}

export default async function DevelopersPage() {
  const tr = await getT();
  return (
    <>
    <PageHero
      crumbs={[{ label: "Developers" }]}
      eyebrow="Developers"
      icon={<Code2 size={16} />}
      tone="sky"
      title={
        <>{tr("Connect Spica to")}{" "}<span className="ph-accent">{tr("your systems")}</span>
        </>
      }
      lead={tr("On the Enterprise plan, connect Spica to your HR, learning and hiring systems with a REST API, signed webhooks, company sign-in and automatic accounts.")}
      actions={
        <a className="btn primary" href={`${APP_URL}/api/v1/openapi.json`}>{tr("API reference (OpenAPI)")}</a>
      }
      visual={<ConnectMock items={["REST API", "Webhooks", "SAML 2.0", "OpenID Connect", "SCIM 2.0", "Microsoft Entra ID", "Google Workspace", "Okta"]} />}
    />
    <section className="section">
      <div className="wrap">
        <div className="grid g2">
          <div className="card icard" data-reveal style={{ ["--i" as string]: 0 }}>
            <span className="icard-icon">
              <Code2 size={20} />
            </span>
            <h3>{tr("REST API")}</h3>
            <ul className="ticks">
              <li>{tr("Add, list and deactivate learners")}</li>
              <li>{tr("Read batches, certificates and analytics")}</li>
              <li>{tr("Recruitment: list jobs, invite candidates, read results")}</li>
              <li>{tr("API keys with read or read-and-write access, 120 requests a minute")}</li>
            </ul>
            <a className="btn ghost" href={`${APP_URL}/api/v1/openapi.json`}>{tr("API reference (OpenAPI)")}</a>
          </div>
          <div className="card icard" data-reveal style={{ ["--i" as string]: 1 }}>
            <span className="icard-icon">
              <Webhook size={20} />
            </span>
            <h3>{tr("Webhooks")}</h3>
            <ul className="ticks">
              <li>{tr("Learner created, deactivated or moved; licences assigned")}</li>
              <li>{tr("Certificate issued; batch completed")}</li>
              <li>{tr("Candidate invited, finished, decided or expired")}</li>
              <li>{tr("Signed with a secret, retried six times")}</li>
            </ul>
          </div>
          <div className="card icard" data-reveal style={{ ["--i" as string]: 0 }}>
            <span className="icard-icon">
              <KeyRound size={20} />
            </span>
            <h3>{tr("Company sign-in")}</h3>
            <p className="muted">{tr("SAML 2.0 and OpenID Connect with verified email domains, with set-up guides for Microsoft Entra ID, Google Workspace and Okta.")}</p>
          </div>
          <div className="card icard" data-reveal style={{ ["--i" as string]: 1 }}>
            <span className="icard-icon">
              <Users size={20} />
            </span>
            <h3>{tr("Automatic accounts (SCIM 2.0)")}</h3>
            <p className="muted">{tr("Your identity provider adds, renames and deactivates learners in Spica. Deactivated people lose access at once; their history is kept.")}</p>
          </div>
        </div>
        <p className="muted" style={{ marginTop: 20, fontSize: "0.92rem" }}>{tr("Breaking changes come with at least 90 days' notice, and older API versions stay available for 12 months. Full documentation and integration guides are available to customers.")}{" "}<Link href="/contact?topic=sales">{tr("Ask about Enterprise")}</Link>.
        </p>
      </div>
    </section>
    </>
  );
}
