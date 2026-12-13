import { test } from "node:test";
import assert from "node:assert/strict";
import { gerarRecomendacoes, selecionarRecomendacoes } from "../js/modules/recomendacoes.js";
import { calcularRegra503020 } from "../js/modules/calculos.js";

const lancamento = (valor, categoria) => ({
  id: 1,
  descricao: "x",
  valor,
  categoria,
  data: "2026-12-01",
  recorrencia: "unica",
});

const item = (nivel, texto) => ({ nivel, texto });

// gerarRecomendacoes

test("gerarRecomendacoes: tudo dentro da meta devolve só a mensagem positiva", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(400, "moradia"), lancamento(200, "lazer")], 1000));
  assert.equal(r.length, 1);
  assert.equal(r[0].nivel, "informativo");
});

test("gerarRecomendacoes: gasto sem renda devolve uma mensagem crítica", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(100, "moradia")], 0));
  assert.equal(r.length, 1);
  assert.equal(r[0].nivel, "critico");
});

test("gerarRecomendacoes: mês sem lançamentos devolve lista vazia, com ou sem salário", () => {
  assert.deepEqual(gerarRecomendacoes(calcularRegra503020([], 0)), []);
  assert.deepEqual(gerarRecomendacoes(calcularRegra503020([], 1000)), []);
});

test("gerarRecomendacoes: grupos acima da meta e poupança baixa, na ordem necessidades, desejos, poupança", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(550, "moradia"), lancamento(400, "lazer")], 1000));
  assert.equal(r.length, 3);
  assert.match(r[0].texto, /^Necessidades em 55%/);
  assert.match(r[1].texto, /^Desejos em 40%/);
  assert.match(r[2].texto, /^Poupança em 5%/);
  assert.ok(r.every((x) => x.nivel === "atencao"));
});

test("gerarRecomendacoes: a dica aparece só nos desejos", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(550, "moradia"), lancamento(400, "lazer")], 1000));
  assert.ok(!r[0].texto.includes("Cortar aqui"));
  assert.ok(r[1].texto.includes("Cortar aqui"));
});

test("gerarRecomendacoes: gasto igual à renda gera poupança zerada (crítico)", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(500, "moradia"), lancamento(500, "lazer")], 1000));
  assert.ok(r.some((x) => x.nivel === "critico" && x.texto.startsWith("Poupança zerada")));
});

test("gerarRecomendacoes: gasto maior que a renda informa o excesso", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(800, "moradia"), lancamento(500, "lazer")], 1000));
  const critico = r.find((x) => x.nivel === "critico");
  assert.ok(critico.texto.includes("300,00"));
});

test("gerarRecomendacoes: receita soma na renda", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(400, "moradia"), lancamento(500, "receita")], 1000));
  assert.equal(r[0].nivel, "informativo");
});

test("gerarRecomendacoes: ruído de ponto flutuante cai em poupança zerada, não em excesso de R$ 0,00", () => {
  const r = gerarRecomendacoes(calcularRegra503020([lancamento(0.1, "moradia"), lancamento(0.2, "lazer")], 0.3));
  assert.ok(r.some((x) => x.texto.startsWith("Poupança zerada")));
  assert.ok(!r.some((x) => x.texto.includes("a mais do que ganhou")));
});

// selecionarRecomendacoes

test("selecionarRecomendacoes: crítico vem antes de atenção e atenção antes de informativo", () => {
  const lista = [item("informativo", "I"), item("atencao", "A"), item("critico", "C")];
  assert.deepEqual(
    selecionarRecomendacoes(lista, 3).map((x) => x.texto),
    ["C", "A", "I"],
  );
});

test("selecionarRecomendacoes: corta em 3 depois de ordenar (descarta o menos grave)", () => {
  const lista = [item("atencao", "A"), item("informativo", "I"), item("critico", "C"), item("atencao", "B")];
  assert.deepEqual(
    selecionarRecomendacoes(lista).map((x) => x.texto),
    ["C", "A", "B"],
  );
});

test("selecionarRecomendacoes: empate mantém a ordem de entrada", () => {
  const lista = [item("atencao", "N"), item("atencao", "D"), item("atencao", "P")];
  assert.deepEqual(
    selecionarRecomendacoes(lista).map((x) => x.texto),
    ["N", "D", "P"],
  );
});

test("selecionarRecomendacoes: não altera a lista recebida", () => {
  const lista = [item("atencao", "A"), item("informativo", "I"), item("critico", "C"), item("atencao", "B")];
  const antes = lista.map((x) => x.texto);
  selecionarRecomendacoes(lista);
  assert.deepEqual(
    lista.map((x) => x.texto),
    antes,
  );
  assert.equal(lista.length, 4);
});

test("selecionarRecomendacoes: lista vazia e lista menor que o limite", () => {
  assert.deepEqual(selecionarRecomendacoes([]), []);
  assert.equal(selecionarRecomendacoes([item("critico", "C")]).length, 1);
});

test("selecionarRecomendacoes: respeita um limite diferente do padrão", () => {
  const lista = [item("atencao", "A"), item("critico", "C"), item("informativo", "I")];
  assert.deepEqual(
    selecionarRecomendacoes(lista, 1).map((x) => x.texto),
    ["C"],
  );
});

test("integração: gasto maior que a renda mostra o crítico primeiro", () => {
  const r = selecionarRecomendacoes(gerarRecomendacoes(calcularRegra503020([lancamento(800, "moradia"), lancamento(500, "lazer")], 1000)));
  assert.equal(r.length, 3);
  assert.equal(r[0].nivel, "critico");
});
