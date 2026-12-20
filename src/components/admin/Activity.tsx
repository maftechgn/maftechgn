"use client";

import { useState } from "react";
import { TopActions, useApi } from "./api";
import { KINDS, MEMBERS, day, member, parseDay, type Activity as Entry, type Kind } from "./data";
import { Avatar, Count, Empty, Icon, Meter, at, useEntering, type IconName } from "./ui";

const ICONS: Record<Kind, IconName> = {
  appel: "phone",
  email: "mail",
  reunion: "video",
  note: "note",
  etape: "arrow",
  tache: "check",
  nouveau: "plus",
};

function dayLabel(key: string) {
  if (key === day()) return "Aujourd'hui";
  if (key === day(-1)) return "Hier";
  return parseDay(key).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

export function Feed({ items, entering }: { items: Entry[]; entering: boolean }) {
  const { state, open } = useApi();
  return (
    <ul className="a-feed">
      {items.map((a, i) => {
        const problem = state.problems.find((p) => p.id === a.problemId);
        return (
          <li key={a.id} className={entering ? "a-in" : undefined} style={at(i)}>
            <span className={`a-kind a-kind--${a.kind}`}>
              <Icon name={ICONS[a.kind]} size={15} />
            </span>
            <div>
              <p>{a.text}</p>
              <p className="a-feed__by">
                <Avatar id={a.member} size="sm" /> {member(a.member).first}
                {problem && (
                  <button type="button" className="a-link" onClick={() => open({ type: "problem", id: problem.id })}>
                    {problem.title}
                  </button>
                )}
                <span className="a-tag">{KINDS[a.kind]}</span>
              </p>
            </div>
            <time dateTime={a.at}>{a.at.slice(11, 16)}</time>
          </li>
        );
      })}
    </ul>
  );
}

export function ActivityView() {
  const { state, open, go } = useApi();
  const [kind, setKind] = useState<Kind | "">("");
  const [who, setWho] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(20);
  const entering = useEntering();

  const sorted = [...state.activity].sort((a, b) => b.at.localeCompare(a.at));
  const found = sorted.filter(
    (a) =>
      (!kind || a.kind === kind) &&
      (!who || a.member === who) &&
      a.text.toLocaleLowerCase("fr").includes(query.trim().toLocaleLowerCase("fr")),
  );
  const visible = found.slice(0, limit);
  const monday = day(-((new Date().getDay() + 6) % 7));
  const week = sorted.filter((a) => a.at.slice(0, 10) >= monday);
  const perKind = (k: Kind) => week.filter((a) => a.kind === k).length;
  const top = Math.max(1, ...(Object.keys(KINDS) as Kind[]).map(perKind));
  const days = [...new Set(visible.map((a) => a.at.slice(0, 10)))];
  const actors = MEMBERS.map((m) => ({ ...m, n: week.filter((a) => a.member === m.id).length })).sort(
    (a, b) => b.n - a.n,
  );

  return (
    <>
      <TopActions>
        <button type="button" className="a-tbtn" onClick={() => go("reglages/donnees")}>
          <Icon name="download" /> <span>Exporter</span>
        </button>
        <button type="button" className="a-btn" onClick={() => open({ type: "new-activity" })}>
          <Icon name="plus" size={16} /> <span>Noter une activité</span>
        </button>
      </TopActions>

      <div className="a-band">
        <p className="a-eyebrow a-in" style={at(0)}>
          Journal de l'équipe
        </p>
        <h1 tabIndex={-1} className="a-in" style={at(1)}>
          Activité
        </h1>
        <p className="a-in" style={at(2)}>
          <b>{week.length}</b> mises à jour depuis lundi. Appels, messages et changements d'étape, les plus récents
          d'abord.
        </p>
        <div className="a-kinds">
          {(["appel", "email", "reunion", "note", "etape", "tache"] as Kind[]).map((k, i) => (
            <button key={k} type="button" className="a-in" style={at(i + 3)} onClick={() => setKind(kind === k ? "" : k)}>
              <span>
                <span className={`a-kind a-kind--${k}`}>
                  <Icon name={ICONS[k]} size={14} />
                </span>
                {KINDS[k]}
              </span>
              <strong>
                <Count value={perKind(k)} />
              </strong>
              <Meter value={perKind(k) / top} tone={k} i={i} />
            </button>
          ))}
        </div>
      </div>

      <div className="a-split">
        <div>
          <div className="a-chips a-in" style={at(4)}>
            <button type="button" aria-pressed={!kind} onClick={() => setKind("")}>
              Tout <span>{sorted.length}</span>
            </button>
            {(Object.keys(KINDS) as Kind[]).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
                {KINDS[k]} <span>{sorted.filter((a) => a.kind === k).length}</span>
              </button>
            ))}
          </div>
          <div className="a-row a-in" style={at(5)}>
            <select className="a-input" aria-label="Personne" value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="">Toute l'équipe</option>
              {MEMBERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <input
              className="a-input"
              type="search"
              aria-label="Chercher dans le journal"
              placeholder="Chercher dans le journal…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <section className="a-panel a-in" style={at(6)}>
            <header>
              <h2>Journal</h2>
              <small>
                {visible.length} sur {found.length}
              </small>
            </header>
            {days.map((d) => (
              <div key={d}>
                <h3 className="a-daytitle">{dayLabel(d)}</h3>
                <Feed items={visible.filter((a) => a.at.startsWith(d))} entering={entering} />
              </div>
            ))}
            {!found.length && <Empty title="Rien à afficher.">Changez de filtre ou notez une activité.</Empty>}
            {found.length > limit && (
              <button type="button" className="a-btn a-btn--ghost" onClick={() => setLimit(limit + 20)}>
                Voir plus
              </button>
            )}
          </section>
        </div>

        <aside>
          <section className="a-panel a-in" style={at(5)}>
            <header>
              <h2>Les plus actifs</h2>
              <small>cette semaine</small>
            </header>
            <ul className="a-load">
              {actors.map((m, i) => (
                <li key={m.id}>
                  <Avatar id={m.id} size="sm" />
                  <span>{m.name}</span>
                  <strong>{m.n}</strong>
                  <Meter value={m.n / Math.max(1, actors[0].n)} i={i} />
                </li>
              ))}
            </ul>
          </section>
          <section className="a-panel a-in" style={at(6)}>
            <header>
              <h2>Problèmes les plus attendus</h2>
            </header>
            <ul className="a-mini">
              {[...state.problems]
                .filter((p) => p.stage !== "ligne")
                .sort((a, b) => b.votes - a.votes)
                .slice(0, 5)
                .map((p) => (
                  <li key={p.id}>
                    <button type="button" className="a-link" onClick={() => open({ type: "problem", id: p.id })}>
                      {p.title}
                    </button>
                    <span className="a-meta">{p.votes} avis</span>
                  </li>
                ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
