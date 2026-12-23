"use client";

import { useApi } from "../api";
import { EVENT_KINDS, day, formatDay, logged, member, stamp, uid, type EventKind, type Planned } from "../data";
import { Empty, Icon, at } from "../ui";
import { Head, MemberOptions, ProjectOptions, RemoveButton, submitted, useRemove } from "./shared";

export function Agenda() {
  const { state, update } = useApi();
  const remove = useRemove();
  const today = day();
  const sorted = [...state.events].sort((a, b) => (a.day + a.hour).localeCompare(b.day + b.hour));
  const groups: [string, Planned[]][] = [
    ["En retard", sorted.filter((e) => !e.doneAt && e.day < today)],
    ["Aujourd'hui", sorted.filter((e) => !e.doneAt && e.day === today)],
    ["À venir", sorted.filter((e) => !e.doneAt && e.day > today)],
    ["Menées", sorted.filter((e) => e.doneAt).reverse().slice(0, 30)],
  ];

  const add = submitted("title", (get) =>
    update((s) => ({
      ...s,
      events: [
        ...s.events,
        {
          id: uid(),
          title: get("title"),
          kind: get("kind") as EventKind,
          day: get("day") || today,
          hour: get("hour"),
          owner: get("owner"),
          project: get("project"),
          doneAt: "",
        },
      ],
    })),
  );

  const toggle = (e: Planned) =>
    update((s) => {
      const next = { ...s, events: s.events.map((x) => (x.id === e.id ? { ...x, doneAt: x.doneAt ? "" : stamp() } : x)) };
      if (e.doneAt) return next;
      const kind = e.kind === "appel" || e.kind === "reunion" ? e.kind : "note";
      return logged(next, kind, `${EVENT_KINDS[e.kind]} : ${e.title}.`);
    });

  return (
    <>
      <Head title="À mener" eyebrow="Activités de l'équipe">
        Réunions, appels et visites à prévoir. Une activité cochée passe dans le journal.
      </Head>
      <div className="a-page">
        <form className="a-panel a-inline a-in" style={at(3)} onSubmit={add}>
          <label className="a-field a-field--wide">
            Nouvelle activité
            <input className="a-input" name="title" maxLength={120} />
          </label>
          <label className="a-field">
            Type
            <select className="a-input" name="kind">
              {Object.entries(EVENT_KINDS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="a-field">
            Jour
            <input className="a-input" type="date" name="day" defaultValue={today} />
          </label>
          <label className="a-field">
            Heure
            <input className="a-input" type="time" name="hour" />
          </label>
          <label className="a-field">
            Qui
            <select className="a-input" name="owner" defaultValue={state.settings.me}>
              <MemberOptions />
            </select>
          </label>
          <label className="a-field">
            Projet
            <select className="a-input" name="project">
              <ProjectOptions />
            </select>
          </label>
          <button type="submit" className="a-btn">
            Prévoir
          </button>
        </form>

        {groups.map(
          ([label, events], i) =>
            events.length > 0 && (
              <section key={label} className="a-panel a-in" style={at(i + 4)}>
                <header>
                  <h2>{label}</h2>
                  <small>{events.length}</small>
                </header>
                <ul className="a-items">
                  {events.map((e) => (
                    <li key={e.id} className="a-item" data-done={!!e.doneAt || undefined}>
                      <button type="button" className="a-tick" role="checkbox" aria-checked={!!e.doneAt} aria-label={e.title} onClick={() => toggle(e)}>
                        <Icon name="check" size={12} />
                      </button>
                      <span className="a-item__main">{e.title}</span>
                      <span className="a-tag">{EVENT_KINDS[e.kind]}</span>
                      <span className="a-muted">{state.projects.find((p) => p.id === e.project)?.name}</span>
                      <span>{member(e.owner).first}</span>
                      <span className="a-meta">
                        {formatDay(e.day)} {e.hour}
                      </span>
                      <RemoveButton label={`Supprimer : ${e.title}`} onClick={() => remove("events", e.id, "Activité mise à la corbeille.")} />
                    </li>
                  ))}
                </ul>
              </section>
            ),
        )}
        {!state.events.length && <Empty title="Rien de prévu.">Ajoutez la prochaine réunion ci-dessus.</Empty>}
      </div>
    </>
  );
}
