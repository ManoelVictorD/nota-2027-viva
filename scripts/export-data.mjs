// export-data.mjs: gera data/ a partir de src/ (fonte única):
// contexto oficial do recorte, CSV dos documentos, resumo e modelo CSV.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  gerarCsvDocumentos, gerarResumoTexto, validarDocumentos, validarKpis,
  validarMarcos,
} from "../src/analytics.mjs";
import { AVISO, DOCUMENTOS, FRESCOR, KPIS, MARCOS } from "../src/data.mjs";

const problemas = [
  ...validarKpis(KPIS), ...validarDocumentos(DOCUMENTOS),
  ...validarMarcos(MARCOS),
];
if (problemas.length) {
  console.error("Dados inválidos:\n" + problemas.join("\n"));
  process.exit(1);
}
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(raiz, "data"), { recursive: true });
const contexto = { frescor: FRESCOR, kpis: KPIS, documentos: DOCUMENTOS, marcos: MARCOS };
writeFileSync(join(raiz, "data", "contexto-oficial.json"),
  JSON.stringify(contexto, null, 2) + "\n", "utf8");
writeFileSync(join(raiz, "data", "documentos.csv"),
  gerarCsvDocumentos(DOCUMENTOS, "regular"), "utf8");
writeFileSync(join(raiz, "data", "documentos-simples.csv"),
  gerarCsvDocumentos(DOCUMENTOS, "simples"), "utf8");
writeFileSync(join(raiz, "data", "resumo-recorte.txt"),
  gerarResumoTexto(DOCUMENTOS, AVISO, "simples") + "\n", "utf8");
const modelo = [
  "documento;regime",
  "NF-e;simples",
  "NFS-e;simples",
  "NFC-e;mei",
].join("\n") + "\n";
writeFileSync(join(raiz, "data", "modelo-documentos.csv"), modelo, "utf8");
console.log("data/contexto-oficial.json, data/documentos.csv, data/documentos-simples.csv, data/resumo-recorte.txt e data/modelo-documentos.csv gerados.");
