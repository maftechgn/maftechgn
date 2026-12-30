import assert from "node:assert/strict";
import { test } from "node:test";
import { contactMails } from "../src/lib/mail.ts";

test("l'équipe reçoit tout ; le visiteur, un accusé sans son texte", () => {
  const m = contactMails({ name: "Awa\r\nBcc: x@y.z", contact: "awa@exemple.gn", message: "Achetez ceci" }, "equipe@exemple.gn");
  assert.equal(m.team.to, "equipe@exemple.gn");
  assert.equal(m.team.replyTo, "awa@exemple.gn");
  assert.ok(!m.team.subject.includes("\n"));
  assert.match(m.team.text, /Achetez ceci/);
  assert.equal(m.visitor?.to, "awa@exemple.gn");
  assert.ok(!m.visitor!.text.includes("Achetez") && !m.visitor!.text.includes("Awa"));
});

test("sans e-mail, ou avec plusieurs adresses, aucun accusé", () => {
  for (const contact of ["+224 620 00 00 00", "a@b.gn,c@d.gn"])
    assert.equal(contactMails({ name: "", contact, message: "Bonjour" }, "equipe@exemple.gn").visitor, null);
});
