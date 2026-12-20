# Teste adversarial: Nota 2027 Viva

Superfície de entrada: filtros, busca e CSV de documentos importado.
Sem servidor, o adversário realista é o arquivo ou texto hostil
tentando injetar script, quebrar a leitura ou fazer prazo não publicado
parecer data confirmada.

Casos cobertos (testes e fuzz determinístico):

- CSV com HTML/script, colunas erradas, documento fora dos 18, regime
  inválido, repetido, arquivo gigante e linhas demais: rejeitado ou
  contado com motivo, nunca executado (`tests/pipeline.test.js`,
  `tests/fuzz.test.js`).
- Busca e filtros com eixos aleatórios: resultado sempre subconjunto
  válido dos 18 documentos, ou RangeError fora do contrato.
- XSS por conteúdo importado: impossível por construção, DOM só com
  `textContent`; teste proíbe `innerHTML`, `eval` e `document.write`.
- Fórmula de planilha no CSV exportado: célula neutralizada com
  apóstrofo, fuzz sobre a exportação.
- Prazo inventado: testes travam 18 documentos, NFS-e do Simples em
  01/01/2027, NF-e e NFC-e do Simples em 01/03/2027 e as contagens por
  regime (MEI 0 com data, Simples 4, regime regular 17); dataISO null
  exige o rótulo "não publicado no recorte" na validação.
- Placeholder ou segredo no histórico: URI de teste só em pedaços;
  Gitleaks e TruffleHog no CI.
- Serve local: trava Host/Origin anti-rebinding, confinamento com
  separador e realpath, dotfiles bloqueados (`tests/serve.test.js`).

Nenhum achado confirmado em aberto nesta versão.
