import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Confidentialité",
  description: "Le site de MAF TECH n'a ni compte ni cookie de suivi. Ce qu'il advient de vos messages.",
};

export default function Privacy() {
  return (
    <>
      <PageHead label="Informations" title="Confidentialité" intro="Ce que ce site fait de vos informations." />
      <div className="wrap section">
        <div className="half section-body">
          <p>Ce site n'a ni compte, ni cookie de suivi, ni mesure d'audience.</p>
          <p>
            Le formulaire ne garde rien. Il prépare un message dans WhatsApp ou dans votre messagerie, et c'est vous qui
            décidez de l'envoyer. Les règles de ces services s'appliquent alors.
          </p>
          <p>La page d'administration, une démonstration, enregistre ses données dans votre navigateur uniquement.</p>
          <p>Pour faire supprimer un message que vous nous avez envoyé, écrivez à {site.email}.</p>
        </div>
      </div>
    </>
  );
}
