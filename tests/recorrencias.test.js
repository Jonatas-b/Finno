import { test } from "node:test";
import assert from "node:assert/strict";
import { labelDeRecorrencia, rotuloDeRecorrencia } from "../js/utils/recorrencias.js";

test("o mapa não tem mais a chave 'semanal'", () => {
  assert.equal("semanal" in labelDeRecorrencia, false);
});

test("rotuloDeRecorrencia: chaves conhecidas", () => {
  assert.equal(rotuloDeRecorrencia("unica"), "Única");
  assert.equal(rotuloDeRecorrencia("mensal"), "Mensal");
});

test("rotuloDeRecorrencia: 'semanal' salvo em dados antigos cai em Única", () => {
  assert.equal(rotuloDeRecorrencia("semanal"), "Única");
});

test("rotuloDeRecorrencia: chave desconhecida cai em Única", () => {
  assert.equal(rotuloDeRecorrencia("anual"), "Única");
  assert.equal(rotuloDeRecorrencia(""), "Única");
});

test("rotuloDeRecorrencia: ausente (undefined ou null) cai em Única", () => {
  assert.equal(rotuloDeRecorrencia(undefined), "Única");
  assert.equal(rotuloDeRecorrencia(null), "Única");
});

test("rotuloDeRecorrencia: chaves herdadas do Object não vazam ('toString' não é recorrência)", () => {
  assert.equal(rotuloDeRecorrencia("toString"), "Única");
  assert.equal(rotuloDeRecorrencia("constructor"), "Única");
});
