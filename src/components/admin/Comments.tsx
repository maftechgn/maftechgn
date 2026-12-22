"use client";

import { useState, type FormEvent } from "react";
import { useApi } from "./api";
import { formatDay, logged, member, stamp, uid } from "./data";

/** Notes d'un problème ou commentaires d'une tâche, avec leur auteur. */
export function Comments({ problemId = "", taskId = "" }: { problemId?: string; taskId?: string }) {
  const { state, update } = useApi();
  const [body, setBody] = useState("");
  const list = state.comments.filter((c) => (problemId ? c.problemId === problemId : c.taskId === taskId));

  const add = (e: FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    update((s) => {
      const next = {
        ...s,
        comments: [...s.comments, { id: uid(), problemId, taskId, author: s.settings.me, body: text, createdAt: stamp() }],
      };
      return problemId ? logged(next, "note", text, problemId) : next;
    });
    setBody("");
  };

  return (
    <>
      <h3>{problemId ? "Notes" : "Commentaires"}</h3>
      <ul className="a-notes">
        {list.map((c) => (
          <li key={c.id}>
            {c.body}
            <small className="a-muted">
              {" "}
              · {member(c.author).first}, {formatDay(c.createdAt)}
            </small>
          </li>
        ))}
      </ul>
      <form className="a-row" onSubmit={add}>
        <input className="a-input" aria-label="Nouvelle note" placeholder="Écrire…" maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} />
        <button type="submit" className="a-btn a-btn--ghost">
          Noter
        </button>
      </form>
    </>
  );
}
