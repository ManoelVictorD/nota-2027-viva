// Frescor de dados (A85): recorte com fonte/data em cada prazo e
// validade declarada. O teto obriga revisar o recorte em vez de exibir
// prazo vencido como vigente; a interface mostra o vencido.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { DOCUMENTOS, FRESCOR, KPIS, MARCOS } from "../src/data.mjs";

test("frescor: dentro da validade declarada do recorte", () => {
  const idade = (Date.now() - Date.parse(FRESCOR.coletadoEm)) / 86400000;
  assert.ok(idade >= -1 && idade <= FRESCOR.validadeDias,
    `recorte com ${Math.floor(idade)} dias (validade ${FRESCOR.validadeDias}, revisar até ${FRESCOR.revisarAte}): revisar o calendário fiscal nas fontes oficiais`);
});

test("frescor: data/ gerado bate com src/ e carrega fonte/data", () => {
  const contexto = JSON.parse(
    readFileSync(new URL("../data/contexto-oficial.json", import.meta.url), "utf8"),
  );
  assert.equal(contexto.frescor.coletadoEm, FRESCOR.coletadoEm);
  assert.equal(contexto.kpis.length, KPIS.length);
  assert.equal(contexto.documentos.length, DOCUMENTOS.length);
  assert.equal(contexto.marcos.length, MARCOS.length);
  for (const item of [...contexto.kpis, ...contexto.documentos, ...contexto.marcos]) {
    assert.ok(item.fonte && item.dataFonte, `item sem fonte/data: ${item.id ?? item.sigla}`);
  }
  for (const documento of contexto.documentos) {
    for (const regime of ["regular", "simples", "mei"]) {
      const prazo = documento.prazos[regime];
      assert.ok(prazo.fonte && prazo.dataFonte, `${documento.sigla}/${regime} sem fonte/data`);
    }
  }
});
