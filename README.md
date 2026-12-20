# Nota 2027 Viva

![Tela inicial em desktop, baseline visual versionada](tests/visual-baselines/desktop.png)

Painel imersivo dos **18 documentos fiscais eletrônicos** do Ato Conjunto
RFB/CGIBS nº 12/2026, com a **data de obrigatoriedade de IBS/CBS por
regime**: Simples Nacional, MEI e regime regular.

**Site:** https://manoelvictord.github.io/nota-2027-viva/

## A dor real

O Ato Conjunto RFB/CGIBS nº 12/2026, de 09/12/2026 e publicado em
14/12/2026, consolidou num texto só as regras de emissão, cancelamento e
eventos de 18 documentos fiscais eletrônicos da Reforma Tributária do
Consumo. Mas a data em que cada documento passa a informar IBS e CBS
**muda por documento e por regime**: a NFS-e do Simples entra em
**01/01/2027** (hipóteses das alíneas d a h), a NF-e, a NFC-e e o CT-e do
Simples em **01/03/2027**, o regime regular começou em 03/08/2026 para
dez documentos e os prazos nacionais de cancelamento só valem em
01/01/2028. Sem mapa único, o contador caça ato por ato e a nota
rejeitada na primeira emissão de janeiro vira venda parada.

## Recorte declarado, sem prazo inventado

Cada prazo carrega **fonte e data**. Documento ou regime sem data
confirmada nas fontes do recorte aparece como **não publicado no
recorte**, nunca com data inventada: no Simples, 4 dos 18 têm data
confirmada (NF-e, NFC-e, NFS-e e CT-e); no MEI, nenhum tem data de
destaque confirmada neste recorte, e o painel diz o porquê (na NF-e e na
NFC-e o grupo IBSCBS não deve ser informado para o MEI, CRT 4; na NFS-e
o MEI já emite pelo padrão nacional). O ato não altera incidência, base
de cálculo, alíquotas nem sujeição passiva, segundo a Receita Federal.
Confira sempre o ato vigente e a nota técnica do seu documento antes de
emitir: nota autorizada sem IBS/CBS não significa preenchimento
facultativo.

## O que o painel mostra

- **Linha do tempo dos prazos** em sete marcos, com contagem regressiva
  calculada no navegador e filtro por regime ao tocar num marco.
- **Filtros por regime, categoria e situação da data e busca** tolerante
  a acento, com detalhe de finalidade, o que muda e o prazo nos três
  regimes, cada um com fonte e data.
- **Documentos por categoria** com valor fora da barra: transporte 5,
  utilidades 4, bens e consumo 3, serviços 2, importação 2, controle 2.
- **Exportação CSV e resumo** do filtro atual, com fonte e data.
- **Seus documentos (CSV local)** `documento;regime` cruzados com o
  recorte, lidos só no navegador.
- **Frescor com validade**: recorte coletado em 20/12/2026, revisar até
  19/01/2027, com aviso de recorte vencido.

## Como rodar

Site estático, zero dependência de runtime (HTML, CSS e JS vanilla):

```bash
npm ci
npm run serve        # http://127.0.0.1:4173/
npm test             # suíte completa
npm run test:coverage
npm run test:mutation
node scripts/export-data.mjs   # regenera data/ a partir de src/
node scripts/ingest.mjs data/modelo-documentos.csv
```

## Estrutura

- `src/data.mjs`: recorte versionado com fonte e data (fonte única).
- `src/analytics.mjs`: filtros, contagens, contagem regressiva, frescor,
  validação e exportações.
- `src/pipeline.mjs`: ingestão defensiva do CSV de documentos.
- `src/estados.mjs`: estados carregando e vazio da interface.
- `src/app.mjs`: interface (só `textContent` e `createElement`).
- `data/`: contexto oficial e exemplos gerados de `src/`.
- `docs/MATRIZ-TESTES.md`: matriz de testes e piso de nascimento.
- `docs/DESIGN.md`: identidade e tokens. `docs/AUDITORIA-ESPECIALIZADA.md`:
  AUD-01 a AUD-09. `docs/ESPECIALISTAS.md`: ESP-01 a ESP-21.
- `THREAT-MODEL.md`, `SECURITY.md`, `INCIDENT-RESPONSE.md`.

## Segurança e privacidade

Cálculo 100% local: nenhum dado sai do navegador (CSP
`connect-src 'none'`), sem conta, sem coleta, sem telemetria. CI com
testes, cobertura com threshold, CodeQL, Semgrep, Gitleaks, TruffleHog,
Trivy, Scorecard, dependency-review, zizmor, axe, regressão visual em
3 viewports e console silencioso.

- **Canary token (A49) plantado em 20/12/2026:** https://ecx41hirtj1dw10uxx8ecjys5.canarytokens.com/
  Tripwire de detecção (web bug): se alguém acessar, o alerta chega ao
  mantenedor. Não acesse.

Licença MIT. Veja `LICENSE`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md), [release e verificação de atestação](docs/RELEASE.md) e [cartão do conjunto de dados](docs/DATASET-CARD.md).
