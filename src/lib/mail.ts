export type ContactInput = { name: string; contact: string; message: string };
export type Mail = { to: string; subject: string; text: string; replyTo?: string };

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

/** Les courriers à envoyer pour un message du formulaire : à l'équipe, et un accusé de réception au visiteur
 *  s'il a laissé un e-mail. L'accusé ne reprend rien de ce qu'il a écrit : le formulaire ne doit pas servir
 *  à faire envoyer un texte choisi à l'adresse d'un tiers. */
export function contactMails(input: ContactInput, team: string): { team: Mail; visitor: Mail | null } {
  const name = input.name.replace(/\s+/g, " ").trim().slice(0, 60);
  const contact = input.contact.trim().slice(0, 120);
  const message = input.message.trim().slice(0, 1000);
  const email = EMAIL.test(contact) ? contact : "";

  return {
    team: {
      to: team,
      subject: `Nouveau message du site${name ? ` : ${name}` : ""}`,
      text: `Nom : ${name || "non renseigné"}\nRéponse à : ${contact}\n\n${message}`,
      replyTo: email || undefined,
    },
    visitor: email
      ? {
          to: email,
          subject: "MAF TECH a bien reçu votre message",
          text: "Bonjour,\n\nVotre message nous est parvenu. L'équipe de MAF TECH vous répondra.\n\nSi vous n'avez rien envoyé, ignorez ce courrier.\n\nMAF TECH, Conakry",
          replyTo: team,
        }
      : null,
  };
}
