import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { nav } from "@/content/site";

export const metadata: Metadata = {
  title: "Page introuvable",
  description: "Cette adresse ne mène à aucune page du site de MAF TECH.",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <PageHead label="Erreur 404" title="Cette page n'existe pas" intro="L'adresse a peut-être changé. Voici où aller." />
      <nav className="wrap section" aria-label="Pages du site">
        <div className="actions">
          <Link href="/" className="action">
            Retour à l'accueil
          </Link>
          {[...nav, { href: "/contact", label: "Contact" }]
            .filter((l, i, all) => l.href !== "/" && all.findIndex((x) => x.href === l.href) === i)
            .map((l) => (
              <Link key={l.href} href={l.href} className="action">
                {l.label}
              </Link>
            ))}
        </div>
      </nav>
    </>
  );
}
