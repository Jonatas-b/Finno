import { test } from "node:test";
import assert from "node:assert/strict";
import { situacaoDoMes } from "../js/modules/fechamento.js";

// situacaoDoMes(data, mesAtual)
//   data     "AAAA-MM-DD"
//   mesAtual "AAAA-MM" (quem chama lê obterMesAtual() NA HORA da ação, nunca no carregamento da página)
//   devolve  "fechado" | "atual" | "futuro"
//
// Uso nas regras de D3:
//   criar:           fechado bloqueia; atual permite; futuro permite com aviso
//   editar/excluir:  só "atual" (o futuro só vira editável quando o mês chegar)
//   editar a DATA:   validar a data nova E a original

test("situacaoDoMes: mês anterior ao atual é fechado", () => {
  assert.equal(situacaoDoMes("2026-11-30", "2026-12"), "fechado");
});

test("situacaoDoMes: qualquer dia do mês atual é atual (primeiro e último)", () => {
  assert.equal(situacaoDoMes("2026-12-01", "2026-12"), "atual");
  assert.equal(situacaoDoMes("2026-12-19", "2026-12"), "atual");
  assert.equal(situacaoDoMes("2026-12-31", "2026-12"), "atual");
});

test("situacaoDoMes: mês seguinte é futuro", () => {
  assert.equal(situacaoDoMes("2027-01-01", "2026-12"), "futuro");
});

test("situacaoDoMes: virada de ano para trás (dezembro de 2025 com hoje em janeiro de 2026)", () => {
  assert.equal(situacaoDoMes("2025-12-15", "2026-01"), "fechado");
});

test("situacaoDoMes: virada de ano para frente (janeiro de 2027 com hoje em dezembro de 2026)", () => {
  assert.equal(situacaoDoMes("2027-01-10", "2026-12"), "futuro");
});

test("situacaoDoMes: mesmo mês de outro ano não é o mês atual", () => {
  assert.equal(situacaoDoMes("2025-12-19", "2026-12"), "fechado");
  assert.equal(situacaoDoMes("2027-12-19", "2026-12"), "futuro");
});

test("situacaoDoMes: meses com um e dois dígitos (setembro contra outubro)", () => {
  assert.equal(situacaoDoMes("2026-09-30", "2026-10"), "fechado");
  assert.equal(situacaoDoMes("2026-10-01", "2026-09"), "futuro");
});

test("situacaoDoMes: aba aberta na virada do mês, o mesmo lançamento muda de situação", () => {
  const data = "2026-12-31";

  assert.equal(situacaoDoMes(data, "2026-12"), "atual");
  assert.equal(situacaoDoMes(data, "2027-01"), "fechado");
});

test("situacaoDoMes: ano distante no futuro e no passado", () => {
  assert.equal(situacaoDoMes("2030-01-01", "2026-12"), "futuro");
  assert.equal(situacaoDoMes("2020-01-01", "2026-12"), "fechado");
});
