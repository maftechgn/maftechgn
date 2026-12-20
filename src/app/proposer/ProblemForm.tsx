"use client";

import { useState, type FormEvent } from "react";
import { sectors, site } from "@/content/site";
import { buildProblemMessage, mailtoUrl, whatsappUrl } from "@/lib/message";
import styles from "./form.module.css";

const required = {
  title: "Décrivez le problème en quelques mots.",
  details: "Racontez ce qui se passe, même en deux phrases.",
} as const;

export function ProblemForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState<{ channel: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const channel = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ?? "whatsapp";
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "");

    const missing = Object.fromEntries(Object.entries(required).filter(([k]) => !get(k).trim()));
    setErrors(missing);
    const first = Object.keys(missing)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement).focus();
      return;
    }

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

      <div className={styles.buttons}>
        <button type="submit" value="whatsapp" className={styles.primary}>
          Préparer sur WhatsApp
        </button>
        <button type="submit" value="email" className={styles.secondary}>
          Préparer un e-mail
        </button>
      </div>
      <p className="muted">
        Ce site n'enregistre rien. Votre message s'ouvre dans votre application, et il ne nous parvient que lorsque vous
        appuyez sur Envoyer.
      </p>

      <div role="status">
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
