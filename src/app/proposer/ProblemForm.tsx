"use client";

import { useState, type FormEvent } from "react";
import { sectors, site } from "@/content/site";
import { buildProblemMessage, mailtoUrl, whatsappUrl } from "@/lib/message";
import { SUPABASE_KEY, SUPABASE_URL, configured } from "@/lib/supabase";
import styles from "./form.module.css";

const required = {
  title: "Décrivez le problème en quelques mots.",
  details: "Racontez ce qui se passe, même en deux phrases.",
} as const;

export function ProblemForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState<{ channel: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState<"" | "sending" | "done" | "failed">("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const channel = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ?? (configured ? "site" : "whatsapp");
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "");

    const missing = Object.fromEntries(Object.entries(required).filter(([k]) => !get(k).trim()));
    setErrors(missing);
    const first = Object.keys(missing)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement).focus();
      return;
    }

    if (channel === "site") {
      setReady(null);
      setSent("sending");
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_problem`, {
          method: "POST",
          headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({
            p_title: get("title"),
            p_sector: get("sector"),
            p_place: get("place"),
            p_details: get("details"),
            p_name: get("name"),
            p_trap: get("website"),
          }),
        });
        if (!res.ok) throw new Error();
        form.reset();
        setSent("done");
      } catch {
        setSent("failed");
      }
      return;
    }
    setSent("");

    const text = buildProblemMessage({
      title: get("title"),
      sector: get("sector"),
      place: get("place"),
      details: get("details"),
      name: get("name"),
    });
    setCopied(false);
    setReady({ channel, text });
    if (channel === "email") location.href = mailtoUrl(site.email, `Problème : ${get("title").trim()}`, text);
    else window.open(whatsappUrl(site.whatsapp, text), "_blank", "noopener");
  };

  const clear = (name: string) => () => setErrors(({ [name]: _, ...rest }) => rest);

  const field = (name: keyof typeof required) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onInput: clear(name),
  });

  const error = (name: string) =>
    errors[name] && (
      <p id={`${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    );

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div>
        <label htmlFor="title">Le problème</label>
        <input {...field("title")} maxLength={90} placeholder="Ex. : trouver un plombier un dimanche" />
        {error("title")}
      </div>
      <div className={styles.pair}>
        <div>
          <label htmlFor="sector">Secteur</label>
          <select id="sector" name="sector">
            {sectors.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="place">Commune ou ville (facultatif)</label>
          <input id="place" name="place" maxLength={60} />
        </div>
      </div>
      <div>
        <label htmlFor="details">Ce qui se passe</label>
        <textarea {...field("details")} rows={5} maxLength={900} />
        {error("details")}
      </div>
      <div>
        <label htmlFor="name">Votre prénom (facultatif)</label>
        <input id="name" name="name" maxLength={60} autoComplete="given-name" />
      </div>

      {/* Champ invisible : seuls les robots le remplissent. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />

      <div className={styles.buttons}>
        {configured && (
          <button type="submit" value="site" className={styles.primary} disabled={sent === "sending"}>
            {sent === "sending" ? "Envoi…" : "Envoyer à l'équipe"}
          </button>
        )}
        <button type="submit" value="whatsapp" className={configured ? styles.secondary : styles.primary}>
          Préparer sur WhatsApp
        </button>
        <button type="submit" value="email" className={styles.secondary}>
          Préparer un e-mail
        </button>
      </div>
      <p className="muted">
        {configured
          ? "« Envoyer à l'équipe » enregistre ce que vous écrivez ici, pour que nous l'étudiions. Avec WhatsApp ou l'e-mail, rien n'est enregistré par le site : c'est vous qui envoyez le message."
          : "Ce site n'enregistre rien. Votre message s'ouvre dans votre application, et il ne nous parvient que lorsque vous appuyez sur Envoyer."}
      </p>

      <div role="status">
        {sent === "done" && <p className={styles.ready}>Merci, votre problème nous est parvenu.</p>}
        {sent === "failed" && <p className={styles.ready}>L'envoi n'a pas abouti. Utilisez WhatsApp ou l'e-mail ci-dessus.</p>}
        {ready && (
          <div className={styles.ready}>
            <p>
              Message préparé. Appuyez sur Envoyer dans {ready.channel === "email" ? "votre messagerie" : "WhatsApp"}.
              Rien ne s'est ouvert ? Copiez-le et envoyez-le à{" "}
              {ready.channel === "email" ? site.email : site.whatsapp}.
            </p>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => navigator.clipboard.writeText(ready.text).then(() => setCopied(true))}
            >
              {copied ? "Message copié" : "Copier le message"}
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
