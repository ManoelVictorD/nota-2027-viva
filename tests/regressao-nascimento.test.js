// Regressões de nascimento (20/12/2026): os números da dor real e as
// travas que o painel promete. Se um destes quebrar, o painel mente.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contagensDoRecorte, documentoPorSigla, prazoDoDocumento } from "../src/analytics.mjs";
import { AVISO, DOCUMENTOS, MARCOS } from "../src/data.mjs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("18 documentos, NFS-e Simples 01/01/2027 e NF-e/NFC-e Simples 01/03/2027", () => {
  const c = contagensDoRecorte();
  assert.equal(c.total, 18);
  assert.equal(prazoDoDocumento(documentoPorSigla("NFS-e"), "simples").dataISO, "2027-01-01");
  assert.equal(prazoDoDocumento(documentoPorSigla("NF-e"), "simples").dataISO, "2027-03-01");
  assert.equal(prazoDoDocumento(documentoPorSigla("NFC-e"), "simples").dataISO, "2027-03-01");
  assert.equal(MARCOS.at(-1).dataISO, "2028-01-01");
});

test("sem data inventada: MEI 0 com data, Simples 4, regular 17", () => {
  const c = contagensDoRecorte();
  assert.equal(c.porRegime.mei.comData, 0);
  assert.equal(c.porRegime.simples.comData, 4);
  assert.equal(c.porRegime.regular.comData, 17);
  for (const d of DOCUMENTOS) {
    for (const regime of ["regular", "simples", "mei"]) {
      const prazo = d.prazos[regime];
      if (prazo.dataISO === null) assert.equal(prazo.rotulo, "não publicado no recorte");
    }
  }
});

test("recorte declarado: nunca inventa prazo nem finge calendário completo", () => {
  assert.match(AVISO, /não inventa/);
  const html = ler("index.html");
  assert.match(html, /não publicado no recorte/);
  assert.match(html, /nenhum prazo inventado/);
});

test("cor nunca é o único sinal: prazo e situação escritos", () => {
  const app = ler("src/app.mjs");
  assert.match(app, /prazo-sem-data/);
  assert.match(app, /rotuloContagem/);
  const html = ler("index.html");
  assert.match(html, /Situação da data/);
});

test("recorte vencido é dito em texto, com caminho oficial", () => {
  const app = ler("src/app.mjs");
  assert.match(app, /Recorte vencido para decisão/);
  assert.match(AVISO, /ato vigente/);
});

test("zero rede: CSP fechada e CSS sem recurso externo", () => {
  const html = ler("index.html");
  assert.match(html, /connect-src 'none'/);
  const css = ler("styles.css");
  assert.match(css, /\.marcos/);
  assert.ok(!/url\(https?:/.test(css), "CSS sem recurso externo");
});

test("regiões roláveis focáveis por teclado nos 3 viewports", () => {
  const html = ler("index.html");
  const regioes = html.match(/<div class="tabela-rolavel"[^>]*>/g) ?? [];
  assert.equal(regioes.length, 2);
  for (const regiao of regioes) {
    assert.match(regiao, /tabindex="0"/);
    assert.match(regiao, /role="region"/);
    assert.match(regiao, /aria-label="Tabela rolável:/);
  }
  const axe = ler("scripts/axe-check.mjs");
  assert.match(axe, /width: 390/);
  assert.match(axe, /width: 768/);
  assert.match(axe, /width: 1440/);
});

test("celular: contagem em largura total, sem palavra por linha", () => {
  const css = ler("styles.css");
  const mobile = css.slice(css.indexOf("@media (max-width: 860px)"));
  const regra = mobile.match(/\.contagem \{[^}]*\}/)?.[0] ?? "";
  assert.match(regra, /grid-template-columns: 1fr/);
  const valor = mobile.match(/\.contagem-valor \{[^}]*\}/)?.[0] ?? "";
  assert.match(valor, /text-align: left/);
});

test("identidade própria: papel fiscal carimbado, sem Armadaine", () => {
  const css = ler("styles.css");
  for (const token of ["#f4efe0", "#1d2a1e", "#1f6b4a", "#a83226"]) {
    assert.ok(css.includes(token), `token ausente: ${token}`);
  }
  assert.ok(!css.toLowerCase().includes("armadaine"));
  assert.ok(!css.includes("#0a1628") && !css.includes("#00d4b8"));
  assert.ok(!css.includes("#fff8ee") && !css.includes("#14648c"), "sem paleta do modelo");
});

test("sem form GET: spider não gera atributo controlável (ZAP 10031)", () => {
  const html = ler("index.html");
  assert.ok(!/<form[\s>]/.test(html), "filtros são div, não form submetível");
});
