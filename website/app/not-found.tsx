import { getT } from "@/lib/i18n/server";
import { tx } from "@/lib/i18n/languages";
import Link from "next/link";
import { Header } from "@/components/Header";

export default async function NotFound() {
  const tr = await getT();
  return (
    <div className="site">
      <Header />
      <section className="section">
        <div className="wrap" style={{ maxWidth: 720, textAlign: "center" }}>
          <p className="eyebrow">{tr("Page not found")}</p>
          <h1>{tr("We couldn't find that page")}</h1>
          <p className="lead" style={{ margin: "16px auto 0" }}>{tr("The link may be old or mistyped. These pages are a good place to start.")}</p>
          <div className="actions" style={{ justifyContent: "center" }}>
            <Link className="btn primary" href="/">{tr("Go to the home page")}</Link>
            <Link className="btn ghost" href="/tests">{tr("See the tests")}</Link>
            <Link className="btn ghost" href="/certificate-check">{tr("Check a certificate")}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
