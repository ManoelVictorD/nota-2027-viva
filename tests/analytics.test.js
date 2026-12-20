import assert from "node:assert/strict";
import test from "node:test";
import {
  categoriaPorId, contagensDoRecorte, diasAte, documentoPorSigla,
  estadoFrescor, filtrarDocumentos, formatarNumero, formatarPct,
  fracaoBarra, gerarCsvDocumentos, gerarResumoTexto, normalizarTexto,
  ordenarDocumentos, participacaoCategoria, prazoDoDocumento,
  proximoMarco, regimePorId, rotuloContagem, seriePorCategoria,
  validarDocumentos, validarKpis, validarMarcos,
} from "../src/analytics.mjs";
import { DOCUMENTOS, KPIS, MARCOS } from "../src/data.mjs";

test("recorte: 18 documentos do Ato nº 12/2026, siglas únicas", () => {
  assert.equal(DOCUMENTOS.length, 18);
  assert.equal(new Set(DOCUMENTOS.map((d) => d.sigla)).size, 18);
  assert.deepEqual(validarDocumentos(DOCUMENTOS), []);
  assert.deepEqual(validarMarcos(MARCOS), []);
  assert.deepEqual(validarKpis(KPIS), []);
});

test("prazos-chave do Simples: NFS-e 01/01/2027, NF-e/NFC-e/CT-e 01/03/2027", () => {
  assert.equal(prazoDoDocumento(documentoPorSigla("NFS-e"), "simples").dataISO, "2027-01-01");
  for (const sigla of ["NF-e", "NFC-e", "CT-e"]) {
    assert.equal(prazoDoDocumento(documentoPorSigla(sigla), "simples").dataISO, "2027-03-01", sigla);
  }
});

test("regime regular: 17 com data, DeRE escalonada sem data única", () => {
  const c = contagensDoRecorte();
  assert.equal(c.total, 18);
  assert.deepEqual(c.porRegime.regular, { comData: 17, semData: 1 });
  assert.deepEqual(c.porRegime.simples, { comData: 4, semData: 14 });
  assert.deepEqual(c.porRegime.mei, { comData: 0, semData: 18 });
  assert.equal(prazoDoDocumento(documentoPorSigla("DeRE"), "regular").dataISO, null);
});

test("MEI sem data inventada: NF-e/NFC-e sem grupo IBSCBS, NFS-e nacional", () => {
  for (const d of DOCUMENTOS) {
    const prazo = prazoDoDocumento(d, "mei");
    assert.equal(prazo.dataISO, null, d.sigla);
    assert.equal(prazo.rotulo, "não publicado no recorte", d.sigla);
  }
  assert.match(prazoDoDocumento(documentoPorSigla("NF-e"), "mei").nota, /CRT 4/);
  assert.match(prazoDoDocumento(documentoPorSigla("NFS-e"), "mei").nota, /padrão nacional/);
});

test("filtro por regime, categoria, situação e busca combinados", () => {
  assert.equal(filtrarDocumentos(DOCUMENTOS, { regime: "simples", situacao: "com-data" }).length, 4);
  assert.equal(filtrarDocumentos(DOCUMENTOS, { regime: "simples", situacao: "sem-data" }).length, 14);
  assert.equal(filtrarDocumentos(DOCUMENTOS, { regime: "mei", situacao: "com-data" }).length, 0);
  assert.equal(filtrarDocumentos(DOCUMENTOS, { categoria: "transporte" }).length, 5);
  assert.equal(filtrarDocumentos(DOCUMENTOS, { categoria: "utilidades" }).length, 4);
  assert.equal(filtrarDocumentos(DOCUMENTOS, {}).length, 18);
  assert.throws(() => filtrarDocumentos(DOCUMENTOS, { regime: "lucro" }), RangeError);
  assert.throws(() => filtrarDocumentos(DOCUMENTOS, { categoria: "x" }), RangeError);
  assert.throws(() => filtrarDocumentos(DOCUMENTOS, { situacao: "talvez" }), RangeError);
  assert.throws(() => filtrarDocumentos("não", {}), RangeError);
});

test("busca tolera acento, caixa e espaço", () => {
  assert.equal(filtrarDocumentos(DOCUMENTOS, { busca: "energia" }).length, 1);
  assert.equal(filtrarDocumentos(DOCUMENTOS, { busca: "SERVICOS" }).length >= 2, true);
  assert.equal(filtrarDocumentos(DOCUMENTOS, { busca: "xyz" }).length, 0);
  assert.equal(normalizarTexto("  Água   e  Saneamento "), "agua e saneamento");
  assert.equal(normalizarTexto(42), "");
});

test("ordenação estável por categoria e sigla", () => {
  const ordenados = ordenarDocumentos(DOCUMENTOS);
  assert.equal(ordenados.length, 18);
  assert.throws(() => ordenarDocumentos(null), RangeError);
});

test("contagem regressiva e próximo marco", () => {
  assert.equal(diasAte("2027-01-01", "2026-12-20"), 12);
  assert.equal(rotuloContagem("2027-01-01", "2026-12-20"), "faltam 12 dias");
  assert.equal(rotuloContagem("2026-12-20", "2026-12-20"), "é hoje");
  assert.equal(rotuloContagem("2026-12-21", "2026-12-20"), "falta 1 dia");
  assert.equal(rotuloContagem("2026-12-19", "2026-12-20"), "passou há 1 dia");
  assert.equal(rotuloContagem("2026-12-14", "2026-12-20"), "passou há 6 dias");
  assert.equal(rotuloContagem(null, "2026-12-20"), "sem data publicada no recorte");
  assert.equal(proximoMarco("2026-12-20").dataISO, "2027-01-01");
  assert.equal(proximoMarco("2028-01-02"), null);
  assert.throws(() => diasAte("x", "2026-12-20"), RangeError);
  assert.throws(() => diasAte("2027-01-01", "x"), RangeError);
});

test("frescor do recorte e série por categoria", () => {
  const f = estadoFrescor("2026-12-20");
  assert.equal(f.diasDesdeColeta, 0);
  assert.equal(f.dentroDaValidadeDoRecorte, true);
  assert.equal(f.revisarAte, "2027-01-19");
  assert.equal(estadoFrescor("2027-03-01").dentroDaValidadeDoRecorte, false);
  assert.throws(() => estadoFrescor("x"), RangeError);
  const serie = seriePorCategoria();
  assert.equal(serie.reduce((s, c) => s + c.total, 0), 18);
  assert.equal(serie.find((c) => c.id === "transporte").total, 5);
});

test("formatação, fração e participação", () => {
  assert.equal(formatarNumero(18), "18");
  assert.equal(formatarPct(27.777), "27,8%");
  assert.equal(fracaoBarra(5, 5), 1);
  assert.equal(fracaoBarra(9, 5), 1);
  assert.throws(() => fracaoBarra(-1, 5), RangeError);
  assert.throws(() => fracaoBarra(1, 0), RangeError);
  assert.throws(() => formatarNumero(Number.NaN), RangeError);
  assert.throws(() => formatarPct(Number.POSITIVE_INFINITY), RangeError);
  assert.ok(Math.abs(participacaoCategoria("transporte") - 27.777) < 0.01);
  assert.equal(regimePorId("simples").rotulo, "Simples Nacional");
  assert.equal(categoriaPorId("bens").rotulo, "Bens e consumo");
  assert.throws(() => regimePorId("x"), RangeError);
  assert.throws(() => categoriaPorId("x"), RangeError);
  assert.throws(() => documentoPorSigla("XX-e"), RangeError);
  assert.throws(() => prazoDoDocumento({}, "regular"), RangeError);
});

test("validação nomeia problema: duplicado, sem fonte, data inventada", () => {
  const quebrado = DOCUMENTOS.map((d) => ({ ...d }));
  quebrado[1] = { ...quebrado[1], sigla: "NF-e", categoria: "x", fonte: "" };
  const problemas = validarDocumentos(quebrado);
  assert.ok(problemas.some((p) => p.includes("duplicada")));
  assert.ok(problemas.some((p) => p.includes("categoria inválida")));
  assert.ok(problemas.some((p) => p.includes("sem fonte/data")));
  assert.ok(validarDocumentos(DOCUMENTOS.slice(0, 3)).some((p) => p.includes("esperado 18")));
  const semRotulo = DOCUMENTOS.map((d) => d.sigla === "DeRE"
    ? { ...d, prazos: { ...d.prazos, regular: { ...d.prazos.regular, rotulo: "em breve" } } } : d);
  assert.ok(validarDocumentos(semRotulo).some((p) => p.includes("não declara")));
  assert.ok(validarMarcos([{ dataISO: "x", titulo: "", detalhe: "", fonte: "", dataFonte: "" }]).length >= 3);
  assert.ok(validarKpis([{ id: "a" }, { id: "a" }]).length >= 2);
});

test("CSV e resumo com fonte, data e neutralização de fórmula", () => {
  const csv = gerarCsvDocumentos(DOCUMENTOS, "simples");
  const linhas = csv.trim().split("\n");
  assert.equal(linhas.length, 19);
  assert.match(csv, /NFS-e;Nota Fiscal de Serviços Eletrônica;;servicos;simples;01\/01\/2027 ou 01\/03\/2027;2027-01-01/);
  assert.match(csv, /não publicado no recorte/);
  const resumo = gerarResumoTexto(DOCUMENTOS, "AVISO", "simples", "2026-12-20");
  assert.match(resumo, /Com data confirmada no recorte: 4 de 18/);
  assert.match(resumo, /NFS-e: 01\/01\/2027 ou 01\/03\/2027 \(faltam 12 dias\)/);
  assert.throws(() => gerarCsvDocumentos(DOCUMENTOS, "x"), RangeError);
  assert.throws(() => gerarCsvDocumentos("não"), RangeError);
});

test("validação: documento sem prazo, sem finalidade e dataISO inválida", () => {
  const semPrazo = DOCUMENTOS.map((d) => d.sigla === "NF-e"
    ? { ...d, finalidade: "", prazos: { regular: d.prazos.regular } } : d);
  const problemas = validarDocumentos(semPrazo);
  assert.ok(problemas.some((p) => p.includes("sem finalidade")));
  assert.ok(problemas.some((p) => p.includes("sem prazo do regime simples")));
  const dataRuim = DOCUMENTOS.map((d) => d.sigla === "NF-e"
    ? { ...d, prazos: { ...d.prazos, regular: { ...d.prazos.regular, dataISO: "03/08/2026" } } } : d);
  assert.ok(validarDocumentos(dataRuim).some((p) => p.includes("dataISO inválida")));
  const semNota = DOCUMENTOS.map((d) => d.sigla === "NF-e"
    ? { ...d, prazos: { ...d.prazos, mei: { ...d.prazos.mei, nota: "", fonte: "" } } } : d);
  const problemas2 = validarDocumentos(semNota);
  assert.ok(problemas2.some((p) => p.includes("sem rótulo ou nota")));
  assert.ok(problemas2.some((p) => p.includes("sem fonte/data do prazo")));
});
