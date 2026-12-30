import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Les données que le site de MAF TECH enregistre, pourquoi, pendant combien de temps et vos droits.",
};

const updated = "29 décembre 2026";

export default function Privacy() {
  return (
    <>
      <PageHead label="Informations" title="Confidentialité" intro="Ce que ce site fait de vos informations." />
      <div className="wrap section">
        <div className="half section-body">
          <p className="muted">Dernière mise à jour : {updated}.</p>

          <h2 className="headline">Qui est responsable</h2>
          <p>
            L'équipe {site.name}, à {site.city}. Pour toute question ou demande : {site.email}.
          </p>

          <h2 className="headline">Ce que le site enregistre</h2>
          <p>
            « Envoyer à l'équipe », sur la page Proposer : le problème, le secteur, le lieu et, si vous le donnez, votre
            prénom. Le formulaire de la page Contact : votre message, le téléphone ou l'e-mail que vous laissez et, si
            vous le donnez, votre nom. Le message de la page Contact est aussi envoyé par e-mail (Gmail, de Google) à
            l'équipe, et un accusé de réception part à l'adresse que vous laissez. N'y mettez pas d'information sensible (santé, papiers d'identité, argent).
          </p>
          <p>
            Ces informations servent seulement à étudier le problème et à vous répondre, parce que vous nous les envoyez
            pour cela. Elles ne sont ni vendues ni utilisées pour de la publicité. Seule l'équipe les lit.
          </p>
          <p>
            Contre les envois automatiques, une empreinte de votre adresse IP, qui ne permet pas de la relire
            directement, est gardée au plus 24 heures.
          </p>
          <p>
            Avec WhatsApp ou l'e-mail, le site n'enregistre rien : il prépare un message que vous décidez d'envoyer, et
            les règles de ces services s'appliquent.
          </p>

          <h2 className="headline">Qui héberge</h2>
          <p>
            La base de données est chez Supabase, à Paris. Le site est servi par Vercel, qui traite les données
            techniques d'une visite (dont l'adresse IP) pour l'afficher et le protéger. Ces prestataires peuvent traiter
            des données hors de Guinée. La connexion Google ne concerne que l'équipe.
          </p>

          <h2 className="headline">Combien de temps</h2>
          <p>
            Vos messages sont gardés tant qu'ils sont utiles pour y répondre ou pour suivre le problème, et jusqu'à votre
            demande de suppression. Des copies de sauvegarde chiffrées peuvent les conserver 90 jours de plus.
          </p>

          <h2 className="headline" id="cookies">Cookies et mesure d'audience</h2>
          <p>
            Ce site ne dépose aucun cookie et ne vous suit pas d'un site à l'autre : il n'y a donc pas de bandeau de
            consentement. Il compte les visites avec Vercel Web Analytics, sans cookie, sous forme de totaux (pages vues,
            provenance, pays, type d'appareil).
          </p>
          <p>
            Votre navigateur retient seulement que l'animation d'accueil a déjà été jouée, le temps de la visite. La page
            d'administration, réservée à l'équipe, garde la connexion et les préférences d'affichage.
          </p>

          <h2 className="headline">Vos droits</h2>
          <p>
            Vous pouvez demander à voir, corriger ou supprimer ce que vous nous avez envoyé, ou vous opposer à son
            utilisation, en écrivant à {site.email}. Ces droits sont prévus en Guinée par la loi L/2016/037/AN relative à
            la cybersécurité et à la protection des données personnelles.
          </p>
          <p>
            <Link href="/conditions">Conditions d'utilisation</Link> · <Link href="/mentions-legales">Mentions légales</Link>
          </p>
        </div>
      </div>
    </>
  );
}
