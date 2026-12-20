export const labelDeRecorrencia = {
  unica: "Única",
  mensal: "Mensal",
};

export function rotuloDeRecorrencia(chave) {
  if (Object.hasOwn(labelDeRecorrencia, chave)) {
    return labelDeRecorrencia[chave];
  } else {
    return labelDeRecorrencia.unica;
  }
}
