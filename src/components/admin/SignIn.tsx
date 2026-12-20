"use client";

import Link from "next/link";
import { Mark } from "@/components/ui";
import { useApi } from "./api";
import { MEMBERS, STAGES } from "./data";
import { Avatar, Icon, Ring, at } from "./ui";

/** Choix du profil. Ce n'est pas une connexion : la page n'a pas de mot de passe. */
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
