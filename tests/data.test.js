import { test } from "node:test";
import assert from "node:assert/strict";
import { listarUltimosMeses, abreviarMes } from "../js/utils/data.js";

// listarUltimosMeses(mesAtual, quantidade): "AAAA-MM" em ordem crescente, terminando em mesAtual
test("listarUltimosMeses: 6 meses dentro do mesmo ano", () => {
  assert.deepEqual(listarUltimosMeses("2026-12", 6), ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
});

test("listarUltimosMeses: o último item é sempre o mês atual", () => {
  assert.equal(listarUltimosMeses("2026-05", 6).at(-1), "2026-05");
});

test("listarUltimosMeses: virada de ano para trás (janeiro olha até agosto do ano anterior)", () => {
  assert.deepEqual(listarUltimosMeses("2027-01", 6), ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01"]);
});

test("listarUltimosMeses: maio cruza o ano e mantém dezembro como mês 12", () => {
  assert.deepEqual(listarUltimosMeses("2026-05", 6), ["2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05"]);
});

test("listarUltimosMeses: janeiro como mês atual não gera mês 00", () => {
  const meses = listarUltimosMeses("2026-01", 3);

  assert.deepEqual(meses, ["2025-11", "2025-12", "2026-01"]);
});

test("listarUltimosMeses: janela maior que 12 meses volta mais de um ano", () => {
  const meses = listarUltimosMeses("2026-01", 13);

  assert.equal(meses.length, 13);
  assert.equal(meses[0], "2025-01");
  assert.equal(meses.at(-1), "2026-01");
});

test("listarUltimosMeses: quantidade 1 devolve só o mês atual", () => {
  assert.deepEqual(listarUltimosMeses("2026-12", 1), ["2026-12"]);
});

test("listarUltimosMeses: quantidade 0 devolve lista vazia", () => {
  assert.deepEqual(listarUltimosMeses("2026-12", 0), []);
});

test("listarUltimosMeses: sem repetição e sempre com 2 dígitos no mês", () => {
  const meses = listarUltimosMeses("2026-03", 12);

  assert.equal(new Set(meses).size, 12);
  assert.ok(meses.every((mes) => /^\d{4}-\d{2}$/.test(mes)));
});

// abreviarMes(mes): rótulo curto em minúsculas para o eixo X
test("abreviarMes: os 12 meses em português, minúsculos e sem ponto", () => {
  const esperado = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const obtido = esperado.map((_, i) => abreviarMes(`2026-${String(i + 1).padStart(2, "0")}`));

  assert.deepEqual(obtido, esperado);
});

test("abreviarMes: o ano não muda o rótulo", () => {
  assert.equal(abreviarMes("2025-12"), abreviarMes("2027-12"));
});
