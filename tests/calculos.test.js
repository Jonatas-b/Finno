import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calcularPercentual,
  resumirTransacoes,
  mesTemSalario,
  lerMetaPercentual,
  textoPercentualRestante,
  calcularResumoDoMes,
  calcularRegra503020,
  grupoEstaNaMeta,
  larguraDaBarra,
  METAS_REGRA_503020,
  textoPercentualDoGrupo,
} from "../js/modules/calculos.js";

const t = (valor, categoria, data) => ({ valor, categoria, data });

const transacoes = [
  t(200, "alimentacao", "2026-10-05"),
  t(1000, "moradia", "2026-10-06"),
  t(300, "receita", "2026-10-07"),
  t(400, "alimentacao", "2026-09-05"),
  t(100, "receita", "2026-09-09"),
  t(50, "lazer", "2025-12-10"),
  t(70, "lazer", "2027-01-10"),
];

// calcularPercentual
test("percentual: salário zero devolve null", () => {
  assert.equal(calcularPercentual(100, 0), null);
});
test("percentual: salário negativo ou ausente devolve null", () => {
  assert.equal(calcularPercentual(100, -5), null);
  assert.equal(calcularPercentual(100, undefined), null);
});
test("percentual: valor zero devolve 0", () => {
  assert.equal(calcularPercentual(0, 5000), 0);
});
test("percentual: valor maior que o salário passa de 100", () => {
  assert.equal(calcularPercentual(7500, 5000), 150);
});
test("percentual: valor negativo devolve percentual negativo", () => {
  assert.equal(calcularPercentual(-1000, 5000), -20);
});

// resumirTransacoes
test("resumo: lista vazia", () => {
  assert.deepEqual(resumirTransacoes([]), { gasto: 0, receita: 0 });
});
test("resumo: só despesas", () => {
  assert.deepEqual(
    resumirTransacoes([t(10, "lazer", "x"), t(5, "moradia", "x")]),
    { gasto: 15, receita: 0 },
  );
});
test("resumo: só receitas", () => {
  assert.deepEqual(resumirTransacoes([t(10, "receita", "x")]), {
    gasto: 0,
    receita: 10,
  });
});
test("resumo: mistura", () => {
  assert.deepEqual(
    resumirTransacoes([
      t(10, "lazer", "x"),
      t(30, "receita", "x"),
      t(5, "moradia", "x"),
    ]),
    { gasto: 15, receita: 30 },
  );
});

// mesTemSalario
test("salário: mês atual e futuro têm salário", () => {
  assert.equal(mesTemSalario("2026-10", "2026-10"), true);
  assert.equal(mesTemSalario("2026-11", "2026-10"), true);
});
test("salário: mês passado e campo vazio não têm", () => {
  assert.equal(mesTemSalario("2026-09", "2026-10"), false);
  assert.equal(mesTemSalario("", "2026-10"), false);
});
test("salário: virada de ano compara o ano antes do mês", () => {
  assert.equal(mesTemSalario("2025-12", "2026-10"), false);
  assert.equal(mesTemSalario("2027-01", "2026-10"), true);
});

// meta e texto
test("meta: lê texto com % e usa padrão quando inválida", () => {
  assert.equal(lerMetaPercentual("70%"), 70);
  assert.equal(lerMetaPercentual(""), 50);
  assert.equal(lerMetaPercentual(undefined), 50);
});
test("texto do restante: positivo, zero e excedido", () => {
  assert.equal(textoPercentualRestante(82.4), "82% restante");
  assert.equal(textoPercentualRestante(0), "0% restante");
  assert.equal(textoPercentualRestante(-30.2), "Excedeu 30%");
});

// calcularResumoDoMes
test("mês atual: salário, gasto e saldo do mês", () => {
  const r = calcularResumoDoMes(transacoes, "2026-10", "2026-10", 5000, "50%");
  assert.equal(r.mostraSalario, true);
  assert.equal(r.gasto, 1200);
  assert.equal(r.receita, 300);
  assert.equal(r.saldo, 4100);
  assert.equal(r.percentualGasto, 24);
  assert.equal(r.percentualRestante, 82);
  assert.equal(r.metaEstourada, false);
});
test("mês passado: só gasto e receita, sem saldo nem percentuais", () => {
  const r = calcularResumoDoMes(transacoes, "2026-09", "2026-10", 5000, "50%");
  assert.equal(r.mostraSalario, false);
  assert.equal(r.gasto, 400);
  assert.equal(r.receita, 100);
  assert.equal(r.saldo, null);
  assert.equal(r.percentualGasto, null);
  assert.equal(r.percentualRestante, null);
});
test("mês futuro: salário atual menos o que já está lançado", () => {
  const r = calcularResumoDoMes(transacoes, "2027-01", "2026-10", 5000, "50%");
  assert.equal(r.mostraSalario, true);
  assert.equal(r.gasto, 70);
  assert.equal(r.saldo, 4930);
});
test("campo vazio: soma todo o período, sem salário", () => {
  const r = calcularResumoDoMes(transacoes, "", "2026-10", 5000, "50%");
  assert.equal(r.mostraSalario, false);
  assert.equal(r.gasto, 1720);
  assert.equal(r.receita, 400);
});
test("virada de ano: 2025-12 é passado, 2027-01 é futuro", () => {
  assert.equal(
    calcularResumoDoMes(transacoes, "2025-12", "2026-10", 5000, "50%")
      .mostraSalario,
    false,
  );
  assert.equal(
    calcularResumoDoMes(transacoes, "2027-01", "2026-10", 5000, "50%")
      .mostraSalario,
    true,
  );
});
test("meta estourada depende do percentual gasto, não do restante", () => {
  const altas = [
    t(3000, "moradia", "2026-10-06"),
    t(1500, "receita", "2026-10-07"),
  ];
  const r = calcularResumoDoMes(altas, "2026-10", "2026-10", 5000, "50%");
  assert.equal(r.percentualGasto, 60);
  assert.equal(r.percentualRestante, 70);
  assert.equal(r.metaEstourada, true);
});
test("salário zero: valores existem, percentuais são null e a meta não estoura", () => {
  const r = calcularResumoDoMes(transacoes, "2026-10", "2026-10", 0, "50%");
  assert.equal(r.mostraSalario, true);
  assert.equal(r.saldo, -900);
  assert.equal(r.percentualGasto, null);
  assert.equal(r.percentualRestante, null);
  assert.equal(r.metaEstourada, false);
});
test("mês sem lançamentos: gasto zero e restante 100%", () => {
  const r = calcularResumoDoMes(transacoes, "2026-11", "2026-10", 5000, "50%");
  assert.equal(r.gasto, 0);
  assert.equal(r.percentualRestante, 100);
});

// calcularRegra503020
const mes = (valor, categoria) => t(valor, categoria, "2026-11-10");

test("regra 50/30/20: caso ideal devolve 50, 30 e 20", () => {
  const r = calcularRegra503020([mes(500, "moradia"), mes(300, "lazer")], 1000);
  assert.equal(r.renda, 1000);
  assert.deepEqual(r.necessidades, { valor: 500, percentual: 50, meta: 50 });
  assert.deepEqual(r.desejos, { valor: 300, percentual: 30, meta: 30 });
  assert.deepEqual(r.poupanca, { valor: 200, percentual: 20, meta: 20 });
  assert.equal(r.naoClassificado, 0);
});

test("regra 50/30/20: receitas entram na renda e não contam como gasto", () => {
  const r = calcularRegra503020(
    [mes(500, "moradia"), mes(1000, "receita")],
    1000,
  );
  assert.equal(r.renda, 2000);
  assert.equal(r.necessidades.percentual, 25);
  assert.equal(r.desejos.valor, 0);
  assert.equal(r.poupanca.valor, 1500);
});

test("regra 50/30/20: soma várias categorias do mesmo grupo", () => {
  const r = calcularRegra503020(
    [
      mes(100, "alimentacao"),
      mes(200, "transporte"),
      mes(50, "saude"),
      mes(40, "lazer"),
      mes(10, "vestuario"),
    ],
    1000,
  );
  assert.equal(r.necessidades.valor, 350);
  assert.equal(r.desejos.valor, 50);
  assert.equal(r.poupanca.valor, 600);
});

test("regra 50/30/20: salário zero sem receitas devolve percentuais null", () => {
  const r = calcularRegra503020([mes(100, "moradia")], 0);
  assert.equal(r.renda, 0);
  assert.equal(r.necessidades.percentual, null);
  assert.equal(r.desejos.percentual, null);
  assert.equal(r.poupanca.percentual, null);
  assert.equal(r.poupanca.valor, -100);
});

test("regra 50/30/20: salário zero com receita calcula sobre a receita", () => {
  const r = calcularRegra503020([mes(200, "receita"), mes(100, "moradia")], 0);
  assert.equal(r.renda, 200);
  assert.equal(r.necessidades.percentual, 50);
});

test("regra 50/30/20: mês vazio zera gastos e poupança é a renda inteira", () => {
  const r = calcularRegra503020([], 1000);
  assert.equal(r.necessidades.valor, 0);
  assert.equal(r.desejos.valor, 0);
  assert.equal(r.poupanca.valor, 1000);
  assert.equal(r.poupanca.percentual, 100);
  assert.equal(r.naoClassificado, 0);
});

test("regra 50/30/20: gasto maior que a renda devolve poupança negativa", () => {
  const r = calcularRegra503020([mes(800, "moradia"), mes(400, "lazer")], 1000);
  assert.equal(r.poupanca.valor, -200);
  assert.equal(r.poupanca.percentual, -20);
});

test("regra 50/30/20: só receitas não gera gasto em nenhum grupo", () => {
  const r = calcularRegra503020([mes(300, "receita")], 1000);
  assert.equal(r.necessidades.valor, 0);
  assert.equal(r.desejos.valor, 0);
  assert.equal(r.naoClassificado, 0);
});

test("regra 50/30/20: categoria sem grupo aparece em naoClassificado e reduz a poupança", () => {
  const r = calcularRegra503020(
    [mes(100, "moradia"), mes(60, "categoria_nova")],
    1000,
  );
  assert.equal(r.naoClassificado, 60);
  assert.equal(r.necessidades.valor, 100);
  assert.equal(r.poupanca.valor, 840);
});

test("regra 50/30/20: devolve as metas 50, 30 e 20", () => {
  const r = calcularRegra503020([], 1000);
  assert.deepEqual(
    [r.necessidades.meta, r.desejos.meta, r.poupanca.meta],
    [50, 30, 20],
  );
});

// grupoEstaNaMeta
test("meta: necessidades e desejos são tetos (até a meta, inclusive)", () => {
  assert.equal(grupoEstaNaMeta("necessidades", 49), true);
  assert.equal(grupoEstaNaMeta("necessidades", 50), true);
  assert.equal(grupoEstaNaMeta("necessidades", 51), false);
  assert.equal(grupoEstaNaMeta("desejos", 30), true);
  assert.equal(grupoEstaNaMeta("desejos", 31), false);
});

test("meta: poupança é piso (a partir da meta, inclusive)", () => {
  assert.equal(grupoEstaNaMeta("poupanca", 19), false);
  assert.equal(grupoEstaNaMeta("poupanca", 20), true);
  assert.equal(grupoEstaNaMeta("poupanca", 21), true);
});

test("meta: percentual negativo (gastou mais que a renda) está fora da meta de poupança", () => {
  assert.equal(grupoEstaNaMeta("poupanca", -20), false);
});

test("meta: percentual zero", () => {
  assert.equal(grupoEstaNaMeta("necessidades", 0), true);
  assert.equal(grupoEstaNaMeta("poupanca", 0), false);
});

test("meta: percentual null (sem renda) devolve null nos três grupos", () => {
  assert.equal(grupoEstaNaMeta("necessidades", null), null);
  assert.equal(grupoEstaNaMeta("desejos", null), null);
  assert.equal(grupoEstaNaMeta("poupanca", null), null);
});

test("meta: chave inexistente lança erro, não se confunde com 'sem dados'", () => {
  assert.throws(() => grupoEstaNaMeta("inexistente", 10));
});

test("meta: chave inexistente lança erro mesmo com percentual null", () => {
  assert.throws(() => grupoEstaNaMeta("inexistente", null));
});

// larguraDaBarra
test("barra: percentual null (sem renda) vira largura 0", () => {
  assert.equal(larguraDaBarra(null), 0);
});

test("barra: zero e negativo viram largura 0", () => {
  assert.equal(larguraDaBarra(0), 0);
  assert.equal(larguraDaBarra(-20), 0);
});

test("barra: valor entre 0 e 100 passa sem alteração, inclusive decimais", () => {
  assert.equal(larguraDaBarra(50), 50);
  assert.equal(larguraDaBarra(20.5), 20.5);
  assert.equal(larguraDaBarra(0.1), 0.1);
});

test("barra: 100 e acima de 100 ficam em 100", () => {
  assert.equal(larguraDaBarra(100), 100);
  assert.equal(larguraDaBarra(150), 100);
});

test("metas: exporta as três chaves que a tela percorre", () => {
  assert.deepEqual(Object.keys(METAS_REGRA_503020), [
    "necessidades",
    "desejos",
    "poupanca",
  ]);
});

// textoPercentualDoGrupo
test("texto do grupo: percentual null (sem renda) mostra traço", () => {
  assert.equal(textoPercentualDoGrupo(null), "-");
});

test("texto do grupo: zero e negativo mostram 0%", () => {
  assert.equal(textoPercentualDoGrupo(0), "0%");
  assert.equal(textoPercentualDoGrupo(-20), "0%");
  assert.equal(textoPercentualDoGrupo(-0.4), "0%");
});

test("texto do grupo: arredonda para o inteiro mais próximo", () => {
  assert.equal(textoPercentualDoGrupo(49.4), "49%");
  assert.equal(textoPercentualDoGrupo(49.5), "50%");
  assert.equal(textoPercentualDoGrupo(0.4), "0%");
  assert.equal(textoPercentualDoGrupo(0.5), "1%");
});

test("texto do grupo: valor inteiro passa sem casas decimais", () => {
  assert.equal(textoPercentualDoGrupo(50), "50%");
  assert.equal(textoPercentualDoGrupo(100), "100%");
});

test("texto do grupo: acima de 100 mostra o valor real, sem limite", () => {
  assert.equal(textoPercentualDoGrupo(120), "120%");
  assert.equal(textoPercentualDoGrupo(250.6), "251%");
});
