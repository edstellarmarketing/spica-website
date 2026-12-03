import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import { Briefcase, Building, LifeBuoy, Mail, ShieldAlert, ShieldCheck, UserRound } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/page/PageHero";
import { company } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("Contact"),
  description: "Contact Spica: book a demo, ask about pricing, get help with your account or a test, or a privacy question.",
};
}

export default async function ContactPage() {
  const tr = await getT();
  const rows: [React.ElementType, string, string][] = [
    [Briefcase, "Sales and demos", company.salesEmail],
    [LifeBuoy, "Support", company.supportEmail],
    [ShieldCheck, "Privacy and data protection", company.privacyEmail],
    [UserRound, "Grievance Officer (India)", "[name and email]"],
    [ShieldAlert, "Security", company.securityEmail],
    [Building, "Company", `${company.legalName}, ${company.address} · ${company.phone}`],
  ];
  return (
    <>
      <PageHero
        crumbs={[{ label: "Contact" }]}
        eyebrow="Contact"
        icon={<Mail size={16} />}
        tone="sky"
        top
        title={
          <>{tr("Talk to")}{" "}<span className="ph-accent">{tr("us")}</span>
          </>
        }
        lead={tr("Book a demo, ask about pricing for your organisation, or get help with your account or a test.")}
        actions={
          <ul className="vlist ph-points">
            <li>
              <Briefcase size={16} />{" "}{tr("Demos and pricing for companies, recruiters, universities and training providers")}</li>
            <li>
              <LifeBuoy size={16} />{" "}{tr("Help with your account, a test or a certificate")}</li>
            <li>
              <ShieldCheck size={16} />{" "}{tr("Privacy and data protection questions")}</li>
          </ul>
        }
        visual={
          <div className="vcard">
            <ContactForm />
          </div>
        }
      />
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Write to the right team")}</p>
            <h2>{tr("Who to contact")}</h2>
          </div>
          <div className="grid g3">
            {rows.map(([I, k, v], i) => (
              <div key={k} className="card icard" data-reveal style={{ ["--i" as string]: i % 3 }}>
                <span className="icard-icon">
                  <I size={20} />
                </span>
                <h3>{tx(tr, k)}</h3>
                <p className="muted">{tx(tr, v)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
