# SLO e recuperação: Nota 2027 Viva

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Capacidade do painel estático (29/12/2026)

São 18 documentos e os marcos do recorte servidos como página
estática, com 0 processos residentes e 0 conexões para drenar. A
demanda de leitura é absorvida pela hospedagem estática e pelo cache
do navegador; não há cálculo por requisição nem fila. Margem de pico
e perda de instância não têm instância onde incidir, e sem Kubernetes
não há orçamento de interrupção de pods. O limite que importa é o
frescor do recorte, com validade declarada. Revisar se o painel ganhar
API, alerta ou conta.

## Quando chamar uma pessoa (ESP-20, 2026-12-30)

Vale chamar quando a data de IBS e CBS de algum regime estiver
trocada no painel publicado, empresas estiverem planejando a virada
com base nela e quem recebe puder corrigir o recorte e republicar no
mesmo dia. Pressa, conserto possivel e leitura errada a vista, os
tres juntos. Fonte oficial ainda sem novidade, com o painel declarando
a validade do recorte, nao e chamado: e espera registrada.
