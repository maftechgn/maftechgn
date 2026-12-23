// Modèle de la page d'administration et calculs sans effet de bord.
// Les données viennent de Supabase (voir store.ts), ou du navigateur en mode démonstration.

export const STAGES = ["recu", "etude", "construction", "ligne"] as const;
export type Stage = (typeof STAGES)[number];

export const PRIORITIES = ["basse", "moyenne", "haute"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const KINDS = {
  appel: "Appel",
  email: "E-mail",
  reunion: "Réunion",
  note: "Note",
  etape: "Étape",
  tache: "Tâche",
  nouveau: "Nouveau problème",
} as const;
export type Kind = keyof typeof KINDS;

export type Member = { id: string; name: string; first: string; initials: string; role: string; position: number };

/** Membres de l'équipe. Remplacés par ceux de la base au chargement. */
export let MEMBERS: Member[] = [
  { id: "mohamed", name: "Mohamed Hafi Conté", first: "Mohamed", initials: "MC", role: "Cofondateur", position: 0 },
  { id: "alhassana", name: "Alhassana Camara", first: "Alhassana", initials: "AC", role: "Cofondateur, développeur full stack et mobile", position: 1 },
  { id: "aboubacar", name: "Aboubacar Fabou Camara", first: "Aboubacar", initials: "AF", role: "Cofondateur", position: 2 },
];

export function setMembers(list: Member[]) {
  if (list.length) MEMBERS = list;
}

const NOBODY: Member = { id: "", name: "Personne", first: "Personne", initials: "–", role: "", position: 0 };
export const member = (id: string) => MEMBERS.find((m) => m.id === id) ?? NOBODY;

export type Problem = {
  id: string;
  title: string;
  details: string;
  sector: string;
  place: string;
  author: string;
  stage: Stage;
  votes: number;
  due: string;
  owner: string;
  project: string;
  position: number;
  source: "equipe" | "site";
  createdAt: string;
};

export const STATUSES = { todo: "À faire", doing: "En cours", blocked: "Bloquée", done: "Terminée" } as const;
export type Status = keyof typeof STATUSES;

export type Task = {
  id: string;
  title: string;
  problemId: string;
  project: string;
  assignee: string;
  priority: Priority;
  due: string;
  doneAt: string;
  description: string;
  status: Status;
  milestoneId: string;
};

export const PROJECT_STATUSES = { idee: "Idée", actif: "Actif", pause: "En pause", termine: "Terminé" } as const;
export type ProjectStatus = keyof typeof PROJECT_STATUSES;
export type Project = { id: string; name: string; goal: string; status: ProjectStatus; owner: string; start: string; due: string; position: number };
export type Milestone = { id: string; project: string; title: string; due: string; doneAt: string };

export const EVENT_KINDS = { reunion: "Réunion", appel: "Appel", visite: "Visite", autre: "Autre" } as const;
export type EventKind = keyof typeof EVENT_KINDS;
export type Planned = { id: string; title: string; kind: EventKind; day: string; hour: string; owner: string; project: string; doneAt: string };

export const IDEA_STATUSES = { nouvelle: "Nouvelle", retenue: "Retenue", ecartee: "Écartée" } as const;
export type IdeaStatus = keyof typeof IDEA_STATUSES;
export type Idea = { id: string; title: string; details: string; author: string; status: IdeaStatus; project: string; createdAt: string };
export type Vote = { id: string; idea: string; member: string };
export type Comment = { id: string; problemId: string; taskId: string; author: string; body: string; createdAt: string };

export const CONTENT_KINDS = { solution: "Solutions", service: "Services", member: "Profils publics" } as const;
export type ContentKind = keyof typeof CONTENT_KINDS;
export type Content = {
  id: string;
  kind: ContentKind;
  slug: string;
  position: number;
  draft: Record<string, unknown>;
  published: Record<string, unknown> | null;
};

export type Activity = { id: string; kind: Kind; text: string; member: string; problemId: string; at: string };

export type Settings = {
  theme: "light" | "dark";
  density: "comfortable" | "compact";
  me: string;
  space: string;
  stageNames: Record<Stage, string>;
};

export type Message = { id: string; name: string; contact: string; body: string; doneAt: string; createdAt: string };

export type State = {
  demo: boolean;
  problems: Problem[];
  tasks: Task[];
  activity: Activity[];
  settings: Settings;
  members: Member[];
  projects: Project[];
  milestones: Milestone[];
  events: Planned[];
  ideas: Idea[];
  votes: Vote[];
  comments: Comment[];
  content: Content[];
  messages: Message[];
};

export const uid = () => crypto.randomUUID();

export const stamp = () => `${day()}T${new Date().toTimeString().slice(0, 5)}`;

/** Date locale au format AAAA-MM-JJ, décalée de `offset` jours. */
export function day(offset = 0, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export const parseDay = (s: string) => new Date(`${s.slice(0, 10)}T00:00:00`);

export function formatDay(s: string): string {
  return parseDay(s).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export type Due = "late" | "today" | "soon" | "later" | "none";

export function dueState(due: string, today = day()): Due {
  if (!due) return "none";
  if (due < today) return "late";
  if (due === today) return "today";
  return due <= day(3, parseDay(today)) ? "soon" : "later";
}

/** Nombre de problèmes reçus chaque jour, du lundi au dimanche, cette semaine et la précédente. */
export function weekCounts(problems: Problem[], now = new Date()) {
  const monday = -((now.getDay() + 6) % 7);
  const count = (offset: number) => problems.filter((p) => p.createdAt.slice(0, 10) === day(offset, now)).length;
  return ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((label, i) => ({
    label,
    current: count(monday + i),
    previous: count(monday + i - 7),
  }));
}

/** Problèmes reçus par mois sur les `months` derniers mois, le plus ancien d'abord. */
export function monthCounts(problems: Problem[], months: number, now = new Date()) {
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const key = day(0, d).slice(0, 7);
    return {
      label: d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", ""),
      value: problems.filter((p) => p.createdAt.startsWith(key)).length,
    };
  });
}

/** Place le problème `id` dans l'étape `stage`, avant `beforeId` (à la fin si vide). */
export function moveProblem(list: Problem[], id: string, stage: Stage, beforeId = ""): Problem[] {
  const item = list.find((p) => p.id === id);
  if (!item || id === beforeId) return list;
  const rest = list.filter((p) => p.id !== id);
  const at = rest.findIndex((p) => p.id === beforeId);
  rest.splice(at < 0 ? rest.length : at, 0, { ...item, stage });
  return rest;
}

/** Ajoute une ligne au journal, en tête. */
export function logged(s: State, kind: Kind, text: string, problemId = "", by = s.settings.me): State {
  const entry = { id: uid(), kind, text, member: by, problemId, at: stamp() };
  return { ...s, activity: [entry, ...s.activity] };
}

/** Change l'état d'une tâche, et note sa fin dans le journal. */
export function setStatus(s: State, id: string, status: Status): State {
  const task = s.tasks.find((t) => t.id === id);
  if (!task || task.status === status) return s;
  const doneAt = status === "done" ? stamp() : "";
  const next = { ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, status, doneAt } : t)) };
  return doneAt ? logged(next, "tache", `Tâche terminée : ${task.title}.`, task.problemId) : next;
}

/** Coche ou décoche une tâche. */
export const toggleTask = (s: State, id: string): State =>
  setStatus(s, id, s.tasks.find((t) => t.id === id)?.doneAt ? "todo" : "done");

/** Supprime un élément et rend de quoi le remettre, sans toucher au travail fait entre-temps. */
export function removal<K extends "tasks" | "problems" | "events" | "ideas" | "milestones" | "projects" | "content" | "messages">(
  s: State,
  key: K,
  id: string,
): { next: State; restore: (s: State) => State } {
  const gone = <T extends { id: string }>(list: T[], test: (x: T) => boolean) => ({
    kept: list.filter((x) => !test(x)),
    lost: list.filter(test),
  });
  const item = gone(s[key] as { id: string }[], (x) => x.id === id);
  let next = { ...s, [key]: item.kept } as State;
  const back: ((s: State) => State)[] = [(n) => ({ ...n, [key]: [...n[key], ...item.lost] }) as State];

  // Ce que la base supprime ou délie en même temps que l'élément.
  const drop = <L extends "comments" | "votes" | "milestones">(list: L, test: (x: State[L][number]) => boolean) => {
    const { kept, lost } = gone(next[list] as State[L][number][], test);
    next = { ...next, [list]: kept };
    back.push((n) => ({ ...n, [list]: [...n[list], ...lost] }));
  };
  const unlink = <L extends "tasks" | "problems" | "events" | "ideas">(list: L, field: keyof State[L][number]) => {
    const ids = new Set(next[list].filter((x) => (x as State[L][number])[field] === id).map((x) => x.id));
    const patch = (n: State, value: string) =>
      ({ ...n, [list]: n[list].map((x) => (ids.has(x.id) ? { ...x, [field]: value } : x)) }) as State;
    next = patch(next, "");
    back.push((n) => patch(n, id));
  };

  if (key === "tasks") drop("comments", (c) => c.taskId === id);
  if (key === "problems") {
    drop("comments", (c) => c.problemId === id);
    unlink("tasks", "problemId");
  }
  if (key === "ideas") drop("votes", (v) => v.idea === id);
  if (key === "milestones") unlink("tasks", "milestoneId");
  if (key === "projects") {
    const steps = new Set(next.milestones.filter((m) => m.project === id).map((m) => m.id));
    const linked = next.tasks.filter((t) => steps.has(t.milestoneId)).map((t) => [t.id, t.milestoneId] as const);
    const relink = new Map(linked);
    next = { ...next, tasks: next.tasks.map((t) => (relink.has(t.id) ? { ...t, milestoneId: "" } : t)) };
    back.push((n) => ({ ...n, tasks: n.tasks.map((t) => (relink.has(t.id) ? { ...t, milestoneId: relink.get(t.id)! } : t)) }));
    drop("milestones", (m) => m.project === id);
    unlink("tasks", "project");
    unlink("problems", "project");
    unlink("events", "project");
    unlink("ideas", "project");
  }
  return { next, restore: (n) => back.reduce((acc, fn) => fn(acc), n) };
}

// ---------------------------------------------------------------------------
// Exemples. Ils sont annoncés comme tels à l'écran et s'effacent dans Réglages.

type Seed = [string, string, string, string, Stage, number, number, number | null, string];

// titre, détail, secteur, lieu, étape, avis, jours depuis la réception, échéance (jours), projet
const SEEDS: Seed[] = [
  ["Trouver un plombier un dimanche", "Une fuite d'eau et personne à appeler près de la maison.", "Services à domicile", "Ratoma", "recu", 14, 0, 6, "myself-connect"],
  ["Suivre les coupures d'électricité", "Les familles ne savent pas quand le courant reviendra dans le quartier.", "Eau et électricité", "Matoto", "recu", 32, 1, 12, ""],
  ["Horaires des taxis-motos la nuit", "Difficile de rentrer après le travail quand les lignes s'arrêtent.", "Transport", "Dixinn", "recu", 8, 3, null, ""],
  ["Prix du riz selon les marchés", "Les prix changent d'un marché à l'autre sans qu'on le sache.", "Commerce", "Madina", "recu", 21, 8, 1, ""],
  ["Réserver un coiffeur sans attendre", "Des heures d'attente au salon les jours de fête.", "Services à domicile", "Kaloum", "recu", 6, 9, null, "myself-connect"],
  ["Résultats d'analyses perdus", "Les patients reviennent plusieurs fois pour un résultat sur papier.", "Santé", "Matam", "etude", 27, 12, -1, "pulse-guinee"],
  ["File d'attente au centre de santé", "On arrive à l'aube sans savoir si l'on sera reçu.", "Santé", "Ratoma", "etude", 41, 24, 2, "pulse-guinee"],
  ["Pièces à fournir pour un passeport", "La liste change selon la personne à qui l'on demande.", "Démarches administratives", "Kaloum", "etude", 19, 40, 9, ""],
  ["Frais de scolarité en retard", "Les parents ne savent pas ce qu'ils doivent encore à l'école.", "Éducation", "Dixinn", "etude", 11, 66, 15, ""],
  ["Stock de la pharmacie du quartier", "Faire trois pharmacies avant de trouver un médicament.", "Santé", "Matoto", "construction", 36, 75, 0, "pulse-guinee"],
  ["Photographe pour un mariage", "Comparer les tarifs et voir des photos avant de choisir.", "Services à domicile", "Ratoma", "construction", 17, 98, 4, "myself-connect"],
  ["Carnet de vaccination des enfants", "Le carnet se perd et les rappels sont oubliés.", "Santé", "Kindia", "construction", 23, 130, 20, "pulse-guinee"],
  ["Trouver un artisan de confiance", "Aucun moyen de connaître le travail d'un menuisier avant.", "Services à domicile", "Matam", "ligne", 29, 168, -20, "myself-connect"],
  ["Rendez-vous chez le dentiste", "Se déplacer juste pour fixer une date.", "Santé", "Kaloum", "ligne", 9, 214, -45, "pulse-guinee"],
  ["Liste des points de lecture", "Les élèves ne savent pas où réviser le soir.", "Éducation", "Ratoma", "ligne", 13, 262, -80, ""],
  ["Réparation de téléphone à domicile", "Rester sans téléphone faute de réparateur proche.", "Services à domicile", "Labé", "ligne", 7, 310, -120, "myself-connect"],
  ["Ordures non ramassées", "Les tas grossissent au bord de la route pendant des jours.", "Autre", "Matoto", "recu", 18, 0, 8, ""],
  ["Payer la facture d'eau à distance", "Une demi-journée perdue au guichet chaque mois.", "Eau et électricité", "Dixinn", "recu", 15, 2, null, ""],
  ["Répétiteur pour les examens", "Les familles cherchent un répétiteur sérieux près de chez elles.", "Éducation", "Ratoma", "recu", 12, 2, 18, "myself-connect"],
  ["Pharmacie de garde la nuit", "Personne ne sait laquelle est ouverte.", "Santé", "Kaloum", "recu", 25, 4, 3, "pulse-guinee"],
  ["Boue sur la route de l'école", "Les enfants arrivent en retard à chaque pluie.", "Transport", "Ratoma", "recu", 5, 5, null, ""],
  ["Acte de naissance introuvable", "Refaire les démarches sans savoir à quel bureau aller.", "Démarches administratives", "Matam", "etude", 16, 6, 11, ""],
  ["Commandes par téléphone des vendeuses", "Les commandes notées de tête sont souvent oubliées.", "Commerce", "Madina", "recu", 9, 6, null, ""],
  ["Panne de groupe électrogène", "Trouver un mécanicien avant que le commerce ne perde sa glace.", "Services à domicile", "Matoto", "recu", 8, 10, null, "myself-connect"],
];

const TASKS: [string, number, string, Priority, number | null, boolean][] = [
  ["Appeler les personnes qui signalent les coupures", 1, "mohamed", "haute", 0, false],
  ["Recueillir dix avis au marché de Madina", 3, "aboubacar", "moyenne", 2, false],
  ["Dessiner l'écran de file d'attente", 6, "alhassana", "haute", -1, false],
  ["Vérifier la liste des pièces à la préfecture", 7, "mohamed", "basse", 5, false],
  ["Brancher la recherche par commune", 10, "alhassana", "haute", 0, false],
  ["Visiter deux pharmacies partenaires possibles", 9, "aboubacar", "moyenne", 1, false],
  ["Préparer l'affiche de présentation", 0, "aboubacar", "basse", null, false],
  ["Écrire le guide de la fiche professionnelle", 10, "mohamed", "moyenne", 9, false],
  ["Faire valider les règles de vaccination", 11, "alhassana", "moyenne", 14, false],
  ["Publier la page des points de lecture", 14, "alhassana", "basse", -3, true],
  ["Répondre au premier message du formulaire", 0, "mohamed", "moyenne", -1, true],
];

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  density: "comfortable",
  me: "alhassana",
  space: "MAF TECH",
  stageNames: { recu: "Reçus", etude: "À l'étude", construction: "En construction", ligne: "En ligne" },
};

export function emptyState(settings: Settings = DEFAULT_SETTINGS): State {
  return {
    demo: false, problems: [], tasks: [], activity: [], settings,
    members: MEMBERS, projects: [], milestones: [], events: [], ideas: [], votes: [], comments: [], content: [], messages: [],
  };
}

export function seedState(now = new Date()): State {
  const at = (ago: number, hour: number) => `${day(-ago, now)}T${String(hour).padStart(2, "0")}:00`;
  const problems: Problem[] = SEEDS.map(
    ([title, details, sector, place, stage, votes, ago, due, project], i) => ({
      id: `p${i}`,
      title,
      details,
      sector,
      place,
      author: "",
      stage,
      votes,
      due: due === null ? "" : day(due, now),
      owner: MEMBERS[i % 3].id,
      project,
      position: i,
      source: "equipe" as const,
      createdAt: at(ago, 9),
    }),
  );
  const tasks: Task[] = TASKS.map(([title, p, assignee, priority, due, done], i) => ({
    id: `t${i}`,
    title,
    problemId: problems[p].id,
    project: problems[p].project,
    assignee,
    priority,
    due: due === null ? "" : day(due, now),
    doneAt: done ? at(1, 16) : "",
    description: "",
    status: done ? ("done" as const) : ("todo" as const),
    milestoneId: "",
  }));
  const activity: Activity[] = (
    [
      ["nouveau", "Nouveau problème : Trouver un plombier un dimanche.", 0, 0, 8],
      ["appel", "Appel avec un habitant au sujet des coupures.", 1, 0, 7],
      ["etape", "« Stock de la pharmacie du quartier » passe en construction.", 9, 1, 17],
      ["reunion", "Point d'équipe sur la file d'attente au centre de santé.", 6, 1, 11],
      ["email", "Réponse envoyée à propos des pièces pour un passeport.", 7, 2, 15],
      ["note", "Les vendeuses préfèrent un message court à une application.", 3, 3, 10],
      ["tache", "Tâche terminée : Publier la page des points de lecture.", 14, 3, 9],
      ["appel", "Appel avec une école de Dixinn.", 8, 5, 14],
    ] as [Kind, string, number, number, number][]
  ).map(([kind, text, p, ago, hour], i) => ({
    id: `a${i}`,
    kind,
    text,
    member: MEMBERS[i % 3].id,
    problemId: problems[p].id,
    at: at(ago, hour),
  }));
  const project = (id: string, name: string, goal: string, position: number): Project => ({
    id, name, goal, status: "actif", owner: "alhassana", start: day(-60, now), due: day(60, now), position,
  });
  return {
    ...emptyState(),
    demo: true,
    problems,
    tasks,
    activity,
    projects: [
      project("myself-connect", "MySelf Connect", "Trouver un professionnel à Conakry et réserver son service.", 0),
      project("pulse-guinee", "Pulse Guinée", "Gérer un hôpital, un centre de santé ou une clinique.", 1),
    ],
    comments: [
      { id: "c0", problemId: "p0", taskId: "", author: "mohamed", body: "Exemple de note : à rappeler cette semaine.", createdAt: at(0, 10) },
    ],
  };
}

// ---------------------------------------------------------------------------
// Démonstration : sans base branchée, tout reste dans ce navigateur.

const KEY = "maf-admin:v2";

export function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved?.problems) && Array.isArray(saved?.projects) && saved.settings?.stageNames) return { messages: [], ...saved };
  } catch {}
  return seedState();
}

export function save(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}
