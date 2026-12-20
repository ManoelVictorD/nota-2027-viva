// pipeline.mjs: ingestão defensiva da lista de documentos do usuário
// (CSV local documento;regime) cruzada com o recorte de prazos.
// Nada sai da máquina. Limites duros; linha inválida é rejeitada com
// motivo, nunca quebra a importação nem vira prazo inventado.
import { DOCUMENTOS, LIMITES } from "./data.mjs";
import { normalizarTexto, prazoDoDocumento, regimePorId, rotuloContagem } from "./analytics.mjs";

export const MAX_BYTES_CSV = LIMITES.maxBytesCsv;
export const MAX_LINHAS_CSV = LIMITES.maxLinhasCsv;

const REGIMES_ACEITOS = new Map([
  ["regular", "regular"], ["regime regular", "regular"],
  ["simples", "simples"], ["simples nacional", "simples"],
  ["mei", "mei"],
]);

export function parseRegime(texto) {
  if (typeof texto !== "string") return null;
  return REGIMES_ACEITOS.get(normalizarTexto(texto)) ?? null;
}

export function parseSigla(texto) {
  if (typeof texto !== "string") return null;
  const alvo = normalizarTexto(texto);
  if (!alvo || alvo.length > LIMITES.maxNome) return null;
  const documento = DOCUMENTOS.find((d) => normalizarTexto(d.sigla) === alvo);
  return documento ? documento.sigla : null;
}

export function parseCsvDocumentos(conteudo) {
  if (typeof conteudo !== "string") {
    return { itens: [], rejeitadas: [], erro: "conteúdo inválido" };
  }
  if (new TextEncoder().encode(conteudo).length > MAX_BYTES_CSV) {
    return { itens: [], rejeitadas: [], erro: "arquivo acima do teto de 1 MB" };
  }
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (linhas.length > MAX_LINHAS_CSV) {
    return { itens: [], rejeitadas: [], erro: `acima do teto de ${MAX_LINHAS_CSV} linhas` };
  }
  const itens = [];
  const rejeitadas = [];
  const vistos = new Set();
  linhas.forEach((linha, indice) => {
    const numero = indice + 1;
    const partes = linha.split(";").map((p) => p.trim());
    if (indice === 0 && /^documento$/i.test(normalizarTexto(partes[0]))) return;
    if (partes.length !== 2) {
      rejeitadas.push({ numero, motivo: "esperado documento;regime" });
      return;
    }
    const sigla = parseSigla(partes[0]);
    if (sigla === null) {
      rejeitadas.push({ numero, motivo: "documento fora dos 18 do recorte" });
      return;
    }
    const regime = parseRegime(partes[1]);
    if (regime === null) {
      rejeitadas.push({ numero, motivo: "regime inválido (use regular, simples ou mei)" });
      return;
    }
    const chave = `${sigla}|${regime}`;
    if (vistos.has(chave)) {
      rejeitadas.push({ numero, motivo: "documento repetido no mesmo regime" });
      return;
    }
    vistos.add(chave);
    itens.push({ sigla, regime });
  });
  itens.sort((a, b) => a.sigla.localeCompare(b.sigla, "pt-BR") || a.regime.localeCompare(b.regime));
  return { itens, rejeitadas, erro: null };
}

export function cruzarComRecorte(itens, hojeISO = "2026-12-20") {
  return itens.map((item) => {
    const documento = DOCUMENTOS.find((d) => d.sigla === item.sigla);
    const prazo = prazoDoDocumento(documento, item.regime);
    return {
      ...item,
      nome: documento.nome,
      rotuloRegime: regimePorId(item.regime).rotulo,
      prazoRotulo: prazo.rotulo,
      dataISO: prazo.dataISO,
      comData: prazo.dataISO !== null,
      leitura: prazo.dataISO !== null
        ? `${documento.sigla} no ${regimePorId(item.regime).rotulo}: obrigatoriedade em ${prazo.rotulo} (${rotuloContagem(prazo.dataISO, hojeISO)}).`
        : `${documento.sigla} no ${regimePorId(item.regime).rotulo}: data não publicada no recorte. ${prazo.nota}`,
    };
  });
}

export function analisarCsvDocumentos(texto, hojeISO = "2026-12-20") {
  const { itens, rejeitadas, erro } = parseCsvDocumentos(texto);
  if (erro) return { linhas: [], rejeitadas, erro, comData: 0 };
  const linhas = cruzarComRecorte(itens, hojeISO);
  return {
    linhas,
    rejeitadas,
    erro: null,
    comData: linhas.filter((l) => l.comData).length,
  };
}
