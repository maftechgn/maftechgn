"use server";

import { headers } from "next/headers";
import { createTransport } from "nodemailer";
import { site } from "@/content/site";
import { tooMany } from "@/lib/limit";
import { contactMails, type ContactInput } from "@/lib/mail";
import { isContact } from "@/lib/message";

const HOUR = 60 * 60_000;

/** Double par e-mail un message que la base vient d'accepter. Sans SMTP_PASSWORD, ne fait rien.
 *  Une action serveur peut être appelée directement : d'où les limites ci-dessous. */
export async function mailContact(input: ContactInput): Promise<void> {
  const pass = process.env.SMTP_PASSWORD?.replace(/\s/g, "");
  if (!pass) return;
  const { name, contact, message } = input ?? {};
  if (typeof name !== "string" || typeof contact !== "string" || typeof message !== "string") return;
  if (!isContact(contact) || !message.trim()) return;

  const from = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(`mail:${from}`, 3, HOUR) || tooMany("mail:all", 30, HOUR)) return;

  const user = process.env.SMTP_USER || site.email;
  const transport = createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
  const mails = contactMails({ name, contact, message }, site.email);
  // Un seul accusé par adresse et par heure.
  const visitor = mails.visitor && !tooMany(`to:${mails.visitor.to.toLowerCase()}`, 1, HOUR) ? mails.visitor : null;

  const results = await Promise.allSettled(
    [mails.team, visitor].filter((m) => m !== null).map((m) => transport.sendMail({ ...m, from: { name: site.name, address: user } })),
  );
  // Pas d'adresse ni de contenu dans les journaux.
  const failed = results.filter((r) => r.status === "rejected").length;
  if (failed) console.error(`Contact : ${failed} e-mail(s) non envoyé(s).`);
}
