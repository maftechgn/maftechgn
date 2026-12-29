import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TRASHABLE, emptyState, removal, restored, seedState } from "../src/components/admin/data.ts";
import { TABLES, apply, diff, fromRow, placed, toRow } from "../src/components/admin/sync.ts";
import { FIELDS, fromForm, problemWith, slugify, toText } from "../src/components/admin/modules/fields.ts";
import { products, services, team } from "../src/content/site.ts";

const now = new Date(2026, 11, 20);

test("chaque colonne envoyée existe dans la base", () => {
  const sql = ["0001_backend", "0002_messages"].map((f) => readFileSync(`supabase/migrations/${f}.sql`, "utf8")).join("\n");
  for (const spec of TABLES) {
    const body = sql.match(new RegExp(`create table public\\.${spec.table} \\(([\\s\\S]*?)\\n\\);`))?.[1];
    assert.ok(body, spec.table);
    for (const column of Object.values(spec.columns)) {
      assert.match(body, new RegExp(`^  ${column} `, "m"), `${spec.table}.${column}`);
    }
  }
});

test("seuls les champs modifiés partent", () => {
  const before = seedState(now);
  assert.deepEqual(diff(before, before), []);
  const after = { ...before, problems: before.problems.map((p) => (p.id === "p0" ? { ...p, votes: p.votes + 1 } : p)) };
  assert.deepEqual(diff(before, after), [
    { type: "update", key: "problems", table: "problems", id: "p0", values: { votes: before.problems[0].votes + 1 } },
  ]);
});

test("une valeur vide devient null, et revient vide", () => {
  const spec = TABLES.find((t) => t.key === "tasks")!;
  const task = { ...seedState(now).tasks[0], due: "", project: "" };
  const row = toRow(spec, task);
  assert.equal(row.due, null);
  assert.equal(row.project_id, null);
  assert.deepEqual(fromRow(spec, row), task);
  assert.equal(fromRow(spec, { ...row, done_at: "2026-12-20T10:30:00" }).doneAt, "2026-12-20T10:30");
});

test("les parents s'écrivent avant les enfants", () => {
  const full = seedState(now);
  const inserts = diff(emptyState(), full).map((o) => o.table);
  assert.ok(inserts.indexOf("projects") < inserts.indexOf("problems"));
  assert.ok(inserts.indexOf("problems") < inserts.indexOf("tasks"));
});

test("un changement en attente survit à la relecture de la base", () => {
  const synced = seedState(now);
  const local = { ...synced, tasks: synced.tasks.map((t) => (t.id === "t0" ? { ...t, title: "Mon titre" } : t)) };
  // Pendant ce temps, un associé change la priorité de la même tâche.
  const remote = { ...synced, tasks: synced.tasks.map((t) => (t.id === "t0" ? { ...t, priority: "basse" as const } : t)) };
  const merged = apply(remote, diff(synced, local)).tasks.find((t) => t.id === "t0")!;
  assert.equal(merged.title, "Mon titre");
  assert.equal(merged.priority, "basse");
});

test("un problème déplacé reçoit une position entre ses voisins", () => {
  const items = (...p: number[]) => p.map((position) => ({ position }));
  for (const list of [items(1, 5, 2, 3), items(2, 1, 3), items(1, 2, 0, 3), items(0, 1, 2), items(2, 0, 1), items(0, -50, 1)]) {
    const out = placed(list).map((x) => x.position);
    assert.deepEqual([...out].sort((a, b) => a - b), out, String(out));
    assert.equal(new Set(out).size, out.length, String(out));
  }
  const same = items(0, 1, 2);
  assert.equal(placed(same), same);
});

test("supprimer met à la corbeille sans rien effacer, restaurer remet tout", () => {
  const start = seedState(now);
  const gone = removal(start, "projects", "pulse-guinee");
  assert.ok(!gone.projects.some((p) => p.id === "pulse-guinee"));
  assert.equal(gone.tasks, start.tasks);
  assert.equal(gone.trash[0].item.deletedBy, start.settings.me);
  // La base ne reçoit qu'une modification, jamais une suppression.
  const [op, ...rest] = diff(start, gone);
  assert.deepEqual(rest, []);
  assert.equal(op.type, "update");
  assert.equal(op.values.deleted_by, start.settings.me);
  assert.ok(op.values.deleted_at);
  // Rejouée sur une relecture de la base, elle range de nouveau le projet à la corbeille.
  assert.equal(apply(start, [op]).trash.length, 1);

  const back = restored(gone, "projects", "pulse-guinee");
  assert.equal(back.trash.length, 0);
  assert.deepEqual(back.projects, start.projects);
  assert.deepEqual(diff(gone, back)[0].values, { deleted_at: null, deleted_by: null });
});

test("la migration de la corbeille couvre tout ce qui se supprime", () => {
  const sql = readFileSync("supabase/migrations/0003_corbeille.sql", "utf8");
  const covered = sql.match(/foreach t in array array\[([^\]]+)\]/)![1];
  for (const key of TRASHABLE) assert.ok(covered.includes(`'${TABLES.find((t) => t.key === key)!.table}'`), key);
});

test("le contenu actuel du site passe par les formulaires sans rien perdre", () => {
  const all = [
    ...products.map((d) => ["solution", d] as const),
    ...services.map((d) => ["service", d] as const),
    ...team.map((d) => ["member", d] as const),
  ];
  for (const [kind, source] of all) {
    const { slug: _, ...data } = source as Record<string, unknown>;
    const texts = Object.fromEntries(FIELDS[kind].map((f) => [f.name, toText(data, f)]));
    assert.deepEqual(fromForm(kind, texts), data);
    assert.equal(problemWith(kind, data), "");
  }
});

test("publication refusée si un champ manque ou si un lien est douteux", () => {
  assert.match(problemWith("solution", fromForm("solution", { name: "X" })), /À remplir/);
  const service = fromForm("service", { name: "X", text: "Y", done: "Piège | javascript:alert(1)" });
  assert.match(problemWith("service", service), /adresse/);
  const solution = (url: string) => fromForm("solution", { name: "X", status: "Y", summary: "Z", problem: "P", note: "N", url });
  assert.equal(problemWith("solution", solution("")), "");
  assert.ok(!("url" in solution("")));
  assert.equal(problemWith("solution", solution("https://exemple.gn")), "");
  assert.match(problemWith("solution", solution("javascript:alert(1)")), /https/);
  assert.equal(slugify("Pulse Guinée !"), "pulse-guinee");
});
