import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyState, removal, seedState } from "../src/components/admin/data.ts";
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

test("les parents s'écrivent avant les enfants et se suppriment après", () => {
  const full = seedState(now);
  const inserts = diff(emptyState(), full).map((o) => o.table);
  assert.ok(inserts.indexOf("projects") < inserts.indexOf("problems"));
  assert.ok(inserts.indexOf("problems") < inserts.indexOf("tasks"));
  const deletes = diff(full, emptyState()).filter((o) => o.type === "delete").map((o) => o.table);
  assert.ok(deletes.indexOf("tasks") < deletes.indexOf("problems"));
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

test("annuler une suppression remet l'élément et ses liens, sans effacer le reste", () => {
  const start = seedState(now);
  const { next, restore } = removal(start, "projects", "pulse-guinee");
  assert.ok(!next.projects.some((p) => p.id === "pulse-guinee"));
  assert.ok(!next.tasks.some((t) => t.project === "pulse-guinee"));
  // Un associé ajoute une tâche avant que l'on annule.
  const busy = { ...next, tasks: [...next.tasks, { ...start.tasks[0], id: "neuve" }] };
  const back = restore(busy);
  assert.ok(back.projects.some((p) => p.id === "pulse-guinee"));
  assert.ok(back.tasks.some((t) => t.id === "neuve"));
  const linked = (s: typeof start) => s.tasks.filter((t) => t.project === "pulse-guinee").length;
  assert.equal(linked(back), linked(start));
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
  assert.equal(slugify("Pulse Guinée !"), "pulse-guinee");
});
