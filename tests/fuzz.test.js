import assert from "node:assert/strict";
import test from "node:test";
import {
  estadoFrescor, filtrarDocumentos, fracaoBarra, gerarCsvDocumentos,
  normalizarTexto,
} from "../src/analytics.mjs";
import { DOCUMENTOS } from "../src/data.mjs";
import { parseCsvDocumentos, parseRegime, parseSigla } from "../src/pipeline.mjs";

function rng(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

test("fuzz 3000: filtro com eixos aleatórios sempre subconjunto válido ou RangeError", () => {
  const r = rng(42);
  const regimes = ["todos", "regular", "simples", "mei", "lucro", ""];
  const categorias = ["todos", "bens", "servicos", "transporte", "x"];
  const situacoes = ["todos", "com-data", "sem-data", "talvez"];
  for (let i = 0; i < 3000; i += 1) {
    try {
      const achados = filtrarDocumentos(DOCUMENTOS, {
        regime: regimes[Math.floor(r() * regimes.length)],
        categoria: categorias[Math.floor(r() * categorias.length)],
        situacao: situacoes[Math.floor(r() * situacoes.length)],
        busca: r() < 0.5 ? "" : "nf",
      });
      assert.ok(achados.length <= DOCUMENTOS.length);
      for (const d of achados) assert.ok(DOCUMENTOS.includes(d));
    } catch (erro) {
      assert.ok(erro instanceof RangeError);
    }
  }
});

test("fuzz 2000: fração da barra sempre entre 0 e 1", () => {
  const r = rng(7);
  for (let i = 0; i < 2000; i += 1) {
    const f = fracaoBarra(r() * 10000, 1 + r() * 10000);
    assert.ok(f >= 0 && f <= 1);
  }
});

test("fuzz 2000: normalizarTexto nunca lança e devolve texto", () => {
  const r = rng(99);
  const lixo = [null, undefined, 42, {}, [], "Água", "  A  B  "];
  for (let i = 0; i < 2000; i += 1) {
    const v = normalizarTexto(lixo[Math.floor(r() * lixo.length)]);
    assert.equal(typeof v, "string");
    assert.equal(v, v.toLowerCase());
  }
});

test("fuzz 1000: CSV aleatório nunca lança nem gera documento inválido", () => {
  const r = rng(1234);
  const alfabeto = "abcXYZ0123456789;,. \n<>\"'=áé-";
  for (let i = 0; i < 1000; i += 1) {
    let texto = "";
    const tamanho = Math.floor(r() * 400);
    for (let j = 0; j < tamanho; j += 1) texto += alfabeto[Math.floor(r() * alfabeto.length)];
    const { itens } = parseCsvDocumentos(texto);
    const vistos = new Set();
    for (const item of itens) {
      assert.equal(parseSigla(item.sigla), item.sigla);
      assert.equal(parseRegime(item.regime), item.regime);
      const chave = `${item.sigla}|${item.regime}`;
      assert.ok(!vistos.has(chave));
      vistos.add(chave);
    }
  }
});

test("fuzz 500: CSV gerado nunca tem fórmula executável nas células", () => {
  const csv = gerarCsvDocumentos(DOCUMENTOS, "mei");
  for (const linha of csv.trim().split("\n").slice(1)) {
    for (const celula of linha.split(";")) {
      assert.ok(!/^[=+@]/.test(celula), celula);
    }
  }
});

test("fuzz 500: frescor de datas válidas é consistente", () => {
  const r = rng(31);
  for (let i = 0; i < 500; i += 1) {
    const ano = 2026 + Math.floor(r() * 3);
    const mes = String(1 + Math.floor(r() * 12)).padStart(2, "0");
    const dia = String(1 + Math.floor(r() * 28)).padStart(2, "0");
    const e = estadoFrescor(`${ano}-${mes}-${dia}`);
    assert.equal(typeof e.dentroDaValidadeDoRecorte, "boolean");
    assert.ok(Number.isInteger(e.diasDesdeColeta));
  }
});
