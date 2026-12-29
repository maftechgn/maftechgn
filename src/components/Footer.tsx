import Link from "next/link";
import { nav, site } from "@/content/site";
import { getContent } from "@/lib/content";
import { whatsappUrl } from "@/lib/message";
import { Mark } from "./ui";
import styles from "./Footer.module.css";

export async function Footer() {
  const { products } = await getContent();
  return (
    <footer className={`wrap ${styles.footer}`}>
      <div className={styles.top}>
        <ul className={styles.big}>
          {nav.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <ul>
          {products.map((p) => (
            <li key={p.slug}>
              <Link href={`/solutions/${p.slug}`}>{p.name}</Link>
            </li>
          ))}
        </ul>
        <ul>
          <li>
            <Link href="/contact">Contact</Link>
          </li>
          <li>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </li>
          <li>
            <a href={whatsappUrl(site.whatsapp, "Bonjour MAF TECH")} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </li>
        </ul>
      </div>

      <p className={styles.about}>{site.tagline}</p>
      <ul className={styles.legal}>
        <li>© {new Date().getFullYear()} {site.name}</li>
        <li>{site.city}</li>
        <li>
          <Link href="/mentions-legales">Mentions légales</Link>
        </li>
        <li>
          <Link href="/confidentialite">Confidentialité</Link>
        </li>
        <li>
          <Link href="/conditions">Conditions</Link>
        </li>
        <li>
          <Link href="/confidentialite#cookies">Cookies</Link>
        </li>
        <li>
          <Link href="/admin">Administration</Link>
        </li>
      </ul>

      <p className={styles.giant} data-reveal="up" aria-hidden="true">
        <span>MAF</span>
        <Mark size={64} />
        <span>TECH</span>
      </p>
    </footer>
  );
}
