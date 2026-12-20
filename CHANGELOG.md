# Changelog: Nota 2027 Viva

Formato baseado em Keep a Changelog e versionamento SemVer. Mudança sem registro aqui é defeito.

## [Não lançado]

### Adicionado

- Performance de campo e quadros longos, fronteira de erro acessível, runbook com alerta por taxa de queima, documentação nos quatro modos, canal de release com verificação de atestação e conferência de links no CI.

## 1.0.0: 2026-12-20

- Nascimento do projeto (lote GitHub 20/12, BI & Dashboards, aprovado
  em 19/12/2026): painel dos 18 documentos fiscais eletrônicos do Ato
  Conjunto RFB/CGIBS nº 12/2026 (publicado em 14/12/2026), com data de
  obrigatoriedade de IBS/CBS por regime (Simples, MEI e regime
  regular), linha do tempo em sete marcos com contagem regressiva,
  filtros por regime, categoria e situação da data, busca tolerante a
  acento, detalhe com finalidade e o que muda, documentos por
  categoria, exportação CSV e resumo, lista do usuário via CSV local e
  checklist. Recorte declarado com fonte e data em cada prazo, sem
  prazo inventado: regime sem data confirmada entra como não publicado
  no recorte.
- Identidade própria: papel fiscal carimbado, nota fiscal picotada com
  carimbo de prazo, cor sempre com rótulo (tokens em `docs/DESIGN.md`).
- Nascimento completo do piso: coverage com threshold, mutação
  Stryker agendada com `break`, axe real no navegador, regressão
  visual em 3 viewports (1440×900, 768×1024, 390×844) com baselines
  pixelmatch e screenshots olhados, orçamento de performance, frescor
  com validade de 30 dias, zero `innerHTML`, UI abaixo de 500 linhas
  por arquivo, estados completos.
- Segurança de nascimento: CI bloqueante completo (Gitleaks e trava
  A51, TruffleHog, Semgrep e CodeQL SARIF, Trivy, zizmor, SBOM,
  actions.lock, console A39, canary-trava), ZAP DAST, Socket,
  pre-commit, Dependabot com cooldown, CODEOWNERS, INCIDENT-RESPONSE,
  THREAT-MODEL A57 a A64, matriz de testes, AUD-01 a AUD-09,
  ESP-01 a ESP-21, security.txt.
- Canário A49 plantado em 20/12/2026 (README, THREAT-MODEL e SECURITY,
  URL nunca acessada).
