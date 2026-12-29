import assert from "node:assert/strict";
import { test } from "node:test";
import { tooMany } from "../src/lib/limit.ts";
import { isContact } from "../src/lib/message.ts";
import { IDLE_MS, MAX_MS, expired, signedInAt } from "../src/lib/session.ts";

const token = (seconds: number) =>
  `x.${Buffer.from(JSON.stringify({ amr: [{ method: "password", timestamp: seconds }] })).toString("base64url")}.y`;

test("la session expire après inactivité ou 12 heures", () => {
  const start = 1_800_000_000;
  const now = start * 1000 + 1000;
  assert.equal(signedInAt(token(start)), start * 1000);
  assert.equal(signedInAt("illisible"), 0);
  assert.equal(expired(token(start), 0, now), false);
  assert.equal(expired(token(start), now - IDLE_MS, now), true);
  assert.equal(expired(token(start), 0, start * 1000 + IDLE_MS), true);
  assert.equal(expired(token(start), 0, start * 1000 + MAX_MS), true);
});

test("le limiteur bloque après le maximum puis relâche", () => {
  assert.equal(tooMany("a", 2, 1000, 0), false);
  assert.equal(tooMany("a", 2, 1000, 1), false);
  assert.equal(tooMany("a", 2, 1000, 2), true);
  assert.equal(tooMany("b", 2, 1000, 2), false);
  assert.equal(tooMany("a", 2, 1000, 1500), false);
});

test("un contact est un e-mail ou un numéro", () => {
  for (const ok of ["a@b.gn", "+224 625 54 30 78", "625-54-30-78"]) assert.equal(isContact(ok), true, ok);
  for (const bad of ["bonjour", "a@b", "12345", "appelez-moi 625543078"]) assert.equal(isContact(bad), false, bad);
});
