import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Les règles d'utilisation du site de MAF TECH et de ses formulaires.",
};

export default function Terms() {
  return (
    <>
      <PageHead label="Informations" title="Conditions d'utilisation" intro="Les règles de ce site, en peu de mots." />
      <div className="wrap section">
        <div className="half section-body">
          <p className="muted">Dernière mise à jour : 29 décembre 2026.</p>

          <h2 className="headline">Le site</h2>
          <p>
            Ce site présente {site.name}, ses projets et ses services, et permet de nous écrire. Sa consultation est
            gratuite. L'utiliser vaut acceptation de ces conditions.
          </p>

          <h2 className="headline">Les projets présentés</h2>
          <p>
            Chaque page indique l'état réel d'un projet (démonstration, adaptation, en service). Les informations du site
            ne sont pas une offre ferme : un travail à réaliser fait l'objet d'un accord écrit distinct, qui en fixe le
            prix et les délais.
          </p>

          <h2 className="headline">Ce que vous envoyez</h2>
          <p>
            N'envoyez rien d'illégal, d'injurieux ou de trompeur, ni les informations personnelles d'autrui sans son
            accord. Les envois automatiques ou en masse sont interdits.
          </p>
          <p>
            Proposer un problème ne crée aucune obligation de le résoudre. Vous nous autorisez à l'étudier et à
            construire une solution, sans publier votre nom ni vos coordonnées sans votre accord.
          </p>

          <h2 className="headline">Propriété</h2>
          <p>
            Les textes, le nom et les visuels du site appartiennent à {site.name} ou à leurs auteurs. Les logiciels
            libres cités gardent leur propre licence.
          </p>

          <h2 className="headline">Responsabilité et droit applicable</h2>
          <p>
            Nous faisons notre possible pour que le site soit exact et disponible, sans pouvoir le garantir. Les liens
            vers d'autres sites relèvent de leurs éditeurs. Le droit guinéen s'applique ; écrivez-nous d'abord, à{" "}
            {site.email}, pour régler un désaccord.
          </p>
          <p>
            <Link href="/confidentialite">Politique de confidentialité</Link>
          </p>
        </div>
      </div>
    </>
  );
}
