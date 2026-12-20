// Regressão da auditoria especializada de 2026-12-19 (AUD-04), herdada
// do modelo do mesmo tipo: label-content-name-mismatch nos botões de
// filtro e CLS do hero com KPIs pré-renderizados.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KPIS } from "../src/data.mjs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.mjs", import.meta.url), "utf8");

describe("regressão 2026-12-19 label-content-name-mismatch", () => {
  it("botão de marco sem aria-label divergente do texto visível", () => {
    assert.doesNotMatch(app, /bloco\.setAttribute\("aria-label"/);
    assert.match(app, /el\("span", "sr-only", "\. Filtrar documentos deste regime\."\)/);
  });
  it("CLS: hero e KPIs pré-renderizados no HTML, iguais aos dados", () => {
    assert.match(html, /id="frescor-aviso" role="status">Recorte coletado/);
    assert.match(html, /id="hero-fonte">Fonte dos prazos: Ato Conjunto/);
    for (const k of KPIS) assert.ok(html.includes(`>${k.valor}</div>`), k.id);
    assert.match(app, /kpis\.replaceChildren\(\)/);
  });
});
