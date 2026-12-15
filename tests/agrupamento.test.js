import { test } from "node:test";
import assert from "node:assert/strict";
import { agruparPorMes } from "../js/modules/calculos.js";

const t = (valor, categoria, data) => ({ valor, categoria, data });

const transacoes = [t(200, "alimentacao", "2026-10-05"), t(1000, "moradia", "2026-10-06"), t(300, "receita", "2026-10-07"), t(400, "alimentacao", "2026-08-05"), t(100, "receita", "2026-08-09"), t(50, "lazer", "2025-12-10"), t(70, "lazer", "2027-01-10")];

// agruparPorMes(transacoes, meses) -> [{ mes, gasto, receita }], na ordem de `meses`
test("agruparPorMes: soma gasto e receita de cada mês pedido", () => {
  const resultado = agruparPorMes(transacoes, ["2026-08", "2026-10"]);

  assert.deepEqual(resultado, [
    { mes: "2026-08", gasto: 400, receita: 100 },
    { mes: "2026-10", gasto: 1200, receita: 300 },
  ]);
});

test("agruparPorMes: mês sem lançamento aparece com zero (não é descartado)", () => {
  const resultado = agruparPorMes(transacoes, ["2026-08", "2026-09", "2026-10"]);

  assert.deepEqual(resultado[1], { mes: "2026-09", gasto: 0, receita: 0 });
  assert.equal(resultado.length, 3);
});

test("agruparPorMes: mantém a ordem de `meses`, sem reordenar", () => {
  const resultado = agruparPorMes(transacoes, ["2026-10", "2026-08"]);

  assert.deepEqual(
    resultado.map((item) => item.mes),
    ["2026-10", "2026-08"],
  );
});

test("agruparPorMes: lançamentos fora dos meses pedidos são ignorados", () => {
  const resultado = agruparPorMes(transacoes, ["2026-08", "2026-09", "2026-10"]);
  const totalGasto = resultado.reduce((soma, item) => soma + item.gasto, 0);

  assert.equal(totalGasto, 1600);
});

test("agruparPorMes: virada de ano separa dezembro de janeiro", () => {
  const lista = [t(10, "lazer", "2026-12-31"), t(20, "lazer", "2027-01-01")];

  assert.deepEqual(agruparPorMes(lista, ["2026-12", "2027-01"]), [
    { mes: "2026-12", gasto: 10, receita: 0 },
    { mes: "2027-01", gasto: 20, receita: 0 },
  ]);
});

test("agruparPorMes: mesmo mês de anos diferentes não se mistura", () => {
  const lista = [t(10, "lazer", "2025-05-10"), t(99, "lazer", "2026-05-10")];

  assert.deepEqual(agruparPorMes(lista, ["2026-05"]), [{ mes: "2026-05", gasto: 99, receita: 0 }]);
});

test("agruparPorMes: receita nunca entra no gasto e gasto nunca entra na receita", () => {
  const lista = [t(500, "receita", "2026-05-01"), t(30, "saude", "2026-05-02")];

  assert.deepEqual(agruparPorMes(lista, ["2026-05"]), [{ mes: "2026-05", gasto: 30, receita: 500 }]);
});

test("agruparPorMes: sem transações devolve todos os meses zerados", () => {
  assert.deepEqual(agruparPorMes([], ["2026-04", "2026-05"]), [
    { mes: "2026-04", gasto: 0, receita: 0 },
    { mes: "2026-05", gasto: 0, receita: 0 },
  ]);
});

test("agruparPorMes: sem meses devolve lista vazia", () => {
  assert.deepEqual(agruparPorMes(transacoes, []), []);
});

test("agruparPorMes: não altera as listas recebidas", () => {
  const entrada = Object.freeze(transacoes.map((item) => Object.freeze({ ...item })));
  const meses = Object.freeze(["2026-08", "2026-10"]);

  assert.doesNotThrow(() => agruparPorMes(entrada, meses));
  assert.equal(entrada.length, transacoes.length);
});
