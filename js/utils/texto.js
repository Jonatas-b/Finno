const particulas = ["da", "de", "do", "das", "dos", "e"];

export function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function capitalizarNome(nome) {
  const nomeSeparado = nome
    .trim()
    .split(" ")
    .filter((parte) => {
      return parte !== "";
    });
  const nomeFormatado = [];

  for (let index = 0; index < nomeSeparado.length; index++) {
    const palavraMinuscula = nomeSeparado[index].toLowerCase();

    if (particulas.includes(palavraMinuscula) && index !== 0) {
      nomeFormatado.push(palavraMinuscula);
    } else {
      nomeFormatado.push(capitalizarPalavra(palavraMinuscula));
    }
  }

  return nomeFormatado.join(" ");
}

export function escaparHtml(valor) {
  let texto = String(valor);

  texto = texto.replaceAll("&", "&amp;");
  texto = texto.replaceAll("<", "&lt;");
  texto = texto.replaceAll(">", "&gt;");
  texto = texto.replaceAll('"', "&quot;");
  texto = texto.replaceAll("'", "&#39;");

  return texto;
}

// Função espera receber a palavra em minúsculo
function capitalizarPalavra(palavra) {
  const palavraFormatada = [];
  const palavraSeparada = palavra.split("-");

  for (let index = 0; index < palavraSeparada.length; index++) {
    const palavraMinuscula = palavraSeparada[index];
    palavraFormatada.push(capitalizar(palavraMinuscula));
  }
  return palavraFormatada.join("-");
}
