"use client";

import { useT } from "@/lib/i18n/client";
import { tx } from "@/lib/i18n/languages";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { app, company, footer } from "@/lib/site";
import { Logo } from "./Header";

export function Footer() {
  const tr = useT();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p className="muted">{tr("English tests, practice and certificates anyone can check, for organisations and individuals.")}</p>
            <p className="footer-help">
              <Mail size={15} aria-hidden="true" />{" "}{tr("Need help? Email us at")}{" "}<b>{tx(tr, company.supportEmail)}</b>
            </p>
            <a className="btn primary small" href={app.signUp}>{tr("Start free")}{" "}<ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
          {footer.map((col) => (
            <div key={col.title}>
              <h2 className="footer-title">{tx(tr, col.title)}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href + l.label}>{l.href.startsWith("http") ? <a href={l.href}>{tx(tr, l.label)}</a> : <Link href={l.href}>{tx(tr, l.label)}</Link>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-base">
          <span>
            © {new Date().getFullYear()} {tx(tr, company.legalName)}. {tx(tr, company.address)}{tr(". Spica is a product of Edstellar. Spica is not affiliated with any other test provider.")}</span>
          <span className="footer-base-links">
            <Link href="/legal/terms">{tr("Terms")}</Link>
            <Link href="/legal/privacy">{tr("Privacy")}</Link>
            <Link href="/legal/cookies">{tr("Cookies")}</Link>
            <Link href="/legal/accessibility">{tr("Accessibility")}</Link>
            <Link href="/site-map">{tr("Sitemap")}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
