"use client";

import Link from "next/link";
import { Mark } from "@/components/ui";
import { useApi } from "./api";
import type { Status } from "./store";
import { MEMBERS, STAGES } from "./data";
import { Avatar, Icon, Ring, at } from "./ui";

const MESSAGES: Record<Exclude<Status, "loading" | "ready">, [string, string]> = {
  signedout: ["Administration", "Réservée à l'équipe MAF TECH. Connectez-vous avec votre adresse Google."],
  forbidden: ["Accès refusé", "Cette adresse n'est pas celle d'un administrateur."],
  unconfigured: ["Administration fermée", "La connexion n'est pas encore configurée sur ce serveur."],
  error: ["Connexion impossible", "La base ne répond pas. Réessayez dans un instant."],
};

/** Écran d'entrée quand la base est branchée. */
export function Gate({ status, signIn, signOut }: { status: Status; signIn: () => void; signOut: () => void }) {
  if (status === "loading" || status === "ready") return <div className="adm adm--loading" aria-busy="true" />;
  const [title, text] = MESSAGES[status];
  return (
    <div className="adm" data-theme="light">
      <div className="a-gate">
        <p className="a-logo">
          <Mark size={22} /> MAF TECH
        </p>
        <h1>{title}</h1>
        <p className="a-muted">{text}</p>
        {status === "signedout" && (
          <button type="button" className="a-btn" onClick={signIn}>
            Se connecter avec Google
          </button>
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
