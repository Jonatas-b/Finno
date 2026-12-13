import { formatarComoMoeda } from "../utils/moeda.js";
import { grupoEstaNaMeta, textoPercentualDoGrupo } from "./calculos.js";

const pesoDoNivel = {
  critico: 0,
  atencao: 1,
  informativo: 2,
};

const grupoTexto = {
  necessidades: { rotulo: "Necessidades", dica: "" },
  desejos: { rotulo: "Desejos", dica: " Cortar aqui é o caminho mais curto para poupar mais." },
};

function arredondarParaCentavos(valor) {
  return Math.round(valor * 100) / 100;
}

export function gerarRecomendacoes(resultadoRegra) {
  const { renda, poupanca } = resultadoRegra;
  const gastos = arredondarParaCentavos(renda - poupanca.valor);

  if (gastos === 0) return [];

  if (renda === 0) {
    return [
      {
        nivel: "critico",
        texto: "Você tem gastos neste mês, mas nenhuma renda registrada. Defina seu salário ou lance uma receita.",
      },
    ];
  }

  const problemas = [avaliarGrupo("necessidades", resultadoRegra.necessidades), avaliarGrupo("desejos", resultadoRegra.desejos), avaliarPoupanca(resultadoRegra.poupanca)].filter(Boolean);

  if (problemas.length === 0) {
    return [
      {
        nivel: "informativo",
        texto: "Necessidades, desejos e poupança dentro da regra 50/30/20 este mês.",
      },
    ];
  }

  return problemas;
}

function avaliarPoupanca(poupanca) {
  const valorArredondado = arredondarParaCentavos(poupanca.valor);

  if (valorArredondado < 0) {
    return {
      nivel: "critico",
      texto: `Você gastou ${formatarComoMoeda(Math.abs(valorArredondado))} a mais do que ganhou este mês.`,
    };
  }

  if (valorArredondado === 0) {
    return {
      nivel: "critico",
      texto: "Poupança zerada: toda a sua renda foi gasta.",
    };
  }

  if (grupoEstaNaMeta("poupanca", poupanca.percentual) === false) {
    return {
      nivel: "atencao",
      texto: `Poupança em ${textoPercentualDoGrupo(poupanca.percentual)} da renda, abaixo da meta de ${poupanca.meta}%.`,
    };
  }

  return null;
}

function avaliarGrupo(chave, grupo) {
  const textos = grupoTexto[chave];

  if (grupoEstaNaMeta(chave, grupo.percentual) === false) {
    return {
      nivel: "atencao",
      texto: `${textos.rotulo} em ${textoPercentualDoGrupo(grupo.percentual)} da renda, acima da meta de ${grupo.meta}%.${textos.dica}`,
    };
  }

  return null;
}

export function selecionarRecomendacoes(recomendacoes, limite = 3) {
  const copia = [...recomendacoes];

  copia.sort((a, b) => pesoDoNivel[a.nivel] - pesoDoNivel[b.nivel]);

  return copia.slice(0, limite);
}
