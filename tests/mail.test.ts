import assert from "node:assert/strict";
import { test } from "node:test";
import { contactMails } from "../src/lib/mail.ts";

const site = { email: "equipe@exemple.gn", url: "https://exemple.gn", whatsapp: "+224 600 00 00 00" };

test("l'équipe reçoit tout ; le visiteur, un accusé sans son texte", () => {
  const m = contactMails({ name: "Awa\r\nBcc: x@y.z", contact: "awa@exemple.gn", message: "Achetez ceci" }, site);
  assert.equal(m.team.to, site.email);
  assert.equal(m.team.replyTo, "awa@exemple.gn");
  assert.ok(!m.team.subject.includes("\n"));
  assert.match(m.team.text, /Achetez ceci/);
  assert.match(m.team.html, /Achetez ceci/);
  assert.equal(m.visitor?.to, "awa@exemple.gn");
  for (const part of [m.visitor!.text, m.visitor!.html]) assert.ok(!part.includes("Achetez") && !part.includes("Awa"));
});

test("le texte du visiteur n'est jamais interprété comme du HTML", () => {
  const m = contactMails({ name: "<b>x</b>", contact: "620 00 00 00", message: '<a href="http://piege">ici</a>\nligne' }, site);
  assert.ok(!m.team.html.includes("<a href=\"http://piege") && !m.team.html.includes("<b>x"));
  assert.match(m.team.html, /<br>ligne/);
  assert.match(m.team.html, /wa\.me\/224620000000/);
});

test("sans e-mail, ou avec plusieurs adresses, aucun accusé", () => {
  for (const contact of ["+224 620 00 00 00", "a@b.gn,c@d.gn"])
    assert.equal(contactMails({ name: "", contact, message: "Bonjour" }, site).visitor, null);
});
