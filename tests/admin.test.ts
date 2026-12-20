import { test } from "node:test";
import assert from "node:assert/strict";
import { day, dueState, monthCounts, moveProblem, seedState, toggleTask, weekCounts } from "../src/components/admin/data.ts";

const now = new Date(2026, 11, 20);

test("dates et échéances", () => {
  assert.equal(day(0, now), "2026-12-20");
  assert.equal(day(12, now), "2027-01-01");
  assert.equal(dueState("", "2026-12-20"), "none");
  assert.equal(dueState("2026-12-19", "2026-12-20"), "late");
  assert.equal(dueState("2026-12-20", "2026-12-20"), "today");
  assert.equal(dueState("2026-12-23", "2026-12-20"), "soon");
  assert.equal(dueState("2026-12-24", "2026-12-20"), "later");
});

test("déplacer un problème change son étape et sa place", () => {
  const { problems } = seedState(now);
  const moved = moveProblem(problems, "p0", "etude", "p6");
  assert.equal(moved.length, problems.length);
  assert.equal(moved[moved.findIndex((p) => p.id === "p0") + 1].id, "p6");
  assert.equal(moved.find((p) => p.id === "p0")?.stage, "etude");
  assert.equal(moveProblem(problems, "p0", "ligne").at(-1)?.id, "p0");
  assert.equal(moveProblem(problems, "absent", "ligne"), problems);
});

test("les comptes par semaine et par mois portent sur les bonnes dates", () => {
  const { problems } = seedState(now);
  const week = weekCounts(problems, now);
  assert.equal(week.length, 7);
  // Dimanche 20 décembre : la semaine va du lundi 14 au dimanche 20.
  const total = week.reduce((n, d) => n + d.current, 0);
  assert.equal(total, problems.filter((p) => p.createdAt.slice(0, 10) >= "2026-12-14").length);
  const months = monthCounts(problems, 12, now);
  assert.equal(months.length, 12);
  assert.equal(months.reduce((n, m) => n + m.value, 0), problems.length);
});

test("cocher une tâche la termine et l'inscrit au journal ; la décocher la rouvre", () => {
  const start = seedState(now);
  const done = toggleTask(start, "t0");
  assert.ok(done.tasks[0].doneAt);
  assert.equal(done.activity.length, start.activity.length + 1);
  assert.equal(toggleTask(done, "t0").tasks[0].doneAt, "");
});
