import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { carregarUsuario, removerTransacoesDoMes } from "../js/modules/usuario.js";

// localStorage falso (o Node não tem um): guarda tudo num Map.
const armazenamento = new Map();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  writable: true,
  value: {
    getItem: (chave) => (armazenamento.has(chave) ? armazenamento.get(chave) : null),
    setItem: (chave, valor) => armazenamento.set(chave, String(valor)),
    removeItem: (chave) => armazenamento.delete(chave),
    clear: () => armazenamento.clear(),
  },
});

const CHAVE = "finno_user";

const criarUsuario = () => ({
  nome: "jonatas",
  salario: 3000,
  alerta: "60%",
  tema: "dark",
  transacoes: [
    { id: 1, descricao: "mercado", valor: 100, categoria: "alimentacao", data: "2026-11-05", recorrencia: "unica" },
    { id: 2, descricao: "extra", valor: 500, categoria: "receita", data: "2026-11-20", recorrencia: "unica" },
    { id: 3, descricao: "luz", valor: 200, categoria: "moradia", data: "2026-10-28", recorrencia: "mensal" },
    { id: 4, descricao: "cinema", valor: 40, categoria: "lazer", data: "2026-12-01", recorrencia: "unica" },
  ],
});

const gravar = (usuario) => localStorage.setItem(CHAVE, JSON.stringify(usuario));
const lerGravado = () => JSON.parse(localStorage.getItem(CHAVE));

// Cada teste começa com o storage vazio: um teste nunca depende do que outro gravou.
beforeEach(() => {
  armazenamento.clear();
});

test("removerTransacoesDoMes: remove só os lançamentos do mês e grava no localStorage", () => {
  gravar(criarUsuario());

  removerTransacoesDoMes("2026-11");

  assert.deepEqual(
    lerGravado().transacoes.map((t) => t.id),
    [3, 4],
  );
});

test("removerTransacoesDoMes: devolve quantos lançamentos foram removidos", () => {
  gravar(criarUsuario());

  assert.equal(removerTransacoesDoMes("2026-11"), 2);
});

test("removerTransacoesDoMes: nome, salário, alerta e tema não mudam", () => {
  gravar(criarUsuario());

  removerTransacoesDoMes("2026-11");

  const gravado = lerGravado();
  assert.equal(gravado.nome, "jonatas");
  assert.equal(gravado.salario, 3000);
  assert.equal(gravado.alerta, "60%");
  assert.equal(gravado.tema, "dark");
});

test("removerTransacoesDoMes: mês sem lançamentos devolve 0 e não altera os dados", () => {
  gravar(criarUsuario());

  assert.equal(removerTransacoesDoMes("2027-03"), 0);
  assert.deepEqual(lerGravado(), criarUsuario());
});

test("removerTransacoesDoMes: sem dados salvos devolve 0 e não cria a chave", () => {
  assert.equal(removerTransacoesDoMes("2026-11"), 0);
  assert.equal(localStorage.getItem(CHAVE), null);
});

test("removerTransacoesDoMes: parte do localStorage, não da memória desta aba", () => {
  gravar(criarUsuario());
  carregarUsuario(); // a memória desta aba fica com os 4 lançamentos

  // "outra aba" grava mais dois lançamentos: um do mês e um de outro mês
  const outraAba = criarUsuario();
  outraAba.transacoes.push(
    { id: 5, descricao: "novo do mês", valor: 10, categoria: "lazer", data: "2026-11-25", recorrencia: "unica" },
    { id: 6, descricao: "novo de outro mês", valor: 10, categoria: "lazer", data: "2027-01-02", recorrencia: "unica" },
  );
  gravar(outraAba);

  const removidos = removerTransacoesDoMes("2026-11");

  assert.equal(removidos, 3);
  assert.deepEqual(
    lerGravado().transacoes.map((t) => t.id),
    [3, 4, 6],
  );
});
