// app.mjs: interface. Sem HTML injetado: textContent + createElement.
import {
  categoriaPorId, contagensDoRecorte, estadoFrescor, filtrarDocumentos,
  formatarNumero, formatarPct, fracaoBarra, gerarCsvDocumentos,
  gerarResumoTexto, ordenarDocumentos, participacaoCategoria,
  prazoDoDocumento, proximoMarco, regimePorId, rotuloContagem,
  seriePorCategoria,
} from "./analytics.mjs";
import {
  AVISO, CATEGORIAS, DOCUMENTOS, FONTE_ATO, FRESCOR, KPIS, MARCOS,
} from "./data.mjs";
import { analisarCsvDocumentos } from "./pipeline.mjs";
import { montarCarregando, linhaVazia } from "./estados.mjs";

if (window.top !== window.self) {
  try { window.top.location.href = window.self.location.href; } catch { /* cross-origin: segue */ }
}

/** @returns {HTMLElement & HTMLInputElement & HTMLSelectElement} */
const $ = (id) => /** @type {any} */ (document.getElementById(id));
function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
}

const hojeISO = new Date().toISOString().slice(0, 10);
const frescor = estadoFrescor(hojeISO);
$("frescor-aviso").textContent = frescor.dentroDaValidadeDoRecorte
  ? "Recorte dentro da validade de revisão: coletado em 20/12/2026, revisar até 19/01/2027. Confira o ato vigente antes de emitir."
  : "Recorte vencido para decisão: a validade de revisão terminou em 19/01/2027. Confira o ato vigente antes de emitir.";
$("hero-fonte").textContent =
  `Fonte dos prazos: ${FONTE_ATO.nome} (período: ${FONTE_ATO.periodo}). ` +
  `Recorte coletado em 20/12/2026, revisar até 19/01/2027.`;

const kpis = $("kpis");
kpis.replaceChildren();
for (const k of KPIS) {
  const card = el("article", "kpi");
  card.append(
    el("div", "kpi-valor", k.valor),
    el("div", "kpi-rotulo", k.rotulo),
    el("p", "kpi-detalhe", k.detalhe),
    el("p", "kpi-fonte", `Fonte: ${k.fonte} · ${k.dataFonte}`),
  );
  kpis.append(card);
}

// Linha do tempo: cada marco filtra o regime correspondente.
const REGIME_DO_MARCO = ["regular", "regular", "simples", "regular", "simples", "simples", "regular"];
const marcosCaixa = $("marcos");
MARCOS.forEach((marco, indice) => {
  const bloco = el("button", "marco");
  bloco.type = "button";
  bloco.dataset.passou = String(rotuloContagem(marco.dataISO, hojeISO).startsWith("passou"));
  bloco.append(
    el("div", "marco-data", marco.rotulo),
    el("div", "marco-titulo", marco.titulo),
    el("div", "marco-contagem", rotuloContagem(marco.dataISO, hojeISO)),
    el("span", "sr-only", ". Filtrar documentos deste regime."),
  );
  bloco.addEventListener("click", () => {
    $("filtro-tipo").value = REGIME_DO_MARCO[indice];
    renderizarFiltro();
    $("explorar").scrollIntoView({ block: "start" });
  });
  marcosCaixa.append(bloco);
});
const proximo = proximoMarco(hojeISO);
$("proximo-marco").textContent = proximo
  ? `Próximo marco: ${proximo.rotulo}, ${proximo.titulo.toLowerCase()} (${rotuloContagem(proximo.dataISO, hojeISO)}).`
  : "Todos os marcos do recorte já passaram: confira o calendário vigente.";

const selectCategoria = $("filtro-nivel");
for (const c of CATEGORIAS) {
  const opcao = el("option", null, c.rotulo);
  opcao.value = c.id;
  selectCategoria.append(opcao);
}
$("aviso").textContent = AVISO;

let exibidos = ordenarDocumentos(DOCUMENTOS);
let regimeAtual = "regular";

function renderizarDetalhe(documento) {
  const caixa = $("detalhe");
  caixa.replaceChildren();
  if (!documento) {
    caixa.dataset.tipo = "";
    caixa.append(
      el("h3", null, "Nenhum documento selecionado"),
      el("p", null, "Ajuste os filtros ou a busca e toque em Detalhe num documento para ver finalidade, o que muda e o prazo em cada regime."),
    );
    return;
  }
  caixa.dataset.tipo = documento.categoria;
  const prazos = el("ul", "detalhe-prazos");
  for (const regimeId of ["regular", "simples", "mei"]) {
    const prazo = prazoDoDocumento(documento, regimeId);
    prazos.append(el("li", null,
      `${regimePorId(regimeId).rotulo}: ${prazo.rotulo} (${rotuloContagem(prazo.dataISO, hojeISO)}). ${prazo.nota}`));
  }
  caixa.append(
    el("h3", null, `${documento.sigla}: ${documento.nome}${documento.modelo ? `, modelo ${documento.modelo}` : ""}`),
    el("p", "medida", `${categoriaPorId(documento.categoria).rotulo}. ${documento.finalidade}`),
    el("p", null, `O que muda: ${documento.muda}`),
    el("p", null, "Prazo por regime:"),
    prazos,
    el("p", "fonte", `Fonte: ${documento.fonte} · ${documento.dataFonte}. Confira a nota técnica vigente do documento antes de emitir.`),
  );
}

function renderizarFiltro() {
  const regime = $("filtro-tipo").value;
  regimeAtual = regime === "todos" ? "regular" : regime;
  const filtro = {
    regime,
    categoria: $("filtro-nivel").value,
    situacao: $("filtro-uf").value,
    busca: $("busca").value,
  };
  exibidos = ordenarDocumentos(filtrarDocumentos(DOCUMENTOS, filtro));
  const contagens = contagensDoRecorte();
  const rotuloRegime = regimePorId(regimeAtual).rotulo;
  const resultado = $("resultado");
  resultado.replaceChildren(el("p", null,
    exibidos.length
      ? `${exibidos.length} de ${contagens.total} documentos. No ${rotuloRegime}: ${contagens.porRegime[regimeAtual].comData} com data confirmada e ${contagens.porRegime[regimeAtual].semData} não publicados no recorte.`
      : "Nenhum documento bate com esse filtro. Limpe a busca ou volte os filtros para todos."));
  const corpo = $("tabela-documentos").querySelector("tbody");
  corpo.replaceChildren();
  if (!exibidos.length) {
    corpo.append(linhaVazia(document, 5, "Nenhum documento nesse filtro.",
      "Ajuste regime, categoria, situação ou busca para ver os 18 documentos."));
    renderizarDetalhe(null);
    return;
  }
  for (const d of exibidos) {
    const prazo = prazoDoDocumento(d, regimeAtual);
    const tr = el("tr");
    tr.append(
      el("td", null, `${d.sigla}${d.modelo ? ` (${d.modelo})` : ""}`),
      el("td", null, categoriaPorId(d.categoria).rotulo),
      el("td", prazo.dataISO ? "prazo-data" : "prazo-sem-data", prazo.rotulo),
      el("td", null, rotuloContagem(prazo.dataISO, hojeISO)),
    );
    const tdBotao = el("td");
    const botao = el("button", "btn-detalhe", "Detalhe");
    botao.type = "button";
    botao.setAttribute("aria-label", `Ver detalhe e prazos de ${d.sigla}`);
    botao.addEventListener("click", () => renderizarDetalhe(d));
    tdBotao.append(botao);
    tr.append(tdBotao);
    corpo.append(tr);
  }
  renderizarDetalhe(exibidos[0]);
}

for (const id of ["filtro-tipo", "filtro-nivel", "filtro-uf", "busca"]) {
  $(id).addEventListener("input", renderizarFiltro);
  $(id).addEventListener("change", renderizarFiltro);
}
renderizarFiltro();
$("resultado").setAttribute("aria-busy", "false");

$("btn-copiar").addEventListener("click", async () => {
  const status = $("acao-status");
  try {
    await navigator.clipboard.writeText(gerarResumoTexto(exibidos, AVISO, regimeAtual, hojeISO));
    status.textContent = "Resumo copiado.";
  } catch {
    status.textContent = "Não foi possível copiar neste navegador.";
  }
});
$("btn-csv").addEventListener("click", () => {
  const blob = new Blob([gerarCsvDocumentos(exibidos, regimeAtual)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = el("a");
  a.href = url;
  a.download = `nota-2027-viva-documentos-${regimeAtual}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  $("acao-status").textContent = "CSV baixado.";
});

const tetoCategoria = Math.max(...seriePorCategoria().map((c) => c.total));
const contagensCaixa = $("contagens");
for (const c of seriePorCategoria()) {
  const linha = el("div", "contagem");
  linha.dataset.tipo = c.id;
  const texto = el("div");
  const nome = el("div", "contagem-nome");
  const ponto = el("span", "contagem-ponto");
  ponto.setAttribute("aria-hidden", "true");
  nome.append(ponto, el("span", null, c.rotulo));
  texto.append(nome, el("p", "contagem-leitura", c.siglas.join(", ")));
  const trilho = el("div", "contagem-trilho");
  trilho.setAttribute("role", "img");
  trilho.setAttribute("aria-label", `${c.rotulo}: ${formatarNumero(c.total)} documentos`);
  const barra = el("div", "contagem-barra");
  barra.style.width = `${(fracaoBarra(c.total, tetoCategoria) * 100).toFixed(1)}%`;
  trilho.append(barra);
  const valor = el("div", "contagem-valor", formatarNumero(c.total));
  valor.append(el("small", null, `documentos, ${formatarPct(participacaoCategoria(c.id))} dos 18`));
  linha.append(texto, trilho, valor);
  contagensCaixa.append(linha);
}

function analisarLista(texto) {
  const status = $("csv-status");
  const corpo = $("tabela-importados").querySelector("tbody");
  const { linhas, rejeitadas, erro, comData } = analisarCsvDocumentos(texto, hojeISO);
  corpo.replaceChildren();
  if (erro) {
    status.textContent = `Importação recusada: ${erro}.`;
    corpo.append(linhaVazia(document, 3, "Nenhuma lista cruzada.",
      "Confira o CSV e tente de novo."));
    return;
  }
  for (const linha of linhas) {
    const tr = el("tr");
    for (const celula of [linha.sigla, linha.rotuloRegime, linha.leitura]) {
      tr.append(el("td", null, celula));
    }
    corpo.append(tr);
  }
  if (!linhas.length) {
    corpo.append(linhaVazia(document, 3, "Nenhum documento válido no CSV.",
      "Confira o cabeçalho documento;regime e tente de novo."));
  }
  const rejeitadasTxt = rejeitadas.length
    ? ` ${rejeitadas.length} linha(s) rejeitada(s): ${rejeitadas.map((r) => `linha ${r.numero} (${r.motivo})`).join("; ")}.`
    : "";
  status.textContent = linhas.length
    ? `${linhas.length} documento(s) cruzado(s); ${comData} com data confirmada no recorte.${rejeitadasTxt}`
    : `Nenhum documento válido.${rejeitadasTxt}`;
}
$("btn-importar").addEventListener("click", () => analisarLista($("csv-texto").value));
$("csv-arquivo").addEventListener("change", async (evento) => {
  const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
  if (!arquivo) return;
  if (arquivo.size > 1_000_000) {
    $("csv-status").textContent = "Importação recusada: arquivo acima do teto de 1 MB.";
    return;
  }
  const corpo = $("tabela-importados").querySelector("tbody");
  const tr = el("tr");
  const td = el("td");
  td.colSpan = 3;
  td.append(montarCarregando(document, "Carregando a lista do arquivo…"));
  tr.append(td);
  corpo.replaceChildren(tr);
  $("tabela-importados").setAttribute("aria-busy", "true");
  try {
    analisarLista(await arquivo.text());
  } catch {
    $("csv-status").textContent = "Não foi possível ler o arquivo. Confira o CSV e tente de novo.";
  } finally {
    $("tabela-importados").setAttribute("aria-busy", "false");
  }
});

const ITENS_CHECKLIST = [
  "Liste os documentos que a sua empresa realmente emite: ninguém emite os 18.",
  "Confira a data do seu regime, não a do vizinho: Simples, MEI e regime regular têm calendários diferentes.",
  "Teste a emissão em homologação com a classificação de IBS/CBS de cada item antes do prazo.",
  "MEI na NF-e e na NFC-e: o grupo IBSCBS não deve ser informado (CRT 4); confirme na nota técnica vigente.",
  "NFS-e do Simples e do MEI vai ao emissor nacional, mesmo em município com emissor local conveniado.",
  "Nota autorizada sem IBS/CBS não prova preenchimento facultativo: obrigação e rejeição têm calendários próprios.",
  `Guarde a fonte e a data de cada prazo conferido: recorte de ${FONTE_ATO.data}, revisar até 19/01/2027.`,
];
const lista = $("checklist");
for (const item of ITENS_CHECKLIST) {
  const li = el("li");
  const rotulo = el("label");
  const caixa = el("input");
  caixa.type = "checkbox";
  rotulo.append(caixa, el("span", null, item));
  li.append(rotulo);
  lista.append(li);
}
$("fontes").textContent =
  `Fontes: ${FONTE_ATO.nome} (fonte primária oficial: ${FONTE_ATO.url}); ` +
  `calendário dos Atos Conjuntos nº 4/2026 e nº 7/2026 conferido em 20/12/2026; ` +
  `recorte com validade de ${FRESCOR.validadeDias} dias para revisão (revisar até 19/01/2027). ` + AVISO;
