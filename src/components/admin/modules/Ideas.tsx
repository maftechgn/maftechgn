"use client";

import { useApi } from "../api";
import { IDEA_STATUSES, member, removal, restored, stamp, uid, type Idea, type IdeaStatus } from "../data";
import { Empty, at } from "../ui";
import { Head, RemoveButton, submitted, useRemove } from "./shared";

export function Ideas() {
  const { state, update, go, toast } = useApi();
  const remove = useRemove();
  const me = state.settings.me;
  const votes = (id: string) => state.votes.filter((v) => v.idea === id);
  const ideas = [...state.ideas].sort(
    (a, b) => Number(a.status === "ecartee") - Number(b.status === "ecartee") || votes(b.id).length - votes(a.id).length,
  );

  const add = submitted("title", (get) =>
    update((s) => ({
      ...s,
      ideas: [
        { id: uid(), title: get("title"), details: get("details"), author: me, status: "nouvelle", project: "", createdAt: stamp() },
        ...s.ideas,
      ],
    })),
  );

  const vote = (idea: Idea) =>
    update((s) => {
      // Un vote retiré n'est pas effacé : revoter le reprend.
      const id = `${idea.id}:${me}`;
      if (s.votes.some((v) => v.id === id)) return removal(s, "votes", id);
      if (s.trash.some((t) => t.key === "votes" && t.item.id === id)) return restored(s, "votes", id);
      return { ...s, votes: [...s.votes, { id, idea: idea.id, member: me }] };
    });

  const set = (id: string, change: Partial<Idea>) =>
    update((s) => ({ ...s, ideas: s.ideas.map((i) => (i.id === id ? { ...i, ...change } : i)) }));

  const toProject = (idea: Idea) => {
    const id = uid();
    update((s) => ({
      ...s,
      projects: [
        ...s.projects,
        { id, name: idea.title.slice(0, 80), goal: idea.details.slice(0, 200), status: "idee", owner: me, start: "", due: "", position: s.projects.length },
      ],
      ideas: s.ideas.map((i) => (i.id === idea.id ? { ...i, status: "retenue", project: id } : i)),
    }));
    go(`projets/${id}`);
  };

  const toTask = (idea: Idea) => {
    update((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        {
          id: uid(), title: idea.title, description: idea.details, status: "todo", priority: "moyenne",
          assignee: me, due: "", doneAt: "", problemId: "", project: idea.project, milestoneId: "",
        },
      ],
      ideas: s.ideas.map((i) => (i.id === idea.id ? { ...i, status: "retenue" } : i)),
    }));
    toast("Tâche créée à partir de l'idée.");
  };

  return (
    <>
      <Head title="Idées" eyebrow="La boîte à idées">
        Chacun propose, l'équipe vote. Une idée retenue devient un projet ou une tâche.
      </Head>
      <div className="a-page">
        <form className="a-panel a-inline a-in" style={at(3)} onSubmit={add}>
          <label className="a-field a-field--wide">
            Votre idée
            <input className="a-input" name="title" maxLength={120} />
          </label>
          <label className="a-field a-field--wide">
            En deux mots
            <input className="a-input" name="details" maxLength={500} />
          </label>
          <button type="submit" className="a-btn">
            Proposer
          </button>
        </form>

        <div className="a-cards">
          {ideas.map((idea, i) => {
            const own = votes(idea.id);
            return (
              <article key={idea.id} className="a-panel a-in" style={at(i + 4)}>
                <h2>{idea.title}</h2>
                {idea.details && <p>{idea.details}</p>}
                <p className="a-muted">
                  Proposée par {member(idea.author).first}
                  {own.length > 0 && ` · pour : ${own.map((v) => member(v.member).first).join(", ")}`}
                </p>
                <div className="a-inline">
                  <button type="button" className="a-btn a-btn--ghost a-btn--sm" aria-pressed={own.some((v) => v.member === me)} onClick={() => vote(idea)}>
                    {own.some((v) => v.member === me) ? "Je retire ma voix" : "Je vote pour"} · {own.length}
                  </button>
                  <select className="a-input" aria-label="État de l'idée" value={idea.status} onChange={(e) => set(idea.id, { status: e.target.value as IdeaStatus })}>
                    {Object.entries(IDEA_STATUSES).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <RemoveButton label={`Supprimer : ${idea.title}`} onClick={() => remove("ideas", idea.id, "Idée mise à la corbeille.")} />
                </div>
                <div className="a-inline">
                  {idea.project ? (
                    <button type="button" className="a-link" onClick={() => go(`projets/${idea.project}`)}>
                      Voir le projet
                    </button>
                  ) : (
                    <button type="button" className="a-link" onClick={() => toProject(idea)}>
                      En faire un projet
                    </button>
                  )}
                  <button type="button" className="a-link" onClick={() => toTask(idea)}>
                    En faire une tâche
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {!ideas.length && <Empty title="Aucune idée pour l'instant." />}
      </div>
    </>
  );
}
