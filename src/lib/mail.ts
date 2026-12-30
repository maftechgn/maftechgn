export type ContactInput = { name: string; contact: string; message: string };
export type Sender = { email: string; url: string; whatsapp: string };
export type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

/** Les courriers à envoyer pour un message du formulaire : à l'équipe, et un accusé de réception au visiteur
 *  s'il a laissé un e-mail. L'accusé ne reprend rien de ce qu'il a écrit : le formulaire ne doit pas servir
 *  à faire envoyer un texte choisi à l'adresse d'un tiers. */
export function contactMails(input: ContactInput, site: Sender): { team: Mail; visitor: Mail | null } {
  const name = input.name.replace(/\s+/g, " ").trim().slice(0, 60);
  const contact = input.contact.trim().slice(0, 120);
  const message = input.message.trim().slice(0, 1000);
  const email = EMAIL.test(contact) ? contact : "";

  return {
    team: {
      to: site.email,
      subject: `Nouveau message du site${name ? ` : ${name}` : ""}`,
      text: `Nom : ${name || "non renseigné"}\nRéponse à : ${contact}\n\n${message}\n\nMessages : ${site.url}/admin#/messages`,
      html: teamHtml(site, name, contact, email, message),
      replyTo: email || undefined,
    },
    visitor: email
      ? {
          to: email,
          subject: "MAF TECH a bien reçu votre message",
          text: `Bonjour,\n\nVotre message nous est parvenu. L'équipe de MAF TECH le lit et vous répondra.\n\nUne urgence ? WhatsApp : ${site.whatsapp}\n${site.url}\n\nSi vous n'avez rien envoyé, ignorez ce courrier.\n\nMAF TECH, Conakry`,
          html: visitorHtml(site),
          replyTo: site.email,
        }
      : null,
  };
}

// Mise en page des e-mails : tableaux et styles en ligne, seuls compris par toutes les messageries.

const INK = "#181818";
const GREY = "#6b6b6b";
const LINE = "#e6e6e6";
const FONT = "font-family:'Instrument Sans',-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const whatsapp = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;

function button(label: string, href: string, filled = true): string {
  const color = filled ? `background:${INK};color:#ffffff;` : `background:#ffffff;color:${INK};`;
  return `<a href="${escape(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:14px 22px;border:1px solid ${INK};${color}${FONT}font-size:15px;text-decoration:none;">${label}</a>`;
}

/** Cadre commun : bandeau sombre avec le logo, contenu blanc, pied de page. */
function layout(site: Sender, preview: string, body: string, footer: string): string {
  return `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f2f2f2;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;">
<tr><td style="background:${INK};padding:24px 32px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:12px;"><img src="${escape(site.url)}/email-logo.png" width="32" height="32" alt="" style="display:block;border:0;"></td>
<td style="${FONT}font-size:18px;color:#ffffff;">MAF TECH</td>
</tr></table>
</td></tr>
<tr><td style="padding:36px 32px 28px;${FONT}color:${INK};font-size:16px;line-height:1.55;">
${body}
</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid ${LINE};${FONT}color:${GREY};font-size:13px;line-height:1.6;">
${footer}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

const title = (text: string) => `<h1 style="margin:0 0 16px;${FONT}font-size:26px;font-weight:500;line-height:1.2;letter-spacing:-0.02em;">${text}</h1>`;

const field = (label: string, value: string) =>
  `<p style="margin:0 0 2px;color:${GREY};font-size:13px;">${label}</p><p style="margin:0 0 18px;word-break:break-word;">${value}</p>`;

function teamHtml(site: Sender, name: string, contact: string, email: string, message: string): string {
  const digits = contact.replace(/\D/g, "");
  // Un numéro guinéen s'écrit souvent sans l'indicatif : 9 chiffres commençant par 6.
  const phone = digits.length === 9 && digits.startsWith("6") ? `224${digits}` : digits.replace(/^00/, "");
  const reply = email
    ? button("Répondre par e-mail", `mailto:${email}?subject=${encodeURIComponent("Votre message à MAF TECH")}`)
    : button("Répondre sur WhatsApp", whatsapp(phone)) + button("Appeler", `tel:${contact.replace(/[^\d+]/g, "")}`, false);

  return layout(
    site,
    escape(message.slice(0, 120)),
    `${title("Nouveau message du site")}
${field("Nom", escape(name || "non renseigné"))}
${field(email ? "E-mail" : "Téléphone", escape(contact))}
<p style="margin:0 0 6px;color:${GREY};font-size:13px;">Message</p>
<div style="margin:0 0 28px;padding:18px 20px;background:#f7f7f7;border-left:3px solid ${INK};word-break:break-word;">${escape(message).replace(/\r?\n/g, "<br>")}</div>
<div>${reply}</div>`,
    `Envoyé par le formulaire de contact. <a href="${escape(site.url)}/admin#/messages" style="color:${INK};">Ouvrir les messages dans l'administration</a>`,
  );
}

function visitorHtml(site: Sender): string {
  return layout(
    site,
    "Votre message nous est parvenu, l'équipe vous répondra.",
    `${title("Merci, nous avons bien reçu votre message")}
<p style="margin:0 0 16px;">Bonjour,</p>
<p style="margin:0 0 16px;">L'équipe de MAF TECH le lit et vous répondra. Une question, un projet ou une idée : nous vous écoutons.</p>
<p style="margin:0 0 28px;">Une urgence ? Écrivez-nous directement sur WhatsApp.</p>
<div>${button("Discuter sur WhatsApp", whatsapp(site.whatsapp))}${button("Voir nos solutions", `${site.url}/solutions`, false)}</div>`,
    `MAF TECH, Conakry, Guinée<br>${escape(site.email)} · ${escape(site.whatsapp)}<br><a href="${escape(site.url)}" style="color:${INK};">${escape(site.url.replace("https://", ""))}</a><br><br>Vous recevez ce courrier parce que cette adresse a été saisie dans notre formulaire de contact. Si ce n'était pas vous, ignorez-le.`,
  );
}
