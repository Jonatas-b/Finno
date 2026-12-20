// Regras de cálculo do Finno
import { filtrarDespesas, filtrarReceitas, filtrarPorMesECategoria, somarValores, filtrarPorGrupoCategorias, filtrarPorMes } from "./filtros.js";
import { necessidade, desejo } from "../utils/categorias.js";

const META_PERCENTUAL_PADRAO = 50;
export const METAS_REGRA_503020 = {
  necessidades: 50,
  desejos: 30,
  poupanca: 20,
};

// Converte userConfig.alerta para número
export function lerMetaPercentual(alerta) {
  const meta = parseInt(alerta, 10);
  return Number.isNaN(meta) ? META_PERCENTUAL_PADRAO : meta;
}

// Devolve null quando não existe salário válido (zero, negativo ou ausente)
export function calcularPercentual(valor, salario) {
  if (!(salario > 0)) return null;
  return (valor / salario) * 100;
}

export function resumirTransacoes(lista) {
  return {
    gasto: somarValores(filtrarDespesas(lista)),
    receita: somarValores(filtrarReceitas(lista)),
  };
}

// O salário só vale para o mês atual e posteriores, e só quando há mês escolhido (filtro do histórico)
export function mesTemSalario(mesFiltrado, mesAtual) {
  return mesFiltrado !== "" && mesFiltrado >= mesAtual;
}

export function textoPercentualRestante(percentual) {
  const arredondado = Math.round(percentual);
  return arredondado >= 0 ? `${arredondado}% restante` : `Excedeu ${Math.abs(arredondado)}%`;
}

export function textoPercentualDoGrupo(percentual) {
  if (percentual === null) {
    return "-";
  }
  if (percentual <= 0) {
    return "0%";
  }
  return `${Math.round(percentual)}%`;
}

// Resumo que alimenta os cards. Depende só do mês (mês vazio = todo o período)
export function calcularResumoDoMes(transacoes, mesFiltrado, mesAtual, salario, alerta) {
  const doMes = filtrarPorMesECategoria(transacoes, mesFiltrado, "todos");
  const { gasto, receita } = resumirTransacoes(doMes);
  const meta = lerMetaPercentual(alerta);
  const mostraSalario = mesTemSalario(mesFiltrado, mesAtual);

  if (!mostraSalario) {
    return {
      mostraSalario,
      gasto,
      receita,
      saldo: null,
      percentualGasto: null,
      percentualRestante: null,
      meta,
      metaEstourada: false,
    };
  }

  const saldo = salario - gasto + receita;
  const percentualGasto = calcularPercentual(gasto, salario);
  const percentualRestante = calcularPercentual(saldo, salario);

  return {
    mostraSalario,
    gasto,
    receita,
    saldo,
    percentualGasto,
    percentualRestante,
    meta,
    metaEstourada: percentualGasto !== null && percentualGasto > meta,
  };
}

function montarGrupo(valor, renda, meta) {
  return {
    valor,
    percentual: calcularPercentual(valor, renda),
    meta,
  };
}

export function calcularRegra503020(doMes, salario) {
  const { gasto, receita } = resumirTransacoes(doMes);
  const renda = salario + receita;
  const necessidades = somarValores(filtrarPorGrupoCategorias(doMes, necessidade));
  const desejos = somarValores(filtrarPorGrupoCategorias(doMes, desejo));
  const poupanca = renda - gasto;
  const naoClassificado = gasto - necessidades - desejos;

  return {
    renda,
    necessidades: montarGrupo(necessidades, renda, METAS_REGRA_503020.necessidades),
    desejos: montarGrupo(desejos, renda, METAS_REGRA_503020.desejos),
    poupanca: montarGrupo(poupanca, renda, METAS_REGRA_503020.poupanca),
    naoClassificado,
  };
}

export function grupoEstaNaMeta(chave, percentual) {
  const meta = METAS_REGRA_503020[chave];

  if (meta === undefined) {
    throw new Error(`Grupo desconhecido: ${chave}`);
  }

  if (percentual === null) return null;

  if (chave === "poupanca") {
    return percentual >= meta;
  }

  return percentual <= meta;
}

export function larguraDaBarra(percentual) {
  if (percentual === null || percentual <= 0) {
    return 0;
  }
  if (percentual >= 100) {
    return 100;
  }
  return percentual;
}

export function agruparPorMes(transacoes, meses) {
  const resumoDosMeses = [];

  for (let i = 0; i < meses.length; i++) {
    const doMes = filtrarPorMes(transacoes, meses[i]);
    const { gasto, receita } = resumirTransacoes(doMes);
    const resultado = {
      mes: meses[i],
      gasto,
      receita,
    };

    resumoDosMeses.push(resultado);
  }
  return resumoDosMeses;
}

export function restanteNaMeta(percentualRestante, meta) {
  if (percentualRestante === null) {
    return null;
  }

  return percentualRestante >= 100 - meta;
}
