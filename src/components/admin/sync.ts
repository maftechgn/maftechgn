// Correspondance entre l'état de la page et les tables, sans effet de bord (testé).
// On compare l'état enregistré à l'état affiché et on n'envoie que les champs modifiés :
// deux personnes qui travaillent en même temps ne s'écrasent pas.
import { TRASHABLE, type State, type TrashKey, type Trashed } from "./data.ts";

type Spec = {
  key: ListKey;
  table: string;
  /** champ de la page -> colonne */
  columns: Record<string, string>;
  /** champs où la chaîne vide s'enregistre comme null */
  nullable?: string[];
};

export type ListKey =
  | "members" | "projects" | "milestones" | "problems" | "ideas" | "tasks"
  | "events" | "votes" | "comments" | "activity" | "content" | "messages";

const same = (...names: string[]) => Object.fromEntries(names.map((n) => [n, n]));

/** Les parents avant les enfants : l'ordre des écritures en dépend. */
export const TABLES: Spec[] = [
  { key: "members", table: "members", columns: same("id", "name", "first", "initials", "role", "position") },
  {
    key: "projects",
    table: "projects",
    columns: { ...same("id", "name", "goal", "status", "owner", "due", "position"), start: "start_date" },
    nullable: ["owner", "due", "start"],
  },
  {
    key: "milestones",
    table: "milestones",
    columns: { ...same("id", "title", "due"), project: "project_id", doneAt: "done_at" },
    nullable: ["due", "doneAt"],
  },
  {
    key: "problems",
    table: "problems",
    columns: {
      ...same("id", "title", "details", "sector", "place", "author", "stage", "votes", "due", "owner", "position", "source"),
      project: "project_id",
      createdAt: "created_at",
    },
    nullable: ["due", "owner", "project"],
  },
  {
    key: "ideas",
    table: "ideas",
    columns: { ...same("id", "title", "details", "author", "status"), project: "project_id", createdAt: "created_at" },
    nullable: ["author", "project"],
  },
  {
    key: "tasks",
    table: "tasks",
    columns: {
      ...same("id", "title", "description", "status", "priority", "assignee", "due"),
      doneAt: "done_at",
      problemId: "problem_id",
      project: "project_id",
      milestoneId: "milestone_id",
    },
    nullable: ["assignee", "due", "doneAt", "problemId", "project", "milestoneId"],
  },
  {
    key: "events",
    table: "events",
    columns: { ...same("id", "title", "kind", "day", "hour", "owner"), project: "project_id", doneAt: "done_at" },
    nullable: ["owner", "project", "doneAt"],
  },
  { key: "votes", table: "idea_votes", columns: { id: "id", idea: "idea_id", member: "member_id" } },
  {
    key: "comments",
    table: "comments",
    columns: { ...same("id", "author", "body"), problemId: "problem_id", taskId: "task_id", createdAt: "created_at" },
    nullable: ["problemId", "taskId", "author"],
  },
  {
    key: "activity",
    table: "activity",
    columns: { ...same("id", "kind", "text", "at"), member: "member_id", problemId: "problem_id" },
    nullable: ["member", "problemId"],
  },
  { key: "content", table: "content", columns: same("id", "kind", "slug", "position", "draft", "published") },
  {
    key: "messages",
    table: "messages",
    columns: { ...same("id", "name", "contact", "body"), doneAt: "done_at", createdAt: "created_at" },
    nullable: ["doneAt"],
  },
];

type Item = Record<string, unknown> & { id: string };
export type Row = Record<string, unknown>;

export function toRow(spec: Spec, item: Item): Row {
  const row: Row = Object.fromEntries(
    Object.entries(spec.columns).map(([field, column]) => [
      column,
      spec.nullable?.includes(field) && item[field] === "" ? null : item[field],
    ]),
  );
  if (trashable(spec.key)) Object.assign(row, { deleted_at: item.deletedAt || null, deleted_by: item.deletedBy || null });
  return row;
}

/** Horodatages de la base : ils ont des secondes, la page travaille à la minute. */
const minute = (value: unknown) =>
  typeof value === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:/.test(value) ? value.slice(0, 16) : value;

/** Un nouvel élément n'envoie pas de colonnes de suppression vides. */
const fresh = (row: Row) => Object.fromEntries(Object.entries(row).filter(([k, v]) => !(k.startsWith("deleted_") && v === null)));

export function fromRow(spec: Spec, row: Row): Item {
  const item = Object.fromEntries(
    Object.entries(spec.columns).map(([field, column]) => {
      const value = row[column];
      if (value === null && spec.nullable?.includes(field)) return [field, ""];
      return [field, minute(value)];
    }),
  ) as Item;
  if (row.deleted_at) Object.assign(item, { deletedAt: minute(row.deleted_at), deletedBy: row.deleted_by ?? "" });
  return item;
}

export type Op =
  | { type: "insert"; key: ListKey | "settings"; table: string; id: string; values: Row }
  | { type: "update"; key: ListKey | "settings"; table: string; id: string; values: Row };

const equal = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => equal((a as Row)[k], (b as Row)[k]));
};

const trashable = (key: string) => (TRASHABLE as readonly string[]).includes(key);

/** Une liste avec ce qu'elle a à la corbeille : la base garde tout dans la même table. */
const list = (s: State, key: ListKey) => [
  ...(s[key] as unknown as Item[]),
  ...s.trash.filter((t) => t.key === key).map((t) => t.item as Item),
];

/** Range une liste lue dans la base : d'un côté ce qui est là, de l'autre la corbeille. */
export function filed(s: State, key: ListKey, items: Item[]): State {
  return {
    ...s,
    [key]: items.filter((x) => !x.deletedAt),
    trash: [
      ...s.trash.filter((t) => t.key !== key),
      ...items.filter((x) => x.deletedAt).map((item) => ({ key: key as TrashKey, item: item as Trashed["item"] })),
    ],
  };
}

export function diff(before: State, after: State): Op[] {
  // Aucune suppression : mettre à la corbeille est une modification comme une autre.
  const writes: Op[] = [];
  for (const spec of TABLES) {
    const { key, table } = spec;
    if (before[key] === after[key] && before.trash === after.trash) continue;
    const old = new Map(list(before, key).map((x) => [x.id, x]));
    for (const item of list(after, key)) {
      const was = old.get(item.id);
      if (!was) writes.push({ type: "insert", key, table, id: item.id, values: fresh(toRow(spec, item)) });
      else if (was !== item) {
        const a = toRow(spec, was);
        const b = toRow(spec, item);
        const values = Object.fromEntries(Object.entries(b).filter(([k, v]) => !equal(a[k], v)));
        if (Object.keys(values).length) writes.push({ type: "update", key, table, id: item.id, values });
      }
    }
  }
  const a = before.settings;
  const b = after.settings;
  if (a.space !== b.space || !equal(a.stageNames, b.stageNames)) {
    writes.push({ type: "update", key: "settings", table: "settings", id: "app", values: { space: b.space, stage_names: b.stageNames } });
  }
  return writes;
}

/** Rejoue des modifications pas encore envoyées sur des données fraîchement lues. */
export function apply(base: State, ops: Op[]): State {
  let state = base;
  for (const op of ops) {
    if (op.key === "settings") {
      state = {
        ...state,
        settings: { ...state.settings, space: op.values.space as string, stageNames: op.values.stage_names as State["settings"]["stageNames"] },
      };
      continue;
    }
    const spec = TABLES.find((t) => t.key === op.key)!;
    let items = list(state, op.key);
    if (op.type === "insert") items = [...items.filter((x) => x.id !== op.id), fromRow(spec, op.values)];
    else
      items = items.map((x) => (x.id === op.id ? fromRow(spec, { ...toRow(spec, x), ...op.values }) : x));
    state = filed(state, op.key, items);
  }
  return sorted(state);
}

/** Donne aux problèmes déplacés une position entre leurs voisins, pour garder l'ordre affiché. */
export function placed<T extends { position: number }>(items: T[]): T[] {
  let last = -Infinity;
  let changed = false;
  const out = items.map((item, i) => {
    const next = items[i + 1]?.position;
    let position = item.position;
    // En désordre, ou plus grand que le suivant alors que le suivant est bien placé.
    if (position <= last || (next !== undefined && position >= next && next > last)) {
      position = last === -Infinity ? next! - 1 : next !== undefined && next > last ? (last + next) / 2 : last + 1;
    }
    last = position;
    if (position === item.position) return item;
    changed = true;
    return { ...item, position };
  });
  return changed ? out : items;
}

export function sorted(s: State): State {
  const by = <T extends { position: number }>(l: T[]) => [...l].sort((a, b) => a.position - b.position);
  return {
    ...s,
    members: by(s.members),
    projects: by(s.projects),
    problems: by(s.problems),
    content: by(s.content),
    activity: [...s.activity].sort((a, b) => b.at.localeCompare(a.at)),
    comments: [...s.comments].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    ideas: [...s.ideas].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}
