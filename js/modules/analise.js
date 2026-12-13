import { METAS_REGRA_503020, larguraDaBarra, textoPercentualDoGrupo } from "./calculos.js";

export function renderizarRegra503020(resultado) {
  Object.keys(METAS_REGRA_503020).forEach((chave) => {
    const percentual = resultado[chave].percentual;
    const barra = document.getElementById(`${chave}Barra`);
    const texto = document.getElementById(`${chave}Porcentagem`);

    barra.style.width = `${larguraDaBarra(percentual)}%`;
    texto.innerText = textoPercentualDoGrupo(percentual);
  });
}

function criarItemRecomendacao(texto) {
  const li = document.createElement("li");
  const icone = document.createElement("i");
  icone.className = "fa-solid fa-arrow-right";
  li.append(icone, texto);
  return li;
}

export function renderizarRecomendacoes(lista) {
  const listaRecomendacoes = document.getElementById("listaRecomendacoes");
  listaRecomendacoes.innerHTML = "";

  if (lista.length === 0) {
    listaRecomendacoes.append(criarItemRecomendacao("Sem lançamentos neste mês para analisar."));
    return;
  }

  lista.forEach((recomendacao) => {
    listaRecomendacoes.append(criarItemRecomendacao(recomendacao.texto));
  });
}
