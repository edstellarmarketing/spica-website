import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import type { Metadata } from "next";
import Link from "next/link";
import { Map } from "lucide-react";
import { PageHero } from "@/components/page/PageHero";
import { PAGE_GROUPS } from "@/lib/pages";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Sitemap"), description: "Every page on the Spica website." };
}

export default async function SiteMapPage() {
  const tr = await getT();
  return (
    <>
      <PageHero crumbs={[{ label: "Sitemap" }]} eyebrow="Sitemap" icon={<Map size={16} />} title={tr("Every page, in one place")} lead={tr("Find any page on the Spica website.")} />
      <section className="section">
        <div className="wrap sitemap-grid">
          {PAGE_GROUPS.map((g) => (
            <div key={g.title}>
              <h2 className="footer-title">{tx(tr, g.title)}</h2>
              <ul>
                {g.pages.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href}>{tx(tr, p.label)}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
