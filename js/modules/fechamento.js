export function situacaoDoMes(data, mesAtual) {
  const anoEMes = data.slice(0, 7);

  if (anoEMes === mesAtual) {
    return "atual";
  }
  if (anoEMes < mesAtual) {
    return "fechado";
  }
  return "futuro";
}
