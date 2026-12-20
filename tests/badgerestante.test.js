import { test } from "node:test";
import assert from "node:assert/strict";
import { restanteNaMeta } from "../js/modules/calculos.js";

// restanteNaMeta(percentualRestante, meta)  (D5)
//   true  = restante igual ou acima de 100 - meta  -> verde
//   false = restante abaixo de 100 - meta          -> vermelho
//   null  = sem salário (percentualRestante null)  -> o chamador mostra "Defina seu salário"

test("restanteNaMeta: meta 50, restante 60% está na meta", () => {
  assert.equal(restanteNaMeta(60, 50), true);
});

test("restanteNaMeta: meta 50, restante 40% está fora da meta", () => {
  assert.equal(restanteNaMeta(40, 50), false);
});

test("restanteNaMeta: EXATAMENTE no limite é verde (meta 50, restante 50%)", () => {
  assert.equal(restanteNaMeta(50, 50), true);
});

test("restanteNaMeta: no limite com outra meta (meta 70, restante 30%)", () => {
  assert.equal(restanteNaMeta(30, 70), true);
  assert.equal(restanteNaMeta(29, 70), false);
});

test("restanteNaMeta: saldo negativo é sempre fora da meta", () => {
  assert.equal(restanteNaMeta(-10, 50), false);
  assert.equal(restanteNaMeta(-10, 100), false);
});

test("restanteNaMeta: restante zero com meta 100 está na meta", () => {
  assert.equal(restanteNaMeta(0, 100), true);
});

test("restanteNaMeta: com receitas o restante passa de 100% e fica verde", () => {
  assert.equal(restanteNaMeta(120, 50), true);
});

test("restanteNaMeta: percentual null (sem salário) devolve null", () => {
  assert.equal(restanteNaMeta(null, 50), null);
});
