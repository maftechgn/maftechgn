"use client";

import { useApi } from "../api";
import { PROJECT_STATUSES, dueState, formatDay, member, stamp, uid, type Project, type ProjectStatus } from "../data";
import { TaskRows } from "../Tasks";
import { Empty, Icon, Meter, at, useEntering } from "../ui";
import { Head, MemberOptions, RemoveButton, submitted, useRemove } from "./shared";

export function Projects({ arg }: { arg: string }) {
  const { state } = useApi();
  const project = state.projects.find((p) => p.id === arg);
  return project ? <Detail key={project.id} project={project} /> : <List />;
}

function List() {
  const { state, update, go } = useApi();

  const add = submitted("name", (get) => {
    const project: Project = {
      id: uid(),
      name: get("name"),
      goal: get("goal"),
      status: "actif",
      owner: get("owner"),
      start: "",
      due: get("due"),
      position: state.projects.length,
    };
    update((s) => ({ ...s, projects: [...s.projects, project] }));
    go(`projets/${project.id}`);
  });

  return (
    <>
      <Head title="Projets" eyebrow="Suivi">
        {state.projects.length} projets, produits comme chantiers internes.
      </Head>
      <div className="a-page">
        <form className="a-panel a-inline a-in" style={at(3)} onSubmit={add}>
          <label className="a-field a-field--wide">
            Nouveau projet
            <input className="a-input" name="name" maxLength={80} placeholder="Nom du projet" />
          </label>
          <label className="a-field a-field--wide">
            Objectif
            <input className="a-input" name="goal" maxLength={200} />
          </label>
          <label className="a-field">
            Responsable
            <select className="a-input" name="owner" defaultValue={state.settings.me}>
              <MemberOptions />
            </select>
          </label>
          <label className="a-field">
            Échéance
            <input className="a-input" type="date" name="due" />
          </label>
          <button type="submit" className="a-btn">
            Créer
          </button>
        </form>

        <div className="a-cards">
          {state.projects.map((p, i) => {
            const tasks = state.tasks.filter((t) => t.project === p.id);
            const done = tasks.filter((t) => t.doneAt).length;
            const late = tasks.filter((t) => !t.doneAt && dueState(t.due) === "late").length;
            return (
              <article key={p.id} className="a-panel a-in" style={at(i + 4)}>
                <h2>{p.name}</h2>
                <p className="a-muted">{p.goal || "Objectif à préciser"}</p>
                <p>
                  <span className="a-tag">{PROJECT_STATUSES[p.status]}</span> {member(p.owner).first}
                  {p.due && ` · ${formatDay(p.due)}`}
                </p>
                <Meter value={tasks.length ? done / tasks.length : 0} i={i} />
                <p className="a-muted">
                  {done} tâches terminées sur {tasks.length}
                  {late > 0 && ` · ${late} en retard`}
                </p>
                <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => go(`projets/${p.id}`)}>
                  Ouvrir <Icon name="arrow" size={14} />
                </button>
              </article>
            );
          })}
        </div>
        {!state.projects.length && <Empty title="Aucun projet.">Créez le premier ci-dessus.</Empty>}
      </div>
    </>
  );
}

function Detail({ project }: { project: Project }) {
  const { state, update, go, open } = useApi();
  const remove = useRemove();
  const entering = useEntering();
  const tasks = state.tasks.filter((t) => t.project === project.id);
  const done = tasks.filter((t) => t.doneAt).length;
  const steps = state.milestones.filter((m) => m.project === project.id).sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  const problems = state.problems.filter((p) => p.project === project.id);
  const events = state.events.filter((e) => e.project === project.id && !e.doneAt).sort((a, b) => a.day.localeCompare(b.day));

  const set = (change: Partial<Project>) =>
    update((s) => ({ ...s, projects: s.projects.map((p) => (p.id === project.id ? { ...p, ...change } : p)) }));

  const addStep = submitted("title", (get) =>
    update((s) => ({
      ...s,
      milestones: [...s.milestones, { id: uid(), project: project.id, title: get("title"), due: get("due"), doneAt: "" }],
    })),
  );

  const addTask = submitted("title", (get) =>
    update((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        {
          id: uid(),
          title: get("title"),
          description: "",
          status: "todo",
          priority: "moyenne",
          assignee: get("assignee"),
          due: get("due"),
          doneAt: "",
          problemId: "",
          project: project.id,
          milestoneId: get("step"),
        },
      ],
    })),
  );

  return (
    <>
      <Head title={project.name} eyebrow={`Projet · ${PROJECT_STATUSES[project.status]}`}>
        {done} tâches terminées sur {tasks.length}
      </Head>
      <div className="a-page">
        <section className="a-panel a-in" style={at(3)}>
          <Meter value={tasks.length ? done / tasks.length : 0} />
          <div className="a-inline">
            <label className="a-field a-field--wide">
              Nom
              <input className="a-input" value={project.name} maxLength={80} onChange={(e) => e.target.value && set({ name: e.target.value })} />
            </label>
            <label className="a-field a-field--wide">
              Objectif
              <input className="a-input" value={project.goal} maxLength={200} onChange={(e) => set({ goal: e.target.value })} />
            </label>
            <label className="a-field">
              État
              <select className="a-input" value={project.status} onChange={(e) => set({ status: e.target.value as ProjectStatus })}>
                {Object.entries(PROJECT_STATUSES).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="a-field">
              Responsable
              <select className="a-input" value={project.owner} onChange={(e) => set({ owner: e.target.value })}>
                <MemberOptions />
              </select>
            </label>
            <label className="a-field">
              Début
              <input className="a-input" type="date" value={project.start} onChange={(e) => set({ start: e.target.value })} />
            </label>
            <label className="a-field">
              Échéance
              <input className="a-input" type="date" value={project.due} onChange={(e) => set({ due: e.target.value })} />
            </label>
          </div>
        </section>

        <section className="a-panel a-in" style={at(4)}>
          <header>
            <h2>Jalons</h2>
            <small>{steps.length}</small>
          </header>
          <ul className="a-items">
            {steps.map((m) => {
              const own = tasks.filter((t) => t.milestoneId === m.id);
              return (
                <li key={m.id} className="a-item" data-done={!!m.doneAt || undefined}>
                  <button
                    type="button"
                    className="a-tick"
                    role="checkbox"
                    aria-checked={!!m.doneAt}
                    aria-label={m.title}
                    onClick={() =>
                      update((s) => ({
                        ...s,
                        milestones: s.milestones.map((x) => (x.id === m.id ? { ...x, doneAt: x.doneAt ? "" : stamp() } : x)),
                      }))
                    }
                  >
                    <Icon name="check" size={12} />
                  </button>
                  <span className="a-item__main">{m.title}</span>
                  <span className="a-muted">
                    {own.filter((t) => t.doneAt).length}/{own.length} tâches
                  </span>
                  <span className={`a-meta a-meta--${m.doneAt ? "later" : dueState(m.due)}`}>{m.due ? formatDay(m.due) : "—"}</span>
                  <RemoveButton label={`Supprimer : ${m.title}`} onClick={() => remove("milestones", m.id, "Jalon mis à la corbeille.")} />
                </li>
              );
            })}
          </ul>
          <form className="a-inline" onSubmit={addStep}>
            <label className="a-field a-field--wide">
              Nouveau jalon
              <input className="a-input" name="title" maxLength={120} />
            </label>
            <label className="a-field">
              Pour le
              <input className="a-input" type="date" name="due" />
            </label>
            <button type="submit" className="a-btn a-btn--ghost">
              Ajouter
            </button>
          </form>
        </section>

        <section className="a-panel a-in" style={at(5)}>
          <header>
            <h2>Tâches</h2>
            <small>{tasks.length}</small>
          </header>
          <TaskRows tasks={tasks} entering={entering} />
          {!tasks.length && <Empty title="Aucune tâche." />}
          <form className="a-inline" onSubmit={addTask}>
            <label className="a-field a-field--wide">
              Nouvelle tâche
              <input className="a-input" name="title" maxLength={120} />
            </label>
            <label className="a-field">
              Personne
              <select className="a-input" name="assignee" defaultValue={state.settings.me}>
                <MemberOptions />
              </select>
            </label>
            <label className="a-field">
              Jalon
              <select className="a-input" name="step">
                <option value="">Aucun</option>
                {steps.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="a-field">
              Échéance
              <input className="a-input" type="date" name="due" />
            </label>
            <button type="submit" className="a-btn a-btn--ghost">
              Ajouter
            </button>
          </form>
        </section>

        <div className="a-cards">
          <section className="a-panel">
            <h2>Activités prévues</h2>
            <ul className="a-mini">
              {events.map((e) => (
                <li key={e.id}>
                  <span>{e.title}</span>
                  <span className="a-meta">{formatDay(e.day)}</span>
                </li>
              ))}
            </ul>
            <button type="button" className="a-link" onClick={() => go("agenda")}>
              Voir tout ce qui est à mener
            </button>
          </section>
          <section className="a-panel">
            <h2>Problèmes liés</h2>
            <ul className="a-mini">
              {problems.map((p) => (
                <li key={p.id}>
                  <button type="button" className="a-link" onClick={() => open({ type: "problem", id: p.id })}>
                    {p.title}
                  </button>
                  <span className="a-meta">{state.settings.stageNames[p.stage]}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <button
          type="button"
          className="a-btn a-btn--ghost a-btn--warn"
          onClick={() => {
            remove("projects", project.id, "Projet mis à la corbeille.");
            go("projets");
          }}
        >
          Supprimer le projet
        </button>
      </div>
    </>
  );
}
