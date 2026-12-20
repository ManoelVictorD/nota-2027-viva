// analytics.mjs: leitura do recorte fiscal (filtros, contagens,
// contagem regressiva, frescor, validação e exportações). Funções puras
// e validadas: entrada fora do contrato lança RangeError ou vira lista
// de problemas, nunca um prazo silenciosamente errado.
import { CATEGORIAS, DOCUMENTOS, FRESCOR, MARCOS, REGIMES } from "./data.mjs";

function exigir(condicao, mensagem) {
  if (!condicao) throw new RangeError(mensagem);
}

export function normalizarTexto(texto) {
  if (typeof texto !== "string") return "";
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().trim().replace(/\s+/g, " ");
}

export function regimePorId(id) {
  const regime = REGIMES.find((r) => r.id === id);
  exigir(Boolean(regime), `regime desconhecido: ${id}`);
  return regime;
}

export function categoriaPorId(id) {
  const categoria = CATEGORIAS.find((c) => c.id === id);
  exigir(Boolean(categoria), `categoria desconhecida: ${id}`);
  return categoria;
}

export function documentoPorSigla(sigla) {
  const alvo = normalizarTexto(sigla);
  const documento = DOCUMENTOS.find((d) => normalizarTexto(d.sigla) === alvo);
  exigir(Boolean(documento), `documento fora do recorte: ${sigla}`);
  return documento;
}

export function prazoDoDocumento(documento, regime) {
  regimePorId(regime);
  const prazo = documento?.prazos?.[regime];
  exigir(Boolean(prazo), `documento sem prazo para o regime: ${regime}`);
  return prazo;
}

// Filtro: regime, categoria, situação da data e busca (E lógico).
// situacao usa o regime escolhido, ou o regular se nenhum foi escolhido.
export function filtrarDocumentos(lista, { regime = "todos", categoria = "todos", situacao = "todos", busca = "" } = {}) {
  exigir(Array.isArray(lista), "lista de documentos inválida");
  if (regime !== "todos") regimePorId(regime);
  if (categoria !== "todos") categoriaPorId(categoria);
  exigir(["todos", "com-data", "sem-data"].includes(situacao), `situação desconhecida: ${situacao}`);
  const termo = normalizarTexto(busca);
  const regimeDaSituacao = regime === "todos" ? "regular" : regime;
  return lista.filter((d) => {
    if (categoria !== "todos" && d.categoria !== categoria) return false;
    if (situacao !== "todos") {
      const temData = prazoDoDocumento(d, regimeDaSituacao).dataISO !== null;
      if (situacao === "com-data" && !temData) return false;
      if (situacao === "sem-data" && temData) return false;
    }
    if (termo && !normalizarTexto(`${d.sigla} ${d.nome} ${d.finalidade}`).includes(termo)) return false;
    return true;
  });
}

export function ordenarDocumentos(lista) {
  exigir(Array.isArray(lista), "lista de documentos inválida");
  return [...lista].sort((a, b) =>
    a.categoria.localeCompare(b.categoria) || a.sigla.localeCompare(b.sigla, "pt-BR"));
}

export function contagensDoRecorte() {
  const porRegime = {};
  for (const regime of REGIMES) {
    const comData = DOCUMENTOS.filter((d) => d.prazos[regime.id].dataISO !== null).length;
    porRegime[regime.id] = { comData, semData: DOCUMENTOS.length - comData };
  }
  return {
    total: DOCUMENTOS.length,
    categorias: CATEGORIAS.length,
    marcos: MARCOS.length,
    porRegime,
    modelosComNumero: DOCUMENTOS.filter((d) => d.modelo !== null).length,
  };
}

export function seriePorCategoria() {
  return CATEGORIAS.map((c) => ({
    id: c.id,
    rotulo: c.rotulo,
    total: DOCUMENTOS.filter((d) => d.categoria === c.id).length,
    siglas: DOCUMENTOS.filter((d) => d.categoria === c.id).map((d) => d.sigla),
  }));
}

export function diasAte(dataISO, hojeISO) {
  const alvo = Date.parse(`${dataISO}T12:00:00Z`);
  const hoje = Date.parse(`${hojeISO}T12:00:00Z`);
  exigir(Number.isFinite(alvo), "data do marco inválida");
  exigir(Number.isFinite(hoje), "data de hoje inválida");
  return Math.round((alvo - hoje) / 86_400_000);
}

export function rotuloContagem(dataISO, hojeISO) {
  if (dataISO === null) return "sem data publicada no recorte";
  const dias = diasAte(dataISO, hojeISO);
  if (dias === 0) return "é hoje";
  if (dias === 1) return "falta 1 dia";
  if (dias > 1) return `faltam ${dias} dias`;
  if (dias === -1) return "passou há 1 dia";
  return `passou há ${-dias} dias`;
}

export function proximoMarco(hojeISO) {
  const futuros = MARCOS.filter((m) => diasAte(m.dataISO, hojeISO) >= 0)
    .sort((a, b) => a.dataISO.localeCompare(b.dataISO));
  return futuros[0] ?? null;
}

export function estadoFrescor(hojeISO) {
  const hoje = Date.parse(`${hojeISO}T12:00:00Z`);
  exigir(Number.isFinite(hoje), "data inválida");
  const coleta = Date.parse(`${FRESCOR.coletadoEm}T12:00:00Z`);
  const diasDesdeColeta = Math.round((hoje - coleta) / 86_400_000);
  return {
    diasDesdeColeta,
    dentroDaValidadeDoRecorte: diasDesdeColeta >= 0 && diasDesdeColeta <= FRESCOR.validadeDias,
    revisarAte: FRESCOR.revisarAte,
  };
}

export function fracaoBarra(valor, teto) {
  exigir(Number.isFinite(valor) && valor >= 0, "valor não pode ser negativo");
  exigir(Number.isFinite(teto) && teto > 0, "teto deve ser positivo");
  return Math.min(1, valor / teto);
}

const NUMERO = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
export function formatarNumero(valor) {
  exigir(Number.isFinite(valor), "valor não finito");
  return NUMERO.format(valor);
}

export function formatarPct(valor, casas = 1) {
  exigir(Number.isFinite(valor), "valor não finito");
  return `${valor.toFixed(casas).replace(".", ",")}%`;
}

export function participacaoCategoria(id) {
  categoriaPorId(id);
  const total = DOCUMENTOS.filter((d) => d.categoria === id).length;
  return (total / DOCUMENTOS.length) * 100;
}

export function validarDocumentos(lista) {
  const problemas = [];
  if (lista.length !== 18) problemas.push(`Recorte com ${lista.length} documentos, esperado 18`);
  const siglas = new Set();
  for (const d of lista) {
    if (!d.sigla || siglas.has(d.sigla)) problemas.push(`Sigla ausente/duplicada: ${d.sigla}`);
    siglas.add(d.sigla);
    if (!CATEGORIAS.some((c) => c.id === d.categoria)) problemas.push(`${d.sigla}: categoria inválida ${d.categoria}`);
    if (!d.finalidade || !d.muda) problemas.push(`${d.sigla} sem finalidade ou sem o que muda`);
    if (!d.fonte || !d.dataFonte) problemas.push(`${d.sigla} sem fonte/data`);
    for (const regime of REGIMES) {
      const prazo = d.prazos?.[regime.id];
      if (!prazo) { problemas.push(`${d.sigla} sem prazo do regime ${regime.id}`); continue; }
      if (!prazo.fonte || !prazo.dataFonte) problemas.push(`${d.sigla}/${regime.id} sem fonte/data do prazo`);
      if (!prazo.rotulo || !prazo.nota) problemas.push(`${d.sigla}/${regime.id} sem rótulo ou nota do prazo`);
      if (prazo.dataISO === null && prazo.rotulo !== "não publicado no recorte") {
        problemas.push(`${d.sigla}/${regime.id}: sem data mas rótulo não declara não publicado`);
      }
      if (prazo.dataISO !== null && !/^\d{4}-\d{2}-\d{2}$/.test(prazo.dataISO)) {
        problemas.push(`${d.sigla}/${regime.id}: dataISO inválida ${prazo.dataISO}`);
      }
    }
  }
  return problemas;
}

export function validarMarcos(marcos) {
  const problemas = [];
  let anterior = "";
  for (const m of marcos) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(m.dataISO)) problemas.push(`Marco com data inválida: ${m.dataISO}`);
    if (m.dataISO < anterior) problemas.push(`Marco fora de ordem: ${m.dataISO}`);
    anterior = m.dataISO;
    if (!m.titulo || !m.detalhe) problemas.push(`Marco ${m.dataISO} sem título ou detalhe`);
    if (!m.fonte || !m.dataFonte) problemas.push(`Marco ${m.dataISO} sem fonte/data`);
  }
  return problemas;
}

export function validarKpis(kpis) {
  const problemas = [];
  const ids = new Set();
  for (const k of kpis) {
    if (!k.id || ids.has(k.id)) problemas.push(`KPI com id ausente/duplicado: ${k.id}`);
    ids.add(k.id);
    if (!k.rotulo || !k.valor) problemas.push(`KPI ${k.id} sem rótulo/valor`);
    if (!k.fonte || !k.dataFonte) problemas.push(`KPI ${k.id} sem fonte/data`);
  }
  return problemas;
}

function csvCelula(valor) {
  const texto = String(valor ?? "");
  const seguro = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return seguro.replace(/;/g, ",").replace(/\r?\n/g, " ");
}

export function gerarCsvDocumentos(lista, regime = "regular") {
  exigir(Array.isArray(lista), "lista de documentos inválida");
  regimePorId(regime);
  const linhas = [
    "sigla;nome;modelo;categoria;regime;prazo;data_iso;nota;fonte;data_fonte",
    ...ordenarDocumentos(lista).map((d) => {
      const prazo = prazoDoDocumento(d, regime);
      return [
        csvCelula(d.sigla), csvCelula(d.nome), d.modelo ?? "", d.categoria, regime,
        csvCelula(prazo.rotulo), prazo.dataISO ?? "", csvCelula(prazo.nota),
        csvCelula(prazo.fonte), prazo.dataFonte,
      ].join(";");
    }),
  ];
  return linhas.join("\n") + "\n";
}

export function gerarResumoTexto(lista, aviso, regime = "regular", hojeISO = "2026-12-20") {
  const c = contagensDoRecorte();
  const rotuloRegime = regimePorId(regime).rotulo;
  const linhas = [
    `NOTA 2027 VIVA: os 18 documentos do Ato Conjunto RFB/CGIBS nº 12/2026 no regime ${rotuloRegime}`,
    `Com data confirmada no recorte: ${c.porRegime[regime].comData} de ${c.total}; sem data publicada: ${c.porRegime[regime].semData}.`,
    `Documentos exibidos: ${lista.length} de ${c.total}.`,
    ...ordenarDocumentos(lista).map((d) => {
      const prazo = prazoDoDocumento(d, regime);
      return `${d.sigla}: ${prazo.rotulo} (${rotuloContagem(prazo.dataISO, hojeISO)})`;
    }),
    aviso,
  ];
  return linhas.join("\n");
}
