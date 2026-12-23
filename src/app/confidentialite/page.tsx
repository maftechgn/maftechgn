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
          <p>Ce site n'a ni compte pour les visiteurs, ni cookie de suivi, ni mesure d'audience.</p>
          <p>
            Avec « Envoyer à l'équipe », le formulaire enregistre ce que vous écrivez (le problème, le secteur, le lieu
            et, si vous le donnez, votre prénom) dans notre base, hébergée par Supabase à Paris. Seule l'équipe le lit.
            N'y mettez pas d'information sensible.
          </p>
          <p>
            Le formulaire de la page Contact enregistre votre message, le téléphone ou l'e-mail que vous laissez et, si
            vous le donnez, votre nom, dans la même base. Il sert seulement à vous répondre.
          </p>
          <p>
            Avec WhatsApp ou l'e-mail, le site n'enregistre rien : il prépare un message que vous décidez d'envoyer, et
            les règles de ces services s'appliquent.
          </p>
          <p>La page d'administration est réservée à l'équipe, qui s'y connecte avec un mot de passe ou un compte Google.</p>
          <p>Pour faire supprimer un message que vous nous avez envoyé, écrivez à {site.email}.</p>
        </div>
      </div>
    </>
  );
}
