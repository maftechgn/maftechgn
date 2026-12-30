import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, PageHead, delay } from "@/components/ui";
import { site } from "@/content/site";
import { configured } from "@/lib/supabase";
import { ContactForm } from "./ContactForm";
import { whatsappUrl } from "@/lib/message";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez MAF TECH à Conakry par e-mail ou WhatsApp pour un site web, une application, un dépannage ou un projet de design.",
};

export default function Contact() {
  const ways = [
    { name: "E-mail", value: site.email, href: `mailto:${site.email}`, action: "Écrire" },
    { name: "WhatsApp", value: site.whatsapp, href: whatsappUrl(site.whatsapp, "Bonjour MAF TECH"), action: "Discuter" },
  ];

  return (
    <>
      <PageHead label="Contact" title="Parlons de votre besoin" intro="Une question, un projet ou simplement une idée ? Racontez-nous, nous vous écoutons." />
      <div className="wrap section">
        <div className={styles.aside} aria-hidden="true">
          <svg className={styles.logo} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
            <path pathLength={1} d="M4 10c16 0 16 14 30 14" />
            <path pathLength={1} d="M4 24h40" />
            <path pathLength={1} d="M4 38c16 0 16-14 30-14" />
          </svg>
        </div>
        <ul className="rows half">
          {ways.map((w, i) => (
            <li key={w.name} data-reveal="up" style={delay(i * 100)}>
              <a href={w.href} className="row">
                <h2 className="headline">{w.name}</h2>
                <p className="muted">{w.value}</p>
                <span className="row-more">
                  {w.action} <Arrow />
                </span>
              </a>
            </li>
          ))}
        </ul>
        {configured && (
          <section className={`half ${styles.formBlock}`} aria-labelledby="form-title">
            <h2 id="form-title" className="headline">
              Écrivez-nous
            </h2>
            <p className="muted">Laissez votre message ici, l'équipe vous répondra.</p>
            <ContactForm />
          </section>
        )}
        <div className="half" style={{ marginTop: 48 }}>
          <Link href="/proposer" className="action">
            Proposer un problème
          </Link>
        </div>
      </div>
    </>
  );
}
