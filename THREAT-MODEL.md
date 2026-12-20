# Modelo de ameaças: Nota 2027 Viva

Site estático (GitHub Pages), cálculo 100% local no navegador, sem
back-end, sem conta, sem coleta. Superfícies: página publicada,
repositório e CI, CSV importado pelo usuário e servidor local de
desenvolvimento (`scripts/serve.mjs`).

- **Canary token (A49) plantado em 20/12/2026:** https://ecx41hirtj1dw10uxx8ecjys5.canarytokens.com/
  Tripwire de detecção (web bug): se alguém acessar, o alerta chega ao
  e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava`
  confere a presença sem acessar a URL.

## Ameaças e controles (A57 a A64)

| Item | Ameaça | Controle |
|---|---|---|
| A57 | XSS pelo CSV importado ou pela busca | Só `textContent` e `createElement`; zero `innerHTML` e `eval` travado em `tests/security.test.js`; CSP `script-src 'self'`, `connect-src 'none'` |
| A58 | CSV hostil (tamanho, linhas, documento ou regime inválido, script) | Tetos duros de 1 MB e 2.000 linhas, validação por linha com motivo, sigla e regime em lista fechada dos 18 documentos e 3 regimes, fuzz de CSV |
| A59 | Prazo errado ou velho exibido como vigente | Fonte e data em cada prazo, validação estrutural dos 18 documentos e 3 regimes, frescor com validade que faz teste falhar e aviso de recorte vencido na interface |
| A60 | Prazo inventado para regime sem data publicada, ou recorte lido como calendário completo | Rótulo de recorte declarado, null com "não publicado no recorte" travado em validação e teste, aviso de conferir o ato vigente e a nota técnica do documento |
| A61 | Segredo vazado no repo ou no histórico | Gitleaks com trava A51, TruffleHog verified/unknown, secret scanning e push protection, pre-commit |
| A62 | Cadeia de suprimentos comprometida | Actions fixadas por SHA e `actions.lock`, Dependabot com cooldown, npm audit, Trivy, Socket Firewall, SBOM, dependency-review, Scorecard, zizmor |
| A63 | Servidor local lido por site externo (DNS rebinding) ou path traversal | Trava de Host/Origin loopback, confinamento com separador e realpath, dotfiles nunca servidos (só `.well-known`), testes dedicados |
| A64 | Clickjacking ou incorporação da página | Frame-buster no `app.mjs` (Pages não permite `frame-ancestors`); CSP via meta sem diretiva que gere ruído no console |

## Fora de escopo (superfície inexistente)

Autenticação, banco de dados, API, pagamento, upload para servidor e
modelo de IA não existem neste produto. A lista de documentos do
usuário nunca sai do navegador; exportação é arquivo local.

## Risco residual conhecido

O GitHub Pages não permite headers de segurança próprios; a compensação
é CSP via meta, frame-buster e ZAP baseline no CI (falha em HIGH). O
recorte depende das fontes de 14/12/2026: datas do Simples e do MEI
para 14 documentos não estavam confirmadas nelas, e o painel declara
esse limite em vez de preencher com prazo inventado.
