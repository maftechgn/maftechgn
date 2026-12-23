"use client";

import { useState } from "react";
import { useApi } from "./api";
import { PRIORITIES, STATUSES, setStatus, type Priority, type Status, type Task } from "./data";
import { Comments } from "./Comments";
import { MemberOptions, ProjectOptions, useRemove } from "./modules/shared";
import { SheetHead } from "./ui";

/** Fiche d'une tâche : tout ce qui se modifie après sa création. */
export function TaskSheet({ id, close }: { id: string; close: () => void }) {
  const { state, update } = useApi();
  const removeItem = useRemove();
  const [title, setTitle] = useState<string | null>(null);
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return null;

  const set = (change: Partial<Task>) =>
    update((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...change } : t)) }));
  // Les jalons d'un projet à la corbeille ne sont pas proposés.
  const alive = state.projects.some((p) => p.id === task.project);
  const steps = state.milestones.filter((m) => alive && m.project === task.project);

  const remove = () => {
    removeItem("tasks", id, "Tâche mise à la corbeille.");
    close();
  };

  return (
    <>
      <SheetHead title="Tâche" close={close} />
      <div className="a-sheet__body">
        <label className="a-field">
          À faire
          <input
            className="a-input"
            maxLength={120}
            value={title ?? task.title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (e.target.value.trim()) set({ title: e.target.value });
            }}
            onBlur={() => setTitle(null)}
          />
        </label>
        <label className="a-field">
          Détails
          <textarea className="a-input" rows={4} maxLength={2000} value={task.description} onChange={(e) => set({ description: e.target.value })} />
        </label>
        <div className="a-pair">
          <label className="a-field">
            État
            <select className="a-input" value={task.status} onChange={(e) => update((s) => setStatus(s, id, e.target.value as Status))}>
              {Object.entries(STATUSES).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="a-field">
            Priorité
            <select className="a-input" value={task.priority} onChange={(e) => set({ priority: e.target.value as Priority })}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="a-field">
            Personne
            <select className="a-input" value={task.assignee} onChange={(e) => set({ assignee: e.target.value })}>
              <MemberOptions />
            </select>
          </label>
          <label className="a-field">
            Échéance
            <input className="a-input" type="date" value={task.due} onChange={(e) => set({ due: e.target.value })} />
          </label>
          <label className="a-field">
            Projet
            <select className="a-input" value={task.project} onChange={(e) => set({ project: e.target.value, milestoneId: "" })}>
              <ProjectOptions />
            </select>
          </label>
          <label className="a-field">
            Jalon
            <select className="a-input" value={task.milestoneId} onChange={(e) => set({ milestoneId: e.target.value })}>
              <option value="">Aucun</option>
              {steps.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Comments taskId={id} />
      </div>
      <footer className="a-sheet__foot">
        <button type="button" className="a-btn a-btn--ghost a-btn--warn" onClick={remove}>
          Supprimer
        </button>
        <button type="button" className="a-btn" onClick={close}>
          Terminé
        </button>
      </footer>
    </>
  );
}
