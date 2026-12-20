# Design: Nota 2027 Viva

Identidade própria, distinta dos dashboards anteriores: **papel fiscal
carimbado**. Hero editorial com nota fiscal picotada desenhada em CSS,
linhas de documento com modelo e prazo, e carimbo vermelho girado de
"prazo por regime". Verde de emissão, dourado de carimbo e vermelho de
prazo são a linguagem de dados, sempre com o prazo escrito ao lado (cor
nunca é o único sinal); tipografia editorial (serifa de display, sans de
leitura e mono nos prazos). Não é grade genérica de cards iguais nem
Power BI tradicional.

## Tokens (`styles.css` `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--papel` | `#f4efe0` | fundo da página, papel pautado |
| `--papel-claro` | `#fbf7ea` | superfícies de seção e tabela |
| `--tinta` | `#1d2a1e` | texto principal e bordas |
| `--tinta-suave` | `#43513f` | texto secundário |
| `--linha` | `#d8cdaa` | bordas e trilhos |
| `--verde` | `#1f6b4a` | emissão, prazo confirmado (com rótulo) |
| `--verde-escuro` | `#14452f` | texto verde sobre fundo claro (AA) |
| `--dourado` | `#8a5a12` | carimbo, aviso de recorte (AA) |
| `--vermelho` | `#a83226` | prazo não publicado e contagem (com rótulo) |
| `--raio` | `14px` | raio padrão de superfícies |
| `--fonte-titulo` | Georgia, serif | títulos, KPI e valores |
| `--fonte-texto` | pilha do sistema | leitura, zero fonte externa |
| `--fonte-numero` | Consolas, mono | prazos e datas |

## Regras de layout

- **Hero editorial:** texto à esquerda, nota fiscal à direita com topo
  verde, linhas tracejadas de documento e carimbo girado. No celular a
  nota desce inteira, sem corte, e o carimbo entra no fluxo.
- **Linha do tempo:** sete marcos clicáveis com ponto de estado (passou
  ou vem), data em mono, título e contagem regressiva escrita.
- **Tabela de prazos:** prazo confirmado em verde mono, não publicado
  em vermelho itálico escrito por extenso, nunca célula vazia.
- **Contagens:** cada linha é grade de três colunas (rótulo com ponto
  de cor, trilho, valor). O valor fica fora da barra; no celular o
  trilho desce para a linha de baixo.
- **Estados:** carregando com skeleton aria-busy, vazio com próxima
  ação, erro com `role="alert"`, foco visível, alvos de toque de pelo
  menos 44px, `prefers-reduced-motion` respeitado, skip-links.
- **Acessibilidade:** axe-core real no navegador reprova violação
  critical/serious nos 3 viewports; contraste AA conferido pelo axe.
