"use client";

import { useEffect, useState, type FormEvent } from "react";
import { products, sectors } from "@/content/site";
import { parseProblemMessage } from "@/lib/message";
import { useApi, type SheetRequest } from "./api";
import { KINDS, MEMBERS, PRIORITIES, STAGES, day, logged, member, uid, type Kind, type Priority, type Problem, type Stage } from "./data";
import { MemberProfile } from "./Pages";
import { TaskRows } from "./Tasks";
import { Icon, Sheet, SheetHead, at, type IconName } from "./ui";

const Members = () =>
  MEMBERS.map((m) => (
    <option key={m.id} value={m.id}>
      {m.name}
    </option>
  ));

const value = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? "").trim();

/** Signale le premier champ obligatoire vide. */
function missing(form: HTMLFormElement, names: string[], report: (name: string) => void) {
  const first = names.find((n) => !value(form, n));
  report(first ?? "");
  if (first) (form.elements.namedItem(first) as HTMLElement).focus();
  return !!first;
}

function NewProblem({ close }: { close: () => void }) {
  const { state, update, toast } = useApi();
  const [error, setError] = useState("");
  const [pasted, setPasted] = useState("");

  const fill = (form: HTMLFormElement, text: string) => {
    const found = parseProblemMessage(text);
    setPasted(!text.trim() ? "" : found ? "Champs remplis depuis le message." : "Message non reconnu : remplissez à la main.");
    if (!found) return;
    const put = (name: string, v: string) => {
      if (v) (form.elements.namedItem(name) as HTMLInputElement).value = v;
    };
    put("title", found.title.slice(0, 90));
    put("details", found.details);
    put("place", found.place);
    put("author", found.name);
    if (sectors.includes(found.sector)) put("sector", found.sector);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (missing(form, ["title", "details"], setError)) return;
    const problem: Problem = {
      id: uid(),
      title: value(form, "title"),
      details: value(form, "details"),
      sector: value(form, "sector"),
      place: value(form, "place"),
      author: value(form, "author"),
      stage: "recu",
      votes: 1,
      due: value(form, "due"),
      owner: value(form, "owner"),
      project: value(form, "project"),
      notes: [],
      createdAt: `${day()}T${new Date().toTimeString().slice(0, 5)}`,
    };
    update((s) => logged({ ...s, problems: [problem, ...s.problems] }, "nouveau", `Nouveau problème : ${problem.title}.`, problem.id));
    toast("Problème ajouté dans la première colonne.");
    close();
  };

  return (
    <form onSubmit={submit} noValidate>
      <SheetHead title="Ajouter un problème" close={close} />
      <div className="a-sheet__body">
        <label className="a-field">
          Message reçu par WhatsApp ou par e-mail (facultatif)
          <textarea
            className="a-input"
            rows={3}
            placeholder="Collez-le ici pour remplir les champs"
            onChange={(e) => fill(e.target.form!, e.target.value)}
          />
          <small role="status">{pasted}</small>
        </label>
        <label className="a-field">
          Le problème
          <input className="a-input" name="title" maxLength={90} aria-invalid={error === "title" || undefined} />
          {error === "title" && <small className="a-error">Décrivez le problème en quelques mots.</small>}
        </label>
        <label className="a-field">
          Ce qui se passe
          <textarea className="a-input" name="details" rows={3} maxLength={900} aria-invalid={error === "details" || undefined} />
          {error === "details" && <small className="a-error">Racontez ce qui se passe, même en une phrase.</small>}
        </label>
        <div className="a-pair">
          <label className="a-field">
            Secteur
            <select className="a-input" name="sector">
              {sectors.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="a-field">
            Commune ou ville
            <input className="a-input" name="place" maxLength={60} />
          </label>
          <label className="a-field">
            Signalé par
            <input className="a-input" name="author" maxLength={60} />
          </label>
          <label className="a-field">
            Échéance
            <input className="a-input" type="date" name="due" />
          </label>
          <label className="a-field">
            Suivi par
            <select className="a-input" name="owner" defaultValue={state.settings.me}>
              <Members />
            </select>
          </label>
          <label className="a-field">
            Projet
            <select className="a-input" name="project">
              <option value="">Aucun</option>
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <footer className="a-sheet__foot">
        <button type="button" className="a-btn a-btn--ghost" onClick={close}>
          Annuler
        </button>
        <button type="submit" className="a-btn">
          Ajouter
        </button>
      </footer>
    </form>
  );
}

function ProblemSheet({ id, close }: { id: string; close: () => void }) {
  const { state, update, toast } = useApi();
  const [note, setNote] = useState("");
  const [task, setTask] = useState("");
  const problem = state.problems.find((p) => p.id === id);
  if (!problem) return null;

  const set = (change: Partial<Problem>) =>
    update((s) => ({ ...s, problems: s.problems.map((p) => (p.id === id ? { ...p, ...change } : p)) }));

  const moveTo = (stage: Stage) =>
    update((s) =>
      logged(
        { ...s, problems: s.problems.map((p) => (p.id === id ? { ...p, stage } : p)) },
        "etape",
        `« ${problem.title} » passe à l'étape ${s.settings.stageNames[stage]}.`,
        id,
      ),
    );

  const remove = () => {
    const before = state;
    update((s) => ({ ...s, problems: s.problems.filter((p) => p.id !== id) }));
    toast("Problème supprimé.", () => update((s) => ({ ...s, problems: before.problems })));
    close();
  };

  const addNote = (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    update((s) =>
      logged(
        { ...s, problems: s.problems.map((p) => (p.id === id ? { ...p, notes: [...p.notes, note.trim()] } : p)) },
        "note",
        note.trim(),
        id,
      ),
    );
    setNote("");
  };

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;
    update((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        {
          id: uid(),
          title: task.trim(),
          problemId: id,
          project: problem.project,
          assignee: problem.owner,
          priority: "moyenne",
          due: problem.due,
          doneAt: "",
        },
      ],
    }));
    setTask("");
  };

  return (
    <>
      <SheetHead title="Fiche du problème" close={close} />
      <div className="a-sheet__body">
        <label className="a-field">
          Titre
          <input className="a-input" value={problem.title} maxLength={90} onChange={(e) => set({ title: e.target.value })} />
        </label>
        <label className="a-field">
          Ce qui se passe
          <textarea className="a-input" rows={3} value={problem.details} onChange={(e) => set({ details: e.target.value })} />
        </label>
        {problem.author && <p className="a-muted">Signalé par {problem.author}</p>}
        <div className="a-row">
          <strong>{problem.votes} avis</strong>
          <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => set({ votes: problem.votes + 1 })}>
            <Icon name="plus" size={14} /> Ajouter un avis
          </button>
        </div>
        <div className="a-pair">
          <label className="a-field">
            Étape
            <select className="a-input" value={problem.stage} onChange={(e) => moveTo(e.target.value as Stage)}>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {state.settings.stageNames[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="a-field">
            Secteur
            <select className="a-input" value={problem.sector} onChange={(e) => set({ sector: e.target.value })}>
              {sectors.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="a-field">
            Commune ou ville
            <input className="a-input" value={problem.place} onChange={(e) => set({ place: e.target.value })} />
          </label>
          <label className="a-field">
            Échéance
            <input className="a-input" type="date" value={problem.due} onChange={(e) => set({ due: e.target.value })} />
          </label>
          <label className="a-field">
            Suivi par
            <select className="a-input" value={problem.owner} onChange={(e) => set({ owner: e.target.value })}>
              <Members />
            </select>
          </label>
          <label className="a-field">
            Projet
            <select className="a-input" value={problem.project} onChange={(e) => set({ project: e.target.value })}>
              <option value="">Aucun</option>
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <h3>Tâches liées</h3>
        <TaskRows tasks={state.tasks.filter((t) => t.problemId === id)} entering={false} />
        <form className="a-row" onSubmit={addTask}>
          <input className="a-input" aria-label="Nouvelle tâche liée" placeholder={`Tâche pour ${member(problem.owner).first}…`} value={task} onChange={(e) => setTask(e.target.value)} />
          <button type="submit" className="a-btn a-btn--ghost">
            Ajouter
          </button>
        </form>

        <h3>Notes</h3>
        <ul className="a-notes">
          {problem.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
        <form className="a-row" onSubmit={addNote}>
          <input className="a-input" aria-label="Nouvelle note" placeholder="Ajouter une note…" value={note} onChange={(e) => setNote(e.target.value)} />
          <button type="submit" className="a-btn a-btn--ghost">
            Noter
          </button>
        </form>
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

function NewTask({ problemId = "", close }: { problemId?: string; close: () => void }) {
  const { state, update, toast } = useApi();
  const [error, setError] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (missing(form, ["title"], setError)) return;
    const linked = state.problems.find((p) => p.id === value(form, "problem"));
    update((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        {
          id: uid(),
          title: value(form, "title"),
          problemId: linked?.id ?? "",
          project: linked?.project ?? "",
          assignee: value(form, "assignee"),
          priority: value(form, "priority") as Priority,
          due: value(form, "due"),
          doneAt: "",
        },
      ],
    }));
    toast("Tâche ajoutée.");
    close();
  };
  return (
    <form onSubmit={submit} noValidate>
      <SheetHead title="Nouvelle tâche" close={close} />
      <div className="a-sheet__body">
        <label className="a-field">
          À faire
          <input className="a-input" name="title" maxLength={120} aria-invalid={!!error || undefined} />
          {error && <small className="a-error">Écrivez ce qu'il faut faire.</small>}
        </label>
        <label className="a-field">
          Problème lié
          <select className="a-input" name="problem" defaultValue={problemId}>
            <option value="">Aucun</option>
            {state.problems.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <div className="a-pair">
          <label className="a-field">
            Personne
            <select className="a-input" name="assignee" defaultValue={state.settings.me}>
              <Members />
            </select>
          </label>
          <label className="a-field">
            Priorité
            <select className="a-input" name="priority" defaultValue="moyenne">
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="a-field">
            Échéance
            <input className="a-input" type="date" name="due" defaultValue={day()} />
          </label>
        </div>
      </div>
      <footer className="a-sheet__foot">
        <button type="button" className="a-btn a-btn--ghost" onClick={close}>
          Annuler
        </button>
        <button type="submit" className="a-btn">
          Ajouter
        </button>
      </footer>
    </form>
  );
}

function NewActivity({ close }: { close: () => void }) {
  const { update, toast } = useApi();
  const [error, setError] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (missing(form, ["text"], setError)) return;
    update((s) => logged(s, value(form, "kind") as Kind, value(form, "text")));
    toast("Activité notée.");
    close();
  };
  return (
    <form onSubmit={submit} noValidate>
      <SheetHead title="Noter une activité" close={close} />
      <div className="a-sheet__body">
        <label className="a-field">
          Type
          <select className="a-input" name="kind">
            {(["appel", "email", "reunion", "note"] as const).map((k) => (
              <option key={k} value={k}>
                {KINDS[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="a-field">
          Ce qui s'est passé
          <textarea className="a-input" name="text" rows={3} maxLength={300} aria-invalid={!!error || undefined} />
          {error && <small className="a-error">Écrivez quelques mots.</small>}
        </label>
      </div>
      <footer className="a-sheet__foot">
        <button type="button" className="a-btn a-btn--ghost" onClick={close}>
          Annuler
        </button>
        <button type="submit" className="a-btn">
          Enregistrer
        </button>
      </footer>
    </form>
  );
}

type Command = { group: string; label: string; icon: IconName; run: () => void };

/** Recherche et commandes (Ctrl + K). */
function Palette({ close }: { close: () => void }) {
  const { state, go, open, toggleTheme } = useApi();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  // La palette se ferme avant que la commande n'ouvre autre chose.
  const then = (fn: () => void) => () => {
    close();
    setTimeout(fn, 240);
  };
  const page = (label: string, path: string, icon: IconName): Command => ({ group: "Pages", label, icon, run: then(() => go(path)) });

  const commands: Command[] = [
    page("Tableau de bord", "tableau", "home"),
    page("Tâches", "taches", "tasks"),
    page("Activité", "activite", "activity"),
    page("Problèmes", "problemes", "board"),
    page("Équipe", "equipe", "team"),
    page("Réglages", "reglages", "settings"),
    ...products.map((p) => page(p.name, `projets/${p.slug}`, "project")),
    { group: "Actions", label: "Ajouter un problème", icon: "plus", run: then(() => open({ type: "new-problem" })) },
    { group: "Actions", label: "Nouvelle tâche", icon: "plus", run: then(() => open({ type: "new-task" })) },
    { group: "Actions", label: "Changer de thème", icon: "moon", run: then(() => toggleTheme()) },
    ...state.problems.map(
      (p): Command => ({ group: "Problèmes", label: p.title, icon: "note", run: then(() => open({ type: "problem", id: p.id })) }),
    ),
    ...MEMBERS.map(
      (m): Command => ({ group: "Personnes", label: m.name, icon: "user", run: then(() => open({ type: "member", id: m.id })) }),
    ),
  ];

  const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const found = commands.filter((c) => plain(c.label).includes(plain(query.trim()))).slice(0, query ? 14 : 12);
  const active = Math.min(index, found.length - 1);

  useEffect(() => {
    document.getElementById(`a-cmd-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <>
      <div className="a-palette__find">
        <Icon name="search" />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="a-cmds"
          aria-activedescendant={found.length ? `a-cmd-${active}` : undefined}
          aria-label="Chercher un problème, une page, une personne"
          placeholder="Chercher un problème, une page, une personne…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setIndex((active + 1) % Math.max(1, found.length));
            else if (e.key === "ArrowUp") setIndex((active - 1 + found.length) % Math.max(1, found.length));
            else if (e.key === "Enter") found[active]?.run();
            else return;
            e.preventDefault();
          }}
        />
        <kbd>Échap</kbd>
      </div>
      <ul className="a-palette__list" id="a-cmds" role="listbox">
        {found.map((c, i) => (
          <li key={c.group + c.label + i} role="presentation" className="a-in" style={at(i / 2)}>
            {c.group !== found[i - 1]?.group && <p>{c.group}</p>}
            <button
              type="button"
              id={`a-cmd-${i}`}
              role="option"
              aria-selected={i === active}
              onPointerMove={() => setIndex(i)}
              onClick={c.run}
            >
              <Icon name={c.icon} size={16} /> {c.label}
            </button>
          </li>
        ))}
        {!found.length && <li className="a-muted">Aucun résultat.</li>}
      </ul>
    </>
  );
}

export function Sheets({ request, onClose }: { request: SheetRequest; onClose: () => void }) {
  const kind = request.type === "problem" || request.type === "member" ? "drawer" : request.type === "palette" ? "palette" : "modal";
  const label = {
    problem: "Fiche du problème",
    "new-problem": "Ajouter un problème",
    "new-task": "Nouvelle tâche",
    "new-activity": "Noter une activité",
    member: "Profil",
    palette: "Recherche",
  }[request.type];

  return (
    <Sheet kind={kind} label={label} onClose={onClose}>
      {(close) => {
        switch (request.type) {
          case "problem":
            return <ProblemSheet id={request.id} close={close} />;
          case "new-problem":
            return <NewProblem close={close} />;
          case "new-task":
            return <NewTask problemId={request.problemId} close={close} />;
          case "new-activity":
            return <NewActivity close={close} />;
          case "member":
            return (
              <>
                <SheetHead title="Profil" close={close} />
                <div className="a-sheet__body">
                  <MemberProfile id={request.id} />
                </div>
              </>
            );
          case "palette":
            return <Palette close={close} />;
        }
      }}
    </Sheet>
  );
}
