import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { SOLUTIONS } from "@/lib/solutions";
import { PageHero } from "@/components/page/PageHero";
import { AudienceTiles } from "@/components/page/Visuals";
import { SOLUTION_LOOK } from "@/components/page/looks";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("Solutions"),
  description: "Spica for companies, recruiters, universities, training providers and individuals: English tests, practice and certificates.",
};
}

export default async function SolutionsPage() {
  const tr = await getT();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Solutions" }]}
        eyebrow="Solutions"
        icon={<Users size={16} />}
        tone="plum"
        title={
          <>{tr("English testing and training")}{" "}<span className="ph-accent">{tr("for every need")}</span>
          </>
        }
        lead={tr("The same tests and the same scale, set up the way each kind of organisation works.")}
        visual={<AudienceTiles items={SOLUTIONS.map((s) => ({ label: s.name, icon: SOLUTION_LOOK[s.slug].icon, tone: SOLUTION_LOOK[s.slug].tone }))} />}
      />
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <p className="eyebrow">{tr("Choose your path")}</p>
            <h2>{tr("Find the setup that fits you")}</h2>
          </div>
          <div className="test-grid">
            {SOLUTIONS.map((s, i) => {
              const look = SOLUTION_LOOK[s.slug];
              const Icon = look.icon;
              return (
                <Link key={s.slug} className={`tcard tone-${look.tone}`} href={`/solutions/${s.slug}`} data-reveal style={{ ["--i" as string]: i % 3 }}>
                  <div className="tcard-top">
                    <span className="tcard-icon">
                      <Icon size={22} />
                    </span>
                  </div>
                  <h3>{tx(tr, s.name)}</h3>
                  <p style={{ color: "var(--ink)", flex: "none" }}>{tx(tr, s.headline)}</p>
                  <p className="muted">{tx(tr, s.problem)}</p>
                  <span className="tcard-more">{tr("See how it works")}{" "}<ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
