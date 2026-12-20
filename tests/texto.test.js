import { test } from "node:test";
import assert from "node:assert/strict";
import { capitalizar, capitalizarNome, escaparHtml } from "../js/utils/texto.js";

// ---------- capitalizar (descrição do gasto): comportamento atual, não pode regredir ----------

test("capitalizar: só a primeira letra vira maiúscula", () => {
  assert.equal(capitalizar("mercado"), "Mercado");
});

test("capitalizar: o resto fica como foi digitado", () => {
  assert.equal(capitalizar("mercado LIVRE"), "Mercado LIVRE");
});

test("capitalizar: texto vazio continua vazio", () => {
  assert.equal(capitalizar(""), "");
});

test("capitalizar: letra acentuada na primeira posição", () => {
  assert.equal(capitalizar("éclair"), "Éclair");
});

test("capitalizar: texto que começa com número não muda", () => {
  assert.equal(capitalizar("2 pizzas"), "2 pizzas");
});

// ---------- capitalizarNome (D7) ----------

test("capitalizarNome: tudo maiúsculo vira primeira maiúscula e resto minúsculo", () => {
  assert.equal(capitalizarNome("JOÃO"), "João");
});

test("capitalizarNome: tudo minúsculo vira primeira maiúscula", () => {
  assert.equal(capitalizarNome("joão"), "João");
});

test("capitalizarNome: cada palavra recebe a regra", () => {
  assert.equal(capitalizarNome("jOÃO pEDRO"), "João Pedro");
});

test("capitalizarNome: partículas (da, de, do, das, dos, e) ficam minúsculas no meio do nome", () => {
  assert.equal(capitalizarNome("maria da silva"), "Maria da Silva");
  assert.equal(capitalizarNome("maria de souza"), "Maria de Souza");
  assert.equal(capitalizarNome("pedro do carmo"), "Pedro do Carmo");
  assert.equal(capitalizarNome("ana das neves"), "Ana das Neves");
  assert.equal(capitalizarNome("joão dos santos"), "João dos Santos");
  assert.equal(capitalizarNome("maria e josé"), "Maria e José");
});

test("capitalizarNome: a partícula é reconhecida mesmo digitada em maiúsculas", () => {
  assert.equal(capitalizarNome("MARIA DA SILVA"), "Maria da Silva");
  assert.equal(capitalizarNome("JOÃO DOS SANTOS E SILVA"), "João dos Santos e Silva");
});

test("capitalizarNome: a primeira palavra é sempre maiúscula, mesmo sendo partícula", () => {
  assert.equal(capitalizarNome("da silva"), "Da Silva");
  assert.equal(capitalizarNome("de souza"), "De Souza");
});

test("capitalizarNome: acentos em maiúsculas e minúsculas", () => {
  assert.equal(capitalizarNome("ÁLVARO"), "Álvaro");
  assert.equal(capitalizarNome("érica"), "Érica");
  assert.equal(capitalizarNome("ÉDER DA CONCEIÇÃO"), "Éder da Conceição");
});

test("capitalizarNome: hífen separa palavras (premissa do Claude)", () => {
  assert.equal(capitalizarNome("ana-maria"), "Ana-Maria");
  assert.equal(capitalizarNome("ANA-MARIA"), "Ana-Maria");
});

test("capitalizarNome: espaços duplicados viram um só", () => {
  assert.equal(capitalizarNome("ana    maria"), "Ana Maria");
});

test("capitalizarNome: espaços nas pontas são removidos", () => {
  assert.equal(capitalizarNome("   ana   "), "Ana");
});

test("capitalizarNome: vazio e só espaços devolvem string vazia", () => {
  assert.equal(capitalizarNome(""), "");
  assert.equal(capitalizarNome("     "), "");
});

test("capitalizarNome: palavra de uma letra", () => {
  assert.equal(capitalizarNome("a"), "A");
});

// ---------- escaparHtml (seção 4: descrição sem escape no insertAdjacentHTML) ----------

test("escaparHtml: tags deixam de ser tags", () => {
  assert.equal(escaparHtml("<b>oi</b>"), "&lt;b&gt;oi&lt;/b&gt;");
});

test("escaparHtml: & vira &amp;", () => {
  assert.equal(escaparHtml("pão & café"), "pão &amp; café");
});

test("escaparHtml: não escapa duas vezes (o & deve ser tratado antes ou junto dos demais)", () => {
  assert.equal(escaparHtml("<"), "&lt;");
  assert.equal(escaparHtml("a < b & c > d"), "a &lt; b &amp; c &gt; d");
});

test("escaparHtml: aspas não sobrevivem cruas (quebrariam atributos)", () => {
  const resultado = escaparHtml(`" e '`);
  assert.equal(resultado.includes('"'), false);
  assert.equal(resultado.includes("'"), false);
});

test("escaparHtml: payload clássico não deixa nenhum '<' nem '>' cru", () => {
  const resultado = escaparHtml("<img src=x onerror=alert(1)>");
  assert.equal(resultado.includes("<"), false);
  assert.equal(resultado.includes(">"), false);
});

test("escaparHtml: texto comum e acentos passam intactos", () => {
  assert.equal(escaparHtml("Mercado do João, pão e açaí"), "Mercado do João, pão e açaí");
});

test("escaparHtml: string vazia continua vazia", () => {
  assert.equal(escaparHtml(""), "");
});

test("escaparHtml: número é convertido para texto", () => {
  assert.equal(escaparHtml(5), "5");
});
