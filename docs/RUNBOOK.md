# Nota 2027 Viva: roteiro de plantão

Este painel responde uma pergunta com data marcada: a partir de
quando cada um dos 18 documentos fiscais eletrônicos passa a exigir
IBS e CBS, por regime. O Ato Conjunto RFB/CGIBS nº 12/2026 é a fonte;
Simples Nacional, MEI e regime regular têm calendários diferentes, e
misturar os três é o erro que este roteiro existe para evitar.

## O que quebra primeiro na prática

Contagem regressiva zerada ou negativa para documento ainda não
obrigatório costuma ser data interpretada no fuso errado em
`src/estados.mjs`. Documento aparecendo sem data, quando o ato já
publicou o prazo, aponta para `src/data.mjs` desatualizado em relação
ao recorte. E regime trocado na tela, com a data do Simples colada no
MEI, é defeito de apresentação em `src/app.mjs`, não de dado: confira
o CSV exportado antes de corrigir o calendário.

## Diagnóstico em quatro comandos

1. `npm test` roda a suíte que trava as 18 datas e os três regimes.
2. `npm run ingest` relê as fontes declaradas e mostra o que mudou.
3. `npm run export-data` regenera `data/documentos.csv` e
   `data/documentos-simples.csv`; diff inesperado aqui localiza o
   problema na fonte única, não na tela.
4. `npm run serve` sobe o painel local na porta 4173 para olhar o
   resultado como contador olharia, filtrando regime por regime.

Se os testes passam e o CSV está certo, o defeito mora no navegador:
`npm run console-check` e `npm run visual-check` separam erro de
console de regressão visual.

## Publicar e confirmar

Não há servidor próprio: a subida é o workflow `pages.yml` após o
merge na main, servindo a raiz estática. A confirmação pós-publicação
é abrir o site, escolher MEI e verificar que a data exibida é a do
MEI, repetindo para o regime regular. `npm run links` confere os
links para os atos oficiais, que são a prova de cada prazo.

## Sinais de saúde

`uptime.yml` verifica a demonstração de hora em hora; o orçamento de
erro é 1% ao mês, com alerta por taxa de queima descrito em
`docs/SLO.md`. Frescor vencido reprova o CI: prazo fiscal com fonte
velha é pior que página fora do ar, porque induz emissão errada.
Métrica que importa além do uptime: nenhum documento com data sem
fonte e data de conferência ao lado.

## Reverter uma data errada

Rollback de página é republicar o commit anterior pelo Pages. Mas
data fiscal errada pede correção para frente: novo commit em
`src/data.mjs` citando o ato que mudou o prazo, regeneração dos CSVs
e nota no CHANGELOG. Voltar o site sem corrigir o dado só esconde o
erro de quem já anotou a data na agenda da empresa.

## Escalação

Responsável: Manoel Victor Duarte. Quem encontrar divergência contra
o Diário Oficial abre issue com número do ato, artigo e data de
publicação; sem essa citação, a data vigente não muda. Falha de
segurança vai pelo canal privado do `SECURITY.md`, nunca em issue
pública com detalhe explorável.
