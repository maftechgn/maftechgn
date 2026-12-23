"use client";

import { useRef, useState, type FormEvent } from "react";
import { TopActions, useApi } from "./api";
import {
  MEMBERS,
  PRIORITIES,
  STATUSES,
  day,
  dueState,
  formatDay,
  member,
  toggleTask,
  uid,
  type Priority,
  type Status,
  type Task,
} from "./data";
import { useRemove } from "./modules/shared";
import { Avatar, Count, Empty, Icon, Ring, at, useEntering, useFlip, type IconName } from "./ui";

const GROUPS = [
  { id: "late", label: "En retard", has: (t: Task) => !t.doneAt && dueState(t.due) === "late" },
  { id: "today", label: "Aujourd'hui", has: (t: Task) => !t.doneAt && dueState(t.due) === "today" },
  { id: "next", label: "À venir", has: (t: Task) => !t.doneAt && ["soon", "later"].includes(dueState(t.due)) },
  { id: "none", label: "Sans échéance", has: (t: Task) => !t.doneAt && !t.due },
  { id: "done", label: "Terminées", has: (t: Task) => !!t.doneAt },
];

export function TaskRows({ tasks, entering }: { tasks: Task[]; entering: boolean }) {
  const { state, update, open } = useApi();
  const removeItem = useRemove();
  const remove = (task: Task) => removeItem("tasks", task.id, "Tâche mise à la corbeille.");

  return (
    <ul className="a-tasks">
      {tasks.map((t, i) => {
        const problem = state.problems.find((p) => p.id === t.problemId);
        return (
          <li
            key={t.id}
            data-flip={t.id}
            data-done={!!t.doneAt || undefined}
            className={entering ? "a-in" : undefined}
            style={at(i)}
          >
            <button
              type="button"
              className="a-tick"
              role="checkbox"
              aria-checked={!!t.doneAt}
              aria-label={t.title}
              onClick={() => update((s) => toggleTask(s, t.id))}
            >
              <Icon name="check" size={12} />
            </button>
            <button type="button" className="a-tasks__title a-link" onClick={() => open({ type: "task", id: t.id })}>
              {t.title}
              {(t.status === "doing" || t.status === "blocked") && <span className="a-tag">{STATUSES[t.status]}</span>}
            </button>
            {problem && (
              <button type="button" className="a-tag" onClick={() => open({ type: "problem", id: problem.id })}>
                {problem.title}
              </button>
            )}
            <span className="a-tasks__who">
              <Avatar id={t.assignee} size="sm" /> {member(t.assignee).first}
            </span>
            <span className={`a-prio a-prio--${t.priority}`}>{t.priority}</span>
            <span className={`a-meta a-meta--${t.doneAt ? "later" : dueState(t.due)}`}>
              {t.due ? formatDay(t.due) : "—"}
            </span>
            <button type="button" className="a-iconbtn a-iconbtn--sm" aria-label={`Supprimer : ${t.title}`} onClick={() => remove(t)}>
              <Icon name="close" size={14} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function Tasks() {
  const { state, update, open } = useApi();
  const [filter, setFilter] = useState<"all" | "mine" | "high">("all");
  const [who, setWho] = useState("");
  const [view, setView] = useState<"list" | "board">("list");
  const [byPriority, setByPriority] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const entering = useEntering();
  const me = state.settings.me;
  const openTasks = state.tasks.filter((t) => !t.doneAt);

  const tests = {
    all: () => true,
    mine: (t: Task) => t.assignee === me,
    high: (t: Task) => t.priority === "haute",
  };
  const found = state.tasks
    .filter((t) => tests[filter](t) && (!who || t.assignee === who))
    .sort((a, b) =>
      byPriority
        ? PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority)
        : (a.due || "9999").localeCompare(b.due || "9999"),
    );
  useFlip(list, found.map((t) => t.id + t.doneAt).join() + view);

  const weekDone = state.tasks.filter((t) => t.doneAt && t.doneAt.slice(0, 10) >= day(-6)).length;
  const figures: { icon: IconName; label: string; value: number }[] = [
    { icon: "flag", label: "En retard", value: openTasks.filter((t) => dueState(t.due) === "late").length },
    { icon: "calendar", label: "Aujourd'hui", value: openTasks.filter((t) => dueState(t.due) === "today").length },
    { icon: "activity", label: "7 jours", value: openTasks.filter((t) => t.due && t.due <= day(7)).length },
  ];

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title")).trim();
    if (!title) return (form.elements.namedItem("title") as HTMLInputElement).focus();
    const task: Task = {
      id: uid(),
      title,
      problemId: "",
      project: "",
      assignee: String(data.get("assignee")),
      priority: String(data.get("priority")) as Priority,
      due: day(),
      doneAt: "",
      description: "",
      status: "todo",
      milestoneId: "",
    };
    update((s) => ({ ...s, tasks: [...s.tasks, task] }));
    (form.elements.namedItem("title") as HTMLInputElement).value = "";
  };

  // En liste, les tâches sont rangées par échéance ; en colonnes, par état.
  const groups = (
    view === "list"
      ? GROUPS.map((g) => ({ ...g, tasks: found.filter(g.has) }))
      : (Object.keys(STATUSES) as Status[]).map((k) => ({ id: k, label: STATUSES[k], tasks: found.filter((t) => t.status === k) }))
  ).filter((g) => g.tasks.length);

  return (
    <>
      <TopActions>
        <button type="button" className="a-tbtn" aria-pressed={byPriority} onClick={() => setByPriority(!byPriority)}>
          <Icon name="sort" /> <span>Tri : {byPriority ? "priorité" : "échéance"}</span>
        </button>
        <button type="button" className="a-btn" onClick={() => open({ type: "new-task" })}>
          <Icon name="plus" size={16} /> <span>Nouvelle tâche</span>
        </button>
      </TopActions>

      <div className="a-band a-band--side">
        <div>
          <p className="a-eyebrow a-in" style={at(0)}>
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 tabIndex={-1} className="a-in" style={at(1)}>
            Tâches
          </h1>
          <p className="a-in" style={at(2)}>
            {openTasks.length} en cours, sur {state.tasks.length} au total
          </p>
        </div>
        {figures.map((f, i) => (
          <div key={f.label} className="a-kpi a-in" style={at(i + 2)}>
            <p>
              <Icon name={f.icon} size={15} /> {f.label}
            </p>
            <strong>
              <Count value={f.value} />
            </strong>
          </div>
        ))}
        <div className="a-kpi a-in" style={at(5)}>
          <p>
            <Icon name="check" size={15} /> Terminées en 7 jours
          </p>
          <div className="a-row">
            <Ring value={weekDone / Math.max(1, weekDone + openTasks.length)} />
            <strong>
              <Count value={weekDone} />
            </strong>
          </div>
        </div>
      </div>

      <div className="a-toolbar a-in" style={at(3)}>
        <div className="a-chips">
          {(
            [
              ["all", "Toutes"],
              ["mine", "Les miennes"],
              ["high", "Priorité haute"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span>{openTasks.filter(tests[id]).length}</span>
            </button>
          ))}
          <select className="a-input a-input--chip" aria-label="Personne" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">Toute l'équipe</option>
            {MEMBERS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.first}
              </option>
            ))}
          </select>
        </div>
        <div className="a-seg">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
            Liste
          </button>
          <button type="button" aria-pressed={view === "board"} onClick={() => setView("board")}>
            Colonnes
          </button>
        </div>
      </div>

      <form className="a-quick a-in" style={at(4)} onSubmit={add}>
        <Icon name="plus" size={16} />
        <input name="title" aria-label="Nouvelle tâche pour aujourd'hui" placeholder="Ajouter une tâche pour aujourd'hui…" maxLength={120} />
        <select className="a-input" name="assignee" aria-label="Personne" key={me} defaultValue={me}>
          {MEMBERS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.first}
            </option>
          ))}
        </select>
        <select className="a-input" name="priority" aria-label="Priorité" defaultValue="moyenne">
          {PRIORITIES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <button type="submit" className="a-btn a-btn--sm">
          Ajouter
        </button>
      </form>

      <div ref={list} className={view === "board" ? "a-columns" : "a-groups"}>
        {groups.map((g, i) => (
          <section key={g.id} className={`a-panel a-group a-group--${g.id} a-in`} style={at(i + 5)}>
            <header>
              <h2>{g.label}</h2>
              <small>{g.tasks.length}</small>
            </header>
            <TaskRows tasks={g.tasks} entering={entering} />
          </section>
        ))}
        {!groups.length && <Empty title="Aucune tâche.">Ajoutez-en une ci-dessus.</Empty>}
      </div>
    </>
  );
}
