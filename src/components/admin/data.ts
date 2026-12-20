// Données de la page d'administration. Tout reste dans le navigateur (localStorage).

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

export const MEMBERS = [
  { id: "mohamed", name: "Mohamed Hafi Conté", first: "Mohamed", initials: "MC", role: "Cofondateur" },
  { id: "alhassana", name: "Alhassana Camara", first: "Alhassana", initials: "AC", role: "Cofondateur, développeur full stack et mobile" },
  { id: "aboubacar", name: "Aboubacar Fabou Camara", first: "Aboubacar", initials: "AF", role: "Cofondateur" },
];

export const member = (id: string) => MEMBERS.find((m) => m.id === id) ?? MEMBERS[0];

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
  notes: string[];
  createdAt: string;
};

export type Task = {
  id: string;
  title: string;
  problemId: string;
  project: string;
  assignee: string;
  priority: Priority;
  due: string;
  doneAt: string;
};

export type Activity = { id: string; kind: Kind; text: string; member: string; problemId: string; at: string };

export type Settings = {
  theme: "light" | "dark";
  density: "comfortable" | "compact";
  me: string;
  space: string;
  stageNames: Record<Stage, string>;
};

export type State = {
  demo: boolean;
  problems: Problem[];
  tasks: Task[];
  activity: Activity[];
  settings: Settings;
};

export const uid = () => Math.random().toString(36).slice(2, 9);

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
  const entry = { id: uid(), kind, text, member: by, problemId, at: `${day()}T${new Date().toTimeString().slice(0, 5)}` };
  return { ...s, activity: [entry, ...s.activity] };
}

/** Coche ou décoche une tâche, et le note dans le journal. */
export function toggleTask(s: State, id: string): State {
  const task = s.tasks.find((t) => t.id === id);
  if (!task) return s;
  const doneAt = task.doneAt ? "" : `${day()}T${new Date().toTimeString().slice(0, 5)}`;
  const next = { ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, doneAt } : t)) };
  return doneAt ? logged(next, "tache", `Tâche terminée : ${task.title}.`, task.problemId) : next;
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

export function emptyState(settings: Settings): State {
  return { demo: false, problems: [], tasks: [], activity: [], settings };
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
      notes: i % 3 === 0 ? ["Exemple de note : à rappeler cette semaine."] : [],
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
  return {
    demo: true,
    problems,
    tasks,
    activity,
    settings: {
      theme: "light",
      density: "comfortable",
      me: "alhassana",
      space: "MAF TECH",
      stageNames: { recu: "Reçus", etude: "À l'étude", construction: "En construction", ligne: "En ligne" },
    },
  };
}

const KEY = "maf-admin:v1";

export function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved?.problems) && Array.isArray(saved?.tasks) && saved.settings?.stageNames) return saved;
  } catch {}
  return seedState();
}

export function save(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}
