import { capitalizar } from "./texto.js";

export function obterMesAtual() {
  const agora = new Date();

  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");

  return `${ano}-${mes}`;
}

export function exibirDataAtual() {
  const agora = new Date();

  const ano = agora.getFullYear();
  const monthNameLong = capitalizar(agora.toLocaleString("pt-BR", { month: "long" }));

  document.getElementById("msgMesAno").innerText = `Resumo de ${monthNameLong} de ${ano}`;
  document.getElementById("nomeMesTabela").innerText = monthNameLong + " " + ano;
  document.getElementById("dataAtualAnalise").innerText = `${monthNameLong} ${ano} · gráficos e recomendações`;
  document.getElementById("descricaoLimparMes").innerText = `Remove todos os lançamentos de ${monthNameLong} ${ano}`;
}

export function converterDataParaEscrita(data) {
  const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

  const ano = data.split("-")[0];
  let nomeMes = meses[data.split("-")[1] - 1];

  if (nomeMes === undefined) {
    nomeMes = "Todos os meses";
  }
  return `${nomeMes} ${ano}`;
}

export function converterParaFormatoBR(dataISO) {
  if (typeof dataISO !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dataISO)) {
    console.error("Formato inválido. Use 'YYYY-MM-DD'.");
    return null;
  }

  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

function desformatarData(mesAtual) {
  const [ano, mes] = mesAtual.split("-");
  const resultado = Number(ano) * 12 + (Number(mes) - 1);

  return resultado;
}

function converterEmData(num) {
  const ano = String(Math.floor(num / 12));
  const mes = String((num % 12) + 1).padStart(2, "0");

  return `${ano}-${mes}`;
}

export function listarUltimosMeses(mesAtual, quantidade) {
  const numMes = desformatarData(mesAtual);
  const ultimosMeses = [];

  for (let i = quantidade - 1; i >= 0; i--) {
    const mes = converterEmData(numMes - i);
    ultimosMeses.push(mes);
  }

  return ultimosMeses;
}

export function abreviarMes(data) {
  const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  let nomeMes = meses[data.split("-")[1] - 1];

  return nomeMes;
}
