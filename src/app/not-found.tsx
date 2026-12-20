import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <>
      <PageHead label="Erreur 404" title="Cette page n'existe pas" intro="L'adresse a peut-être changé." />
      <div className="wrap section">
        <Link href="/" className="action">
          Retour à l'accueil
        </Link>
      </div>
    </>
  );
}
