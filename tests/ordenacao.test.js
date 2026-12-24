import { test } from "node:test";
import assert from "node:assert/strict";
import { ordenarPorDataDecrescente } from "../js/modules/lista.js";

const item = (id, data) => ({ id, descricao: `item ${id}`, valor: 10, categoria: "outros", data, recorrencia: "unica" });
const ids = (lista) => lista.map((t) => t.id);

test("ordenarPorDataDecrescente: a data mais recente vem primeiro", () => {
  const lista = [item(1, "2026-12-05"), item(2, "2026-12-19"), item(3, "2026-12-10")];

  assert.deepEqual(ids(ordenarPorDataDecrescente(lista)), [2, 3, 1]);
});

test("ordenarPorDataDecrescente: não depende da ordem em que foram lançados", () => {
  const lista = [item(30, "2026-12-01"), item(20, "2026-12-25"), item(10, "2026-12-13")];

  assert.deepEqual(ids(ordenarPorDataDecrescente(lista)), [20, 10, 30]);
});

test("ordenarPorDataDecrescente: mesma data desempata pelo id, o maior primeiro (premissa do Claude)", () => {
  const lista = [item(100, "2026-12-10"), item(300, "2026-12-10"), item(200, "2026-12-10")];

  assert.deepEqual(ids(ordenarPorDataDecrescente(lista)), [300, 200, 100]);
});

test("ordenarPorDataDecrescente: a data pesa mais que o id", () => {
  const lista = [item(999, "2026-12-01"), item(1, "2026-12-20")];

  assert.deepEqual(ids(ordenarPorDataDecrescente(lista)), [1, 999]);
});

test("ordenarPorDataDecrescente: meses e anos diferentes", () => {
  const lista = [item(1, "2026-01-31"), item(2, "2025-12-31"), item(3, "2026-02-01"), item(4, "2026-01-01")];

  assert.deepEqual(ids(ordenarPorDataDecrescente(lista)), [3, 1, 4, 2]);
});

test("ordenarPorDataDecrescente: não altera a lista original", () => {
  const lista = [item(1, "2026-12-05"), item(2, "2026-12-19")];
  const copiaDoQueEntrou = [...lista];

  const resultado = ordenarPorDataDecrescente(lista);

  assert.notEqual(resultado, lista);
  assert.deepEqual(lista, copiaDoQueEntrou);
});

test("ordenarPorDataDecrescente: lista vazia devolve lista vazia", () => {
  assert.deepEqual(ordenarPorDataDecrescente([]), []);
});

test("ordenarPorDataDecrescente: um item só", () => {
  const lista = [item(1, "2026-12-05")];

  assert.deepEqual(ids(ordenarPorDataDecrescente(lista)), [1]);
});

test("ordenarPorDataDecrescente: os itens saem intactos (mesmos objetos, sem campos perdidos)", () => {
  const lista = [item(1, "2026-12-05"), item(2, "2026-12-19")];

  const resultado = ordenarPorDataDecrescente(lista);

  assert.equal(resultado[0], lista[1]);
  assert.equal(resultado[1], lista[0]);
});
