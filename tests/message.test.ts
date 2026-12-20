import { test } from "node:test";
import assert from "node:assert/strict";
import { buildProblemMessage, parseProblemMessage, whatsappUrl, mailtoUrl } from "../src/lib/message.ts";

const base = { title: " Eau coupée ", sector: "Eau et électricité", place: "", details: "Tous les soirs.", name: "" };

test("message sans champs facultatifs, sans lignes vides en double", () => {
  const msg = buildProblemMessage(base);
  assert.match(msg, /Problème : Eau coupée\n/);
  assert.doesNotMatch(msg, /Lieu/);
  assert.doesNotMatch(msg, /\n\n\n/);
  assert.ok(msg.endsWith("Tous les soirs."));
});

test("message avec lieu et nom", () => {
  const msg = buildProblemMessage({ ...base, place: "Ratoma", name: "Awa" });
  assert.match(msg, /Lieu : Ratoma/);
  assert.ok(msg.endsWith("Awa"));
});

test("les liens encodent le texte", () => {
  assert.equal(whatsappUrl("+224 624 62 94 77", "a & b"), "https://wa.me/224624629477?text=a%20%26%20b");
  assert.equal(mailtoUrl("x@y.gn", "S 1", "l1\nl2"), "mailto:x@y.gn?subject=S%201&body=l1%0Al2");
});

test("un message préparé se relit, avec ou sans champs facultatifs", () => {
  const full = { ...base, title: "Eau coupée", place: "Ratoma", name: "Awa", details: "Le soir.\n\nDepuis lundi." };
  assert.deepEqual(parseProblemMessage(buildProblemMessage(full)), full);
  const bare = { ...base, title: "Eau coupée" };
  assert.deepEqual(parseProblemMessage(buildProblemMessage(bare).replace(/\n/g, "\r\n")), bare);
  assert.equal(parseProblemMessage("Salut, ça va ?"), null);
});
