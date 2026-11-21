import {
  METAS_REGRA_503020,
  larguraDaBarra,
  textoPercentualDoGrupo,
} from "./calculos.js";

export function renderizarRegra503020(resultado) {
  Object.keys(METAS_REGRA_503020).forEach((chave) => {
    const percentual = resultado[chave].percentual;
    const barra = document.getElementById(`${chave}Barra`);
    const texto = document.getElementById(`${chave}Porcentagem`);

    barra.style.width = `${larguraDaBarra(percentual)}%`;
    texto.innerText = textoPercentualDoGrupo(percentual);
  });
}
