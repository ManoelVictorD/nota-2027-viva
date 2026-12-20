# Pipeline de dados: Nota 2027 Viva

1. **Fonte oficial (manual, versionada):** o Ato Conjunto RFB/CGIBS
   nº 12/2026 (publicado em 14/12/2026) e o calendário dos Atos
   Conjuntos nº 4/2026 e nº 7/2026 entram em `src/data.mjs` com fonte e
   data por prazo: 18 documentos, NFS-e do Simples em 01/01/2027, NF-e,
   NFC-e e CT-e do Simples em 01/03/2027, regime regular desde
   03/08/2026 e cancelamento nacional em 01/01/2028.
   `validarDocumentos`, `validarMarcos` e `validarKpis` reprovam item
   sem fonte/data e data sem rótulo, em teste e no `export-data`.
2. **Recorte declarado:** regime sem data confirmada na fonte entra
   como null com o rótulo "não publicado no recorte", nunca com data
   inventada. O painel não finge calendário completo.
3. **Frescor:** `FRESCOR` declara coleta em 20/12/2026 e validade de
   30 dias (revisar até 19/01/2027); `tests/frescor.test.js` reprova
   após o teto. A interface mostra recorte vencido depois do teto.
4. **Exportação:** `npm run export-data` gera
   `data/contexto-oficial.json`, `data/documentos.csv`,
   `data/documentos-simples.csv`, `data/resumo-recorte.txt` e
   `data/modelo-documentos.csv` a partir de `src/`. Dado derivado
   nunca é editado à mão.
5. **Ingestão do usuário:** CSV `documento;regime` lido localmente
   (navegador ou `scripts/ingest.mjs`), tetos de 1 MB e 2.000 linhas,
   rejeição contada com motivo e cruzamento dito em texto.
6. **Atualização:** ato novo entra com nova fonte, data e frescor,
   testes travando os valores, `data/` regenerado e CHANGELOG.
