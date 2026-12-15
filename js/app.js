import { trocaTela } from "./router.js";
import { capitalizar } from "./utils/texto.js";
import { formatarComoMoeda, desformatarMoeda } from "./utils/moeda.js";
import { carregarUsuario, getUserConfig, atualizarDadosUsuario, removerTransacoesDoMes } from "./modules/usuario.js";
import { lancarDespesa, ligarAcoesDaTabela, carregarLancamentos, renderizarResumo, percentualComprometido, cancelarLancamento, definirTipo, estaEditando, encerrarEdicao } from "./modules/transacoes.js";
import { exibirDataAtual, obterMesAtual, converterDataParaEscrita, listarUltimosMeses } from "./utils/data.js";
import { toggleTema } from "./modules/tema.js";
import { categoriaReceita, filtrarPorMes, filtrarPorCategoria, somarValores } from "./modules/filtros.js";
import { calcularResumoDoMes, calcularRegra503020, resumirTransacoes } from "./modules/calculos.js";
import { categorias } from "./utils/categorias.js";
import { atualizarHistorico, iniciarFiltrosHistorico } from "./modules/historico.js";
import { renderizarRegra503020, renderizarRecomendacoes } from "./modules/analise.js";
import { gerarRecomendacoes, selecionarRecomendacoes } from "./modules/recomendacoes.js";

function atualizarInfos() {
  carregarUsuario();
  const userConfig = getUserConfig();

  const transacoes = userConfig.transacoes;
  const mesAtual = obterMesAtual();

  const resumo = calcularResumoDoMes(transacoes, mesAtual, mesAtual, userConfig.salario, userConfig.alerta);

  if (resumo.metaEstourada) {
    document.getElementById("cardMetaEstourada").style.display = "flex";
    document.getElementById("alertaMetaEstourada").innerText = `Você já comprometeu ${Math.round(resumo.percentualGasto)}% do seu salário este mês.`;
  } else {
    document.getElementById("cardMetaEstourada").style.display = "none";
  }

  if (userConfig.tema == "dark") {
    document.documentElement.classList.add("dark");
  }

  document.getElementById("totalGasto").innerText = formatarComoMoeda(resumo.gasto);
  document.getElementById("saldoRestante").innerText = formatarComoMoeda(resumo.saldo);

  if (resumo.saldo < 0) {
    document.getElementById("saldoRestante").style.color = "var(--negativo)";
  } else {
    document.getElementById("saldoRestante").style.color = "var(--texto)";
  }

  document.getElementById("saudacaoNome").innerText = `Olá, ${capitalizar(userConfig.nome)}`;
  document.getElementById("inputName").value = capitalizar(userConfig.nome);
  document.getElementById("salario").innerText = `${formatarComoMoeda(userConfig.salario)}`;
  if (localStorage.length >= 1) document.getElementById("inputSalario").value = formatarComoMoeda(userConfig.salario);

  function selecionarPorTexto() {
    const select = document.getElementById("inputAlerta");
    const textoProcurado = userConfig.alerta;
    for (let i = 0; i < select.options.length; i++) {
      if (select.options[i].text === textoProcurado) {
        select.selectedIndex = i;
        break;
      }
    }
  }
  selecionarPorTexto();

  exibirTabelaGastosPorCategoria(filtrarPorMes(transacoes, mesAtual));
}

function pegarInformacoesDoUser() {
  // Formatar para moeda ao digitar no campo de salário nas configurações
  document.getElementById("inputSalario").addEventListener("input", function (evento) {
    let apenasDigitos = evento.target.value.replace(/\D/g, "");
    let valorEmReais = Number(apenasDigitos) / 100;
    evento.target.value = valorEmReais.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  });

  document.getElementById("btnSalvarInfoUser").addEventListener("click", function () {
    let userName = document.getElementById("inputName").value.trim();
    let salario = document.getElementById("inputSalario").value.trim();
    let alertaComprometimento = document.getElementById("inputAlerta").value.trim();

    atualizarDadosUsuario({
      nome: userName,
      salario: desformatarMoeda(salario),
      alerta: alertaComprometimento,
    });

    atualizarTela();
  });
}

function trocarTipoLancamento() {
  document.getElementById("btnReceita").addEventListener("click", function () {
    definirTipo("receita");
  });
  document.getElementById("btnDespesa").addEventListener("click", function () {
    definirTipo("despesa");
  });
}

function limparTodosDados() {
  document.getElementById("btnDeleteAll").addEventListener("click", function () {
    if (window.confirm("Tem certeza que deseja excluir todos os seus dados? Essa ação não pode ser desfeita!")) {
      localStorage.removeItem("finno_user");
      location.reload();
    }
  });
}

function limparDadosMes() {
  document.getElementById("btnDeleteMes").addEventListener("click", function () {
    const mes = obterMesAtual();
    const nomeMes = converterDataParaEscrita(mes);

    carregarUsuario();
    const quantidade = filtrarPorMes(getUserConfig().transacoes, mes).length;

    if (quantidade === 0) {
      alert(`Não há lançamentos em ${nomeMes} para excluir.`);
      return;
    }

    const termo = quantidade === 1 ? "lançamento" : "lançamentos";
    if (!window.confirm(`Excluir ${quantidade} ${termo} de ${nomeMes}? Essa ação não pode ser desfeita!`)) return;

    removerTransacoesDoMes(mes);
    atualizarTela();
    // A tabela de lançamentos só mostra o mês atual: um item em edição é sempre deste mês
    if (estaEditando()) encerrarEdicao();
  });
}

function exibirTabelaGastosPorCategoria(doMes) {
  let linhas = "";

  for (const [chave, info] of Object.entries(categorias)) {
    const ehReceita = chave === categoriaReceita;
    const total = somarValores(filtrarPorCategoria(doMes, chave));

    linhas += `
      <tr>
        <td class="item-name"><i class="fa-solid fa-circle" style="color: ${info.cor}"></i>${info.label}</td>
        <td style="color: ${ehReceita ? "var(--destaque)" : "var(--negativo)"}">${ehReceita ? "+" : "-"} ${formatarComoMoeda(total)}</td>
      </tr>
    `;
  }

  document.getElementById("tabelaGastosPorCategoria").innerHTML = linhas;
}

function atualizarAnalise() {
  const { salario, transacoes } = getUserConfig();
  const doMes = filtrarPorMes(transacoes, obterMesAtual());
  const resultadoRegra503020 = calcularRegra503020(doMes, salario);
  renderizarRegra503020(resultadoRegra503020);
  renderizarRecomendacoes(selecionarRecomendacoes(gerarRecomendacoes(resultadoRegra503020)));
}

function atualizarTela() {
  atualizarInfos();
  atualizarAnalise();
  carregarLancamentos();
  atualizarHistorico();
  renderizarResumo();
  percentualComprometido();
}

// Inicialização
trocaTela();
toggleTema();
pegarInformacoesDoUser();
limparTodosDados();
limparDadosMes();
iniciarFiltrosHistorico();
lancarDespesa(atualizarTela);
ligarAcoesDaTabela(atualizarTela);
exibirDataAtual();
trocarTipoLancamento();
atualizarTela();
cancelarLancamento();
