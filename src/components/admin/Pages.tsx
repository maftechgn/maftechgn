"use client";

import { useState } from "react";
import { configured } from "@/lib/supabase";
import { useApi } from "./api";
import { submitted } from "./modules/shared";
import { MEMBERS, STAGES, emptyState, seedState, uid, type Settings as Prefs } from "./data";
import { TaskRows } from "./Tasks";
import { Avatar, Count, Empty, Icon, Ring, at, type IconName } from "./ui";

function useMemberStats(id: string) {
  const { state } = useApi();
  const tasks = state.tasks.filter((t) => t.assignee === id);
  const done = tasks.filter((t) => t.doneAt).length;
  return {
    followed: state.problems.filter((p) => p.owner === id).length,
    open: tasks.length - done,
    done,
    rate: tasks.length ? done / tasks.length : 0,
  };
}

function MemberCard({ id, i }: { id: string; i: number }) {
  const { open } = useApi();
  const m = MEMBERS.find((x) => x.id === id)!;
  const stats = useMemberStats(id);
  return (
    <article className="a-panel a-member a-deal" style={at(i)}>
      <header>
        <Avatar id={id} size="lg" />
        <div>
          <h2>{m.name}</h2>
          <p>{m.role}</p>
        </div>
        <Ring value={stats.rate} />
      </header>
      <dl>
        {[
          ["Problèmes suivis", stats.followed],
          ["Tâches en cours", stats.open],
          ["Terminées", stats.done],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <Count value={Number(value)} />
            </dd>
          </div>
        ))}
      </dl>
      <footer>
        <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => open({ type: "member", id })}>
          Voir le profil <Icon name="arrow" size={14} />
        </button>
      </footer>
    </article>
  );
}

export function Team() {
  const { state, update, toast } = useApi();
  const addMember = submitted("name", (get) => {
    const name = get("name");
    const words = name.split(/\s+/);
    const initials = words.map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    update((s) => ({
      ...s,
      members: [...s.members, { id: uid(), name, first: words[0], initials, role: get("role"), position: s.members.length }],
    }));
    toast("Personne ajoutée.");
  });
  const figures = [
    ["Membres", MEMBERS.length],
    ["Tâches en cours", state.tasks.filter((t) => !t.doneAt).length],
    ["Problèmes suivis", state.problems.filter((p) => p.stage !== "ligne").length],
  ] as const;
  return (
    <>
      <div className="a-band a-band--side">
        <div>
          <p className="a-eyebrow a-in" style={at(0)}>
            {state.settings.space} · l'équipe
          </p>
          <h1 tabIndex={-1} className="a-in" style={at(1)}>
            Équipe
          </h1>
          <p className="a-in" style={at(2)}>
            Qui suit quoi, et ce qui reste à faire.
          </p>
        </div>
        {figures.map(([label, value], i) => (
          <div key={label} className="a-kpi a-in" style={at(i + 2)}>
            <p>{label}</p>
            <strong>
              <Count value={value} />
            </strong>
          </div>
        ))}
      </div>
      <div className="a-members">
        {MEMBERS.map((m, i) => (
          <MemberCard key={m.id} id={m.id} i={i} />
        ))}
      </div>
      <div className="a-page">
        <form className="a-panel a-inline" onSubmit={addMember}>
          <label className="a-field a-field--wide">
            Ajouter une personne à qui confier des tâches
            <input className="a-input" name="name" maxLength={80} placeholder="Prénom et nom" />
          </label>
          <label className="a-field a-field--wide">
            Rôle
            <input className="a-input" name="role" maxLength={80} />
          </label>
          <button type="submit" className="a-btn a-btn--ghost">
            Ajouter
          </button>
          <p className="a-muted">Cela ne lui donne pas accès à l'administration. Les profils du site se modifient dans « Site public ».</p>
        </form>
      </div>
    </>
  );
}

export function MemberProfile({ id }: { id: string }) {
  const { state } = useApi();
  const m = MEMBERS.find((x) => x.id === id)!;
  const stats = useMemberStats(id);
  return (
    <>
      <div className="a-row">
        <Avatar id={id} size="lg" />
        <div>
          <strong>{m.name}</strong>
          <p className="a-muted">{m.role}</p>
        </div>
      </div>
      <p>
        {stats.followed} problèmes suivis · {stats.open} tâches en cours · {stats.done} terminées
      </p>
      <h3>Ses tâches</h3>
      <TaskRows tasks={state.tasks.filter((t) => t.assignee === id && !t.doneAt)} entering={false} />
      {!stats.open && <Empty title="Aucune tâche en cours." />}
    </>
  );
}

const TABS: { id: string; label: string; hint: string; icon: IconName }[] = [
  { id: "profil", label: "Mon compte", hint: "Qui utilise la page", icon: "user" },
  { id: "espace", label: "Espace", hint: "Nom affiché", icon: "home" },
  { id: "etapes", label: "Étapes", hint: "Noms des colonnes", icon: "board" },
  { id: "apparence", label: "Apparence", hint: "Thème et densité", icon: "moon" },
  { id: "donnees", label: "Données", hint: "Exporter ou effacer", icon: "download" },
];

export function exportJson(data: unknown, name: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Settings({ tab }: { tab: string }) {
  const { state, update, go, toast, toggleTheme, signOut } = useApi();
  const prefs = state.settings;
  const current = TABS.find((t) => t.id === tab) ?? TABS[0];
  const [confirming, setConfirming] = useState(false);
  const set = (change: Partial<Prefs>) => update((s) => ({ ...s, settings: { ...s.settings, ...change } }));

  const replace = (next: typeof state, message: string) => {
    const before = state;
    update(() => next);
    setConfirming(false);
    toast(message, () => update(() => before));
  };

  return (
    <>
      <div className="a-band">
        <p className="a-eyebrow a-in" style={at(0)}>
          {prefs.space} · réglages
        </p>
        <h1 tabIndex={-1} className="a-in" style={at(1)}>
          Réglages
        </h1>
        <p className="a-in" style={at(2)}>
          Votre profil, les étapes du tableau, l'apparence et les données.
        </p>
      </div>
      <div className="a-settings">
        <nav className="a-panel a-in" style={at(3)} aria-label="Réglages">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={t === current ? "page" : undefined} onClick={() => go(`reglages/${t.id}`)}>
              <Icon name={t.icon} />
              <span>
                {t.label}
                <small>{t.hint}</small>
              </span>
            </button>
          ))}
        </nav>
        <section key={current.id} className="a-panel a-in" style={at(1)}>
          <header>
            <h2>{current.label}</h2>
          </header>

          {current.id === "profil" && configured && (
            <>
              <div className="a-row">
                <Avatar id={prefs.me} />
                <strong>{MEMBERS.find((m) => m.id === prefs.me)?.name}</strong>
              </div>
              <button type="button" className="a-btn a-btn--ghost" onClick={signOut}>
                Se déconnecter
              </button>
            </>
          )}

          {current.id === "profil" && !configured && (
            <fieldset className="a-people">
              <legend>Qui utilise cette page ?</legend>
              {MEMBERS.map((m) => (
                <label key={m.id}>
                  <input type="radio" name="me" checked={prefs.me === m.id} onChange={() => set({ me: m.id })} />
                  <Avatar id={m.id} />
                  <span>
                    {m.name}
                    <small>{m.role}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          )}

          {current.id === "espace" && (
            <label className="a-field">
              Nom de l'espace
              <input className="a-input" value={prefs.space} maxLength={30} onChange={(e) => set({ space: e.target.value })} />
            </label>
          )}

          {current.id === "etapes" &&
            STAGES.map((s) => (
              <label key={s} className="a-field">
                <span>
                  <i className={`a-dot a-dot--${s}`} /> Étape {STAGES.indexOf(s) + 1}
                </span>
                <input
                  className="a-input"
                  value={prefs.stageNames[s]}
                  maxLength={24}
                  onChange={(e) => set({ stageNames: { ...prefs.stageNames, [s]: e.target.value } })}
                />
              </label>
            ))}

          {current.id === "apparence" && (
            <>
              <div className="a-setting">
                <span>Thème sombre</span>
                <button
                  type="button"
                  role="switch"
                  className="a-switch"
                  aria-label="Thème sombre"
                  aria-checked={prefs.theme === "dark"}
                  onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
                >
                  <i />
                </button>
              </div>
              <div className="a-setting">
                <span>Affichage compact</span>
                <button
                  type="button"
                  role="switch"
                  className="a-switch"
                  aria-label="Affichage compact"
                  aria-checked={prefs.density === "compact"}
                  onClick={() => set({ density: prefs.density === "compact" ? "comfortable" : "compact" })}
                >
                  <i />
                </button>
              </div>
            </>
          )}

          {current.id === "donnees" && (
            <>
              <p className="a-muted">
                {configured
                  ? "Les données sont enregistrées dans la base et partagées par l'équipe."
                  : "Démonstration : tout reste dans ce navigateur. Rien n'est envoyé à un serveur."}
              </p>
              <div className="a-row">
                <button type="button" className="a-btn" onClick={() => exportJson(state, "maf-tech-administration.json")}>
                  <Icon name="download" size={16} /> Télécharger une copie
                </button>
                {!configured && (
                  <>
                <button type="button" className="a-btn a-btn--ghost" onClick={() => replace(seedState(), "Exemples restaurés.")}>
                  Restaurer les exemples
                </button>
                {confirming ? (
                  <button
                    type="button"
                    className="a-btn a-btn--danger"
                    onClick={() => replace(emptyState(prefs), "Tableau vidé.")}
                  >
                    Confirmer : tout effacer
                  </button>
                ) : (
                  <button type="button" className="a-btn a-btn--ghost" onClick={() => setConfirming(true)}>
                    Vider le tableau
                  </button>
                )}
                  </>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
