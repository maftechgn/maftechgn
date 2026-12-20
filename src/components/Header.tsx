"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/content/site";
import { Arrow, Mark, delay } from "./ui";
import styles from "./Header.module.css";

export function Header() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      setHidden(y > 160 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => dialog.current?.close(), [path]);

  const close = () => dialog.current?.close();

  return (
    <header className={styles.header} data-hidden={hidden} data-scrolled={scrolled} data-inner={path !== "/"}>
      <div className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.brand}>
          <Mark />
          <span>{site.name}</span>
        </Link>
        <button type="button" className={styles.toggle} onClick={() => dialog.current?.showModal()}>
          Menu
        </button>
        <Link href="/contact" className={styles.contact}>
          Contact
        </Link>
      </div>

      <dialog
        ref={dialog}
        className={styles.panel}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className={styles.inner}>
          <button type="button" className={styles.close} onClick={close}>
            Fermer
          </button>
          <nav aria-label="Principal">
            <ul className={styles.links}>
              {[{ href: "/", label: "Accueil" }, ...nav, { href: "/contact", label: "Contact" }].map((l, i) => (
                <li key={l.href} style={delay(120 + i * 50)}>
                  <Link href={l.href} onClick={close} aria-current={path === l.href ? "page" : undefined}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <a className={styles.mail} href={`mailto:${site.email}`}>
            <span>
              {site.email}
              <small>Pour toute question</small>
            </span>
            <Arrow />
          </a>
        </div>
      </dialog>
    </header>
  );
}
