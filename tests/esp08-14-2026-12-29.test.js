import assert from "node:assert/strict";
import test from "node:test";
import {
  contagensDoRecorte, diasAte, documentoPorSigla, filtrarDocumentos,
  prazoDoDocumento, proximoMarco, rotuloContagem,
} from "../src/analytics.mjs";
import { DOCUMENTOS } from "../src/data.mjs";

// ESP-14 de 29/12/2026. Ator: o contador montando o mapa de prazos.
// Objetivo: saber, por regime, o que entra em janeiro e o que ainda
// nao tem data publicada no recorte, sem data inventada.
test("caso de uso principal: Simples em janeiro de 2027", () => {
  assert.equal(prazoDoDocumento(documentoPorSigla("NFS-e"), "simples").dataISO, "2027-01-01");
  const doSimples = filtrarDocumentos(DOCUMENTOS, { regime: "simples" });
  assert.ok(doSimples.length > 0);
  assert.equal(contagensDoRecorte().total, 18);
});

test("caso de uso alternativo: busca por sigla e marco seguinte", () => {
  const achados = filtrarDocumentos(DOCUMENTOS, { busca: "nfs-e" });
  assert.ok(achados.some((d) => d.sigla === "NFS-e"));
  const marco = proximoMarco("2026-12-29");
  assert.ok(marco === null || marco.dataISO >= "2026-12-29");
});

test("caso de uso de excecao: regime sem data nao inventa prazo", () => {
  assert.equal(prazoDoDocumento(documentoPorSigla("NFS-e"), "mei").dataISO, null);
  assert.equal(rotuloContagem(null, "2026-12-29"), "sem data publicada no recorte");
});

test("adivinhacao de erro: data quebrada, contagem e fronteira", () => {
  assert.equal(diasAte("2027-01-01", "2027-01-01"), 0);
  assert.equal(rotuloContagem("2027-01-01", "2027-01-01"), "é hoje");
  assert.equal(rotuloContagem("2027-01-02", "2027-01-01"), "falta 1 dia");
  assert.equal(rotuloContagem("2026-12-31", "2027-01-01"), "passou há 1 dia");
  assert.throws(() => diasAte("data-quebrada", "2027-01-01"));
  assert.throws(() => documentoPorSigla("SIGLA-QUE-NAO-EXISTE"));
});
