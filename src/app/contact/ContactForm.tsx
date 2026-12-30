"use client";

import { useState, type FormEvent } from "react";
import { isContact } from "@/lib/message";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";
import styles from "../proposer/form.module.css";
import { mailContact } from "./actions";

const required = {
  contact: "Laissez un téléphone ou un e-mail pour la réponse.",
  message: "Écrivez votre message.",
} as const;

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<"" | "sending" | "done" | "failed">("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const missing: Record<string, string> = Object.fromEntries(Object.entries(required).filter(([k]) => !get(k)));
    if (get("contact") && !isContact(get("contact"))) missing.contact = "Écrivez un e-mail complet ou un numéro de téléphone.";
    setErrors(missing);
    const first = Object.keys(missing)[0];
    if (first) return (form.elements.namedItem(first) as HTMLElement).focus();

    setSent("sending");
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_message`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ p_name: get("name"), p_contact: get("contact"), p_message: get("message"), p_trap: get("website") }),
      });
      if (!res.ok) throw new Error();
      // Le message est déjà enregistré : un e-mail manqué ne doit pas faire croire à un échec.
      if (!get("website")) void mailContact({ name: get("name"), contact: get("contact"), message: get("message") }).catch(() => {});
      form.reset();
      setSent("done");
    } catch {
      setSent("failed");
    }
  };

  const field = (name: keyof typeof required) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onInput: () => setErrors(({ [name]: _, ...rest }) => rest),
  });

  const error = (name: string) =>
    errors[name] && (
      <p id={`${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    );

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.pair}>
        <div>
          <label htmlFor="name">Votre nom (facultatif)</label>
          <input id="name" name="name" maxLength={60} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="contact">Téléphone ou e-mail</label>
          <input {...field("contact")} maxLength={120} />
          {error("contact")}
        </div>
      </div>
      <div>
        <label htmlFor="message">Votre message</label>
        <textarea {...field("message")} rows={5} maxLength={1000} />
        {error("message")}
      </div>

      {/* Champ invisible : seuls les robots le remplissent. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />

      <div className={styles.buttons}>
        <button type="submit" className={styles.primary} disabled={sent === "sending"}>
          {sent === "sending" ? "Envoi…" : "Envoyer"}
        </button>
      </div>
      <p className="muted">Votre message est enregistré pour que l'équipe vous réponde. Si vous laissez un e-mail, vous recevez un accusé de réception.</p>

      <div role="status">
        {sent === "done" && <p className={styles.ready}>Merci, votre message nous est parvenu.</p>}
        {sent === "failed" && <p className={styles.ready}>L'envoi n'a pas abouti. Écrivez-nous sur WhatsApp ou par e-mail.</p>}
      </div>
    </form>
  );
}
