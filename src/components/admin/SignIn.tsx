"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { isMemberEmail } from "@/app/admin/actions";
import { Mark } from "@/components/ui";
import { useApi } from "./api";
import type { Status } from "./store";
import { MEMBERS, STAGES } from "./data";
import { Avatar, Icon, Ring, at } from "./ui";

const MESSAGES: Record<Exclude<Status, "loading" | "ready">, [string, string]> = {
  signedout: ["Administration", ""],
  recovery: ["Nouveau mot de passe", "Au moins 10 caractères."],
  forbidden: ["Accès refusé", "Cette adresse n'est pas celle d'un administrateur."],
  unconfigured: ["Administration fermée", "La connexion n'est pas encore configurée sur ce serveur."],
  error: ["Connexion impossible", "La base ne répond pas. Réessayez dans un instant."],
};

/** Écran d'entrée quand la base est branchée. */
export function Gate({
  status,
  signIn,
  signInPassword,
  requestReset,
  resetPassword,
  signOut,
}: {
  status: Status;
  signIn: () => void;
  signInPassword: (email: string, password: string) => Promise<string>;
  requestReset: (email: string) => Promise<string>;
  resetPassword: (next: string) => Promise<string>;
  signOut: () => void;
}) {
  const [changed, setChanged] = useState(false);
  if (status === "loading" || status === "ready") return <div className="adm adm--loading" aria-busy="true" />;
  const [title, text] = MESSAGES[status];
  return (
    <div className="adm" data-theme="light">
      <div className="a-gate">
        <p className="a-logo">
          <Mark size={22} /> MAF TECH
        </p>
        <h1>{title}</h1>
        {text && <p className="a-muted">{text}</p>}
        {status === "recovery" && <NewPassword resetPassword={resetPassword} done={() => setChanged(true)} />}
        {status === "signedout" && (
          <>
            {changed && <p role="status">Mot de passe changé. Connectez-vous avec le nouveau.</p>}
            <EmailLogin signInPassword={signInPassword} requestReset={requestReset} />
            <p className="a-gate__or">ou</p>
            <button type="button" className="a-btn a-btn--ghost" onClick={signIn}>
              Se connecter avec Google
            </button>
          </>
        )}
        {status === "error" && (
          <button type="button" className="a-btn" onClick={() => location.reload()}>
            Réessayer
          </button>
        )}
        {(status === "forbidden" || status === "error") && (
          <button type="button" className="a-btn a-btn--ghost" onClick={signOut}>
            Changer de compte
          </button>
        )}
        <Link className="a-link" href="/">
          Retour au site
        </Link>
      </div>
    </div>
  );
}

/** Deux temps : l'adresse d'abord, puis le mot de passe. */
function EmailLogin({
  signInPassword,
  requestReset,
}: {
  signInPassword: (email: string, password: string) => Promise<string>;
  requestReset: (email: string) => Promise<string>;
}) {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [known, setKnown] = useState(false);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(address)) return setError("Écrivez une adresse e-mail complète.");
    if (known && !password) return setError("Écrivez votre mot de passe.");
    setBusy(true);
    setError("");
    try {
      if (known) setError(await signInPassword(address, password));
      else {
        const answer = await isMemberEmail(address);
        if (answer === "member") setKnown(true);
        else setError(answer === "wait" ? "Trop d'essais. Réessayez dans dix minutes." : "Adresse invalide");
      }
    } catch {
      setError("Connexion impossible. Réessayez dans un instant.");
    }
    setBusy(false);
  };

  return (
    <form className="a-gate__form" onSubmit={submit} noValidate>
      <label className="a-field">
        Adresse e-mail
        <input
          className="a-input"
          type="email"
          name="email"
          autoComplete="username"
          autoFocus
          value={email}
          readOnly={known}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      {known && (
        <>
          <label className="a-field">
            Mot de passe
            <input
              className="a-input"
              type={visible ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button type="button" className="a-link" aria-pressed={visible} onClick={() => setVisible(!visible)}>
            {visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          </button>
        </>
      )}
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
      {sent && (
        <p className="a-muted" role="status">
          Un lien vient de vous être envoyé. Ouvrez-le dans ce même navigateur.
        </p>
      )}
      <button type="submit" className="a-btn" disabled={busy}>
        {known ? "Se connecter" : "Continuer"}
      </button>
      {known && (
        <button
          type="button"
          className="a-link"
          onClick={() => {
            setKnown(false);
            setSent(false);
            setPassword("");
            setError("");
          }}
        >
          Changer d'adresse
        </button>
      )}
      {known && (
        <button
          type="button"
          className="a-link"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            setSent(false);
            const message = await requestReset(email.trim().toLowerCase());
            setError(message);
            setSent(!message);
            setBusy(false);
          }}
        >
          Mot de passe oublié ?
        </button>
      )}
    </form>
  );
}

/** Après le lien reçu par e-mail. */
function NewPassword({ resetPassword, done }: { resetPassword: (next: string) => Promise<string>; done: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = String(data.get("next"));
    if (next.length < 10) return setError("Au moins 10 caractères.");
    if (next !== String(data.get("again"))) return setError("Les deux mots de passe sont différents.");
    setBusy(true);
    const message = await resetPassword(next);
    if (!message) done();
    setError(message);
    setBusy(false);
  };

  return (
    <form className="a-gate__form" onSubmit={submit} noValidate>
      <label className="a-field">
        Nouveau mot de passe
        <input className="a-input" type="password" name="next" autoComplete="new-password" autoFocus />
      </label>
      <label className="a-field">
        Le même, une seconde fois
        <input className="a-input" type="password" name="again" autoComplete="new-password" />
      </label>
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="a-btn" disabled={busy}>
        Enregistrer
      </button>
    </form>
  );
}

/** Démonstration seulement : choix du profil, sans mot de passe. */
export function SignIn() {
  const { state, update, go } = useApi();
  const online = state.problems.filter((p) => p.stage === "ligne").length;

  const enter = (id: string) => {
    update((s) => ({ ...s, settings: { ...s.settings, me: id } }));
    go("problemes");
  };

  return (
    <div className="a-signin">
      <div className="a-signin__art" aria-hidden="true">
        <p className="a-logo a-in" style={at(0)}>
          <Mark size={22} /> {state.settings.space}
        </p>
        <p className="a-signin__title">
          {"Chaque problème, du premier message à la solution en ligne.".split(" ").map((w, i) => (
            <span key={i} style={at(i)}>
              {w}{" "}
            </span>
          ))}
        </p>
        <p className="a-signin__legend a-in" style={at(10)}>
          {STAGES.map((s) => (
            <span key={s}>
              <i className={`a-dot a-dot--${s}`} /> {state.settings.stageNames[s]}
            </span>
          ))}
        </p>
        <div className="a-signin__stage">
          {state.problems.slice(0, 3).map((p, i) => (
            <div key={p.id} className="a-float" style={at(i)}>
              <strong>{p.title}</strong>
              <span>{p.details}</span>
              <small>
                <i className={`a-dot a-dot--${p.stage}`} /> {state.settings.stageNames[p.stage]} · {p.votes} avis
              </small>
            </div>
          ))}
          <div className="a-float a-float--ring" style={at(3)}>
            <Ring value={state.problems.length ? online / state.problems.length : 0} />
            <span>Mis en ligne</span>
          </div>
        </div>
      </div>

      <div className="a-signin__form">
        <h1 className="a-in" style={at(1)}>
          Qui êtes-vous ?
        </h1>
        <p className="a-muted a-in" style={at(2)}>
          Choisissez votre profil pour reprendre là où vous en étiez.
        </p>
        {MEMBERS.map((m, i) => (
          <button key={m.id} type="button" className="a-profile a-in" style={at(i + 3)} onClick={() => enter(m.id)}>
            <Avatar id={m.id} />
            <span>
              {m.name}
              <small>{m.role}</small>
            </span>
            <Icon name="arrow" />
          </button>
        ))}
        <p className="a-note a-in" style={at(6)}>
          Page de démonstration sans mot de passe : les données restent dans ce navigateur.
        </p>
        <Link className="a-link a-in" style={at(7)} href="/">
          Retour au site
        </Link>
      </div>
    </div>
  );
}
