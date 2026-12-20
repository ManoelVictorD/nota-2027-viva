# Especialistas por disciplina: nota-2027-viva (A110)

Camada adicional aos 9 auditores AUD-01 a AUD-09 e à auditoria
mecânica: nenhum substitui o outro, ambos crescem, nada diminui.
Achado de especialista que vira critério geral entra também no
auditor ou detector correspondente na mesma passada.

**Amarração:** nascimento em 20/12/2026; vereditos conferidos sobre o
código do nascimento e re-verificados no CI do HEAD publicado.
Referência, decisão e evidência em cada linha; departamento sem
superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | dor real de 14/12/2026: 18 documentos com data de IBS/CBS por regime sem mapa único; recorte declarado sem prazo inventado |
| ESP-02 | Arquitetura de software | PASSA | site estático zero-dep runtime: data, analytics, pipeline, estados e app em módulos puros; ADR 0001 |
| ESP-03 | UX/UI/design system | PASSA | papel fiscal carimbado, nota fiscal picotada, tokens versionados, cor sempre com rótulo, estados completos |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, textContent-only, CSP connect-src none, console zero |
| ESP-05 | Back-end/API | N/A | sem servidor, API ou banco: superfície inexistente |
| ESP-06 | Dados/BI | PASSA | fonte e data em cada prazo, validade de 30 dias que faz teste falhar, data/ gerado de src/, null para não publicado |
| ESP-07 | Mobile | PASSA | responsivo 390×844 conferido visualmente, manifest e service worker versionado |
| ESP-08 | Desktop | N/A | sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | sem firmware ou hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages, CI completo e uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | CSV hostil rejeitado por linha, busca e filtros fuzz, fórmula de planilha neutralizada |
| ESP-12 | Segurança defensiva/AppSec | PASSA | serve local com realpath e denylist de dotfiles, anti-rebinding, canário A49 plantado |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | CSV só no aparelho; sem conta nem envio |
| ESP-14 | QA/testes todas camadas | PASSA | cobertura com threshold, mutação com break, axe, regressão visual 3 viewports, matriz completa |
| ESP-15 | Performance | PASSA | budget de bytes medido e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | axe 0 critical/serious, cor com rótulo, foco visível, aria-busy liberado |
| ESP-17 | Código limpo/higiene | PASSA | lint e typecheck checkJs reais; maior arquivo de UI abaixo de 500 linhas |
| ESP-18 | Documentação/DX | PASSA | arquitetura, pipeline, design, matriz, adversarial, auditoria, arsenal e ADR |
| ESP-19 | Release/supply chain | PASSA | lockfile com integrity, SBOM, actions pinadas por SHA e actions.lock |
| ESP-20 | Observabilidade/incidente | PASSA | uptime com issue de alerta, INCIDENT-RESPONSE, sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | sem modelo, ML ou IA própria: superfície inexistente |

Canário A49 presente em README, THREAT-MODEL e SECURITY, conferido por
leitura de arquivo; URL nunca acessada.

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta nem servidor, IDOR é N/A; corrida N/A sem estado compartilhado; exfiltração bloqueada por CSP `connect-src 'none'` e CSV só no aparelho, fórmula de planilha neutralizada na exportação.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: CSV só no aparelho, base legal, retenção e direitos em `PRIVACY.md`, zero telemetria de terceiros, cálculo determinístico declarado sem IA própria e com revisão humana como canal do art. 20 da LGPD, Shadow AI N/A sem ferramenta de IA no produto.
