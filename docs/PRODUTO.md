# Produto: Nota 2027 Viva

Painel imersivo dos 18 documentos fiscais eletrônicos do Ato Conjunto
RFB/CGIBS nº 12/2026, com data de obrigatoriedade de IBS/CBS por regime
(Simples, MEI e regime regular), o que muda em cada documento, contagem
regressiva e recorte declarado com fonte e data em cada prazo. Site
estático, zero dependência de runtime.

## Persona
Contador, dono de PME e fornecedor de sistema emissor que precisa saber,
para os documentos que a empresa emite e para o regime dela, a partir de
quando a nota informa IBS e CBS, sem caçar ato por ato.

## Métrica de sucesso
A pessoa escolhe o regime, encontra o documento, entende o prazo, o que
muda e onde conferir, e sai sabendo quais datas a fonte ainda não
publica para o regime dela, sem prazo inventado.

## Critérios de aceite
- 18 documentos, NFS-e do Simples em 01/01/2027 e NF-e, NFC-e e CT-e do
  Simples em 01/03/2027, com fonte e data.
- Nenhum prazo inventado: regime sem data confirmada entra como não
  publicado no recorte (MEI 0 com data, Simples 4, regime regular 17).
- Recorte vencido dito em texto, com caminho oficial.
- Acessível por teclado, cor sempre com rótulo, movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando preciso saber a partir de quando cada documento informa IBS e CBS no meu regime, quero o mapa com fonte e data, para planejar sem caçar ato por ato.

Métrica North Star: Consultas por regime e documento concluídas com a data ou o não publicado explícito.

Métrica de guarda: Nenhum prazo é inventado: regime sem data confirmada aparece como não publicado no recorte.

