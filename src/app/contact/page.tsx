import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, PageHead, delay } from "@/components/ui";
import { site } from "@/content/site";
import { configured } from "@/lib/supabase";
import { ContactForm } from "./ContactForm";
import { whatsappUrl } from "@/lib/message";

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
      <PageHead label="Contact" title="Parlons de votre besoin" intro={`Nous sommes à ${site.city}.`} />
      <div className="wrap section">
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
          <div style={{ marginTop: 64 }}>
            <ContactForm />
          </div>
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
