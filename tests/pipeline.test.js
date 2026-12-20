import assert from "node:assert/strict";
import test from "node:test";
import {
  analisarCsvDocumentos, cruzarComRecorte, parseCsvDocumentos,
  parseRegime, parseSigla,
} from "../src/pipeline.mjs";

test("parse de sigla e regime tolera caixa e acento", () => {
  assert.equal(parseSigla("nf-e"), "NF-e");
  assert.equal(parseSigla(" NFS-e Via "), "NFS-e Via");
  assert.equal(parseSigla("XX-e"), null);
  assert.equal(parseSigla(42), null);
  assert.equal(parseRegime("Simples Nacional"), "simples");
  assert.equal(parseRegime("regime regular"), "regular");
  assert.equal(parseRegime("MEI"), "mei");
  assert.equal(parseRegime("lucro real"), null);
  assert.equal(parseRegime(null), null);
});

test("CSV válido cruza com prazo e contagem", () => {
  const { linhas, rejeitadas, erro, comData } = analisarCsvDocumentos(
    "documento;regime\nNF-e;simples\nNFS-e;mei\nCT-e;regular", "2026-12-20");
  assert.equal(erro, null);
  assert.equal(rejeitadas.length, 0);
  assert.equal(linhas.length, 3);
  assert.equal(comData, 2);
  assert.match(linhas.find((l) => l.sigla === "NF-e").leitura, /01\/03\/2027 \(faltam 71 dias\)/);
  assert.match(linhas.find((l) => l.sigla === "NFS-e").leitura, /não publicada no recorte/);
});

test("linhas inválidas rejeitadas com motivo, sem quebrar o resto", () => {
  const { itens, rejeitadas, erro } = parseCsvDocumentos(
    "documento;regime\nNF-e;simples\nNF-e;simples\nXX-e;simples\nNFC-e;lucro\nsozinho\n;simples");
  assert.equal(erro, null);
  assert.equal(itens.length, 1);
  assert.equal(rejeitadas.length, 5);
  assert.ok(rejeitadas.some((r) => r.motivo.includes("repetido")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("fora dos 18")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("regime inválido")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("esperado documento;regime")));
});

test("tetos duros: tipo, tamanho e linhas", () => {
  assert.equal(parseCsvDocumentos(42).erro, "conteúdo inválido");
  assert.match(parseCsvDocumentos("a".repeat(1_000_001)).erro, /1 MB/);
  const muitas = Array.from({ length: 2001 }, () => "NF-e;simples").join("\n");
  assert.match(parseCsvDocumentos(muitas).erro, /2000 linhas/);
  const analise = analisarCsvDocumentos(42);
  assert.equal(analise.erro, "conteúdo inválido");
  assert.equal(analise.comData, 0);
});

test("cruzamento direto e CSV sem cabeçalho", () => {
  const linhas = cruzarComRecorte([{ sigla: "Duimp", regime: "regular" }], "2026-12-20");
  assert.equal(linhas[0].dataISO, "2027-01-01");
  assert.equal(linhas[0].comData, true);
  const { itens } = parseCsvDocumentos("BP-e;regular");
  assert.deepEqual(itens, [{ sigla: "BP-e", regime: "regular" }]);
});
