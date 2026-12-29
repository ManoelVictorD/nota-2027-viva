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

## ESP-01 Produto: práticas vigentes (passada de 26/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros afirmada.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| filtro por regime na linha do tempo | liberação | mantenedor | remover quando o filtro virar caminho único consolidado e testado | marco tocado filtra e marco sem toque mostra todos |
| exportação CSV do filtro atual | ops | mantenedor | remover se a exportação deixar de carregar fonte e data | CSV com fonte e data e tela sem exportação conferidos |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): consultas por regime e documento concluídas com a data de obrigatoriedade de IBS e CBS ou com o não publicado explícito, sempre com fonte e data. Definição registrada sem telemetria coletada hoje; medição local, sem inventar dado.

Oportunidades a partir da dor real:
- a data muda por documento e por regime e o contador caça ato por ato
- regime sem data confirmada pode ser lido como facultativo
- recorte vencido pode ser usado como se fosse vigente
- a carteira de documentos da empresa não cruza sozinha com o mapa

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| painel dos 18 documentos com fonte, data e não publicado explícito | adotada | responde regime e documento sem inventar prazo |
| lista única de datas sem recorte por regime | descartada | esconde justamente a diferença que causa a rejeição |
| calculadora de alíquota de IBS e CBS | descartada | o ato não altera alíquota e sairia do recorte declarado |

Hipótese e teste de suposição com limiar antes de construir: mapa com fonte e data e cruzamento local da carteira faz o contador planejar a virada sem caçar ato por ato. Teste: tarefa com documento e regime dados, achar a data ou o não publicado e a fonte; limiar hipotético de concluir sem consultar outra página. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética com 2 itens por classe nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| data ou não publicado explícito por documento e regime | obrigatória | prazo inventado ou omitido quebra a promessa central |
| fonte e data em cada prazo exibido | obrigatória | sem fonte o painel vira opinião |
| busca tolerante a acento e filtros por regime e categoria | desempenho | quanto mais rápido achar o documento, maior o valor |
| contagem regressiva calculada no navegador | desempenho | aproxima o prazo da decisão de planejamento |
| cruzamento local de CSV com os documentos da empresa | atrativa | traz a carteira real sem enviar dado para fora |
| aviso de recorte vencido com validade declarada | atrativa | protege contra usar mapa velho sem perceber |
| exportação de resumo do filtro | indiferente | ajuda pouco além do CSV; mantida só com custo baixo |
| tema visual do painel | indiferente | não decide o prazo; justificativa registrada |
| preencher data provável onde a fonte não publicou | reversa | transformaria ausência em prazo falso; recusada |
| enviar a carteira da empresa para servidor | reversa | dado fiscal sairia do navegador; recusada |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa de 1 a 10, sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| revisão do recorte antes do vencimento declarado de 19/01/2027 | 10 | 1 | 10,00 |
| guia de leitura do não publicado para o MEI | 8 | 1 | 8,00 |
| alerta de marco próximo por regime escolhido | 7 | 2 | 3,50 |
| comparação lado a lado de dois regimes | 5 | 2 | 2,50 |
| resumo imprimível da carteira cruzada | 4 | 2 | 2,00 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: recorte vence e o painel segue exibido como vigente. Resposta: mitigação: aviso de vencido já declarado e revisão antes da validade; dono: mantenedor.
- Causa: novo ato muda uma data e o mapa fica velho. Resposta: sinal precoce: frescor com validade e fonte datada; decisão: atualizar fonte e data na mesma passada; dono: mantenedor.
- Causa: usuário lê não publicado como facultativo. Resposta: mitigação: texto explícito de que nota autorizada sem IBS e CBS não significa facultativo; dono: mantenedor.
- Causa: CSV da carteira com formato inesperado cruza errado. Resposta: sinal precoce: validação defensiva da ingestão; decisão: erro claro sem cruzar pela metade; dono: mantenedor.
- Causa: documento novo entra no ato e fica fora dos 18. Resposta: mitigação: contagem e categorias conferidas contra a fonte a cada revisão; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| contador quer o mapa por regime antes de ler o ato inteiro | desejabilidade | alta | baixa | tarefa de achar data e fonte de um documento no painel | perseverar se concluir no painel; pivotar a entrada se voltar ao ato |
| fonte e data por prazo bastam para confiar sem conferir tudo | desejabilidade | alta | baixa | observar se a fonte é aberta na tarefa | perseverar com fonte visível; reforçar caminho oficial se houver dúvida |
| recorte versionado acompanha atos novos com revisão curta | factibilidade | média | média | revisar um prazo contra a fonte e medir o esforço | perseverar se o ciclo for curto; simplificar o recorte se travar |
| cruzamento local da carteira é usado sem medo de vazar dado | viabilidade | média | baixa | cruzar CSV de exemplo e observar a reação ao aviso local | perseverar local; encerrar se gerar desconfiança |
| não publicado explícito é entendido como ausência de data | desejabilidade | alta | baixa | perguntar o significado após a tarefa, sem induzir | perseverar no texto atual; reescrever se for lido como facultativo |
| site estático aguenta o uso no pico da virada de regime | viabilidade | média | média | orçamento de performance medido no CI | perseverar estático; otimizar peso se reprovar |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: consultas por regime e documento concluídas com a data de obrigatoriedade de IBS e CBS ou com o não publicado explícito, sempre com fonte e data.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| contador | passa a planejar a virada pelo mapa com fonte | guia de leitura do não publicado | o mapa basta para decidir o próximo passo |
| dono de PME | descobre a data do documento que emite sem caçar ato | cruzamento local da carteira | a carteira cruzada responde sem ajuda |
| fornecedor de emissor | confere o prazo por regime antes de ajustar o sistema | exportação CSV com fonte e data | o CSV entra no planejamento dele |
| mantenedor | revisa o recorte antes do vencimento declarado | aviso de recorte vencido | a validade visível dispara a revisão |

## Teste de porta falsa e sensibilidade de preço, 29/12/2026

### Teste de porta falsa

Funcionalidade candidata, ainda sem demanda provada: aviso de mudança de prazo por documento e regime, disparado quando um recorte novo alterar a data de algum dos 18 documentos que a pessoa acompanha. Ponto de entrada real, no lugar onde a necessidade aparece: linha do tempo dos prazos do painel público, junto ao filtro por regime onde o contador confere a data do documento dele, sugerindo disponibilidade sem afirmar que já existe. Hipótese declarada antes de qualquer exposição: quem confere o prazo hoje quer ser avisado da mudança em vez de voltar ao painel a cada ato novo. Limiar de decisão definido antes da exposição: construir somente se, numa janela de 21 dias, os pedidos de aviso forem pelo menos 30 e superarem metade dos cliques registrados, com expostos, cliques e pedidos de aviso contados na janela e anotados nesta seção antes de decidir. O clique leva a aviso honesto de que ainda não existe, com pedido de aviso opcional, sem cobrar por algo inexistente e sem coletar dado além do pedido. Registro do resultado: não executado até 29/12/2026, nenhum número de expostos, cliques ou pedidos aparece afirmado; quando a janela rodar, hipótese, limiar, contagens e decisão tomada entram nesta seção. Retirada: a porta sai do lugar de exposição ao fim da janela, construída ou não a funcionalidade, e não fica no ar como promessa.

### Sensibilidade de preço de Van Westendorp

Decisão de preço ainda sem faixa provada. Conceito precificado, declarado antes da coleta: versão para escritório contábil com recorte revisado a cada ato novo, aviso de mudança por documento e regime e exportação dos clientes afetados. Unidade de cobrança: reais por mês, por escritório que acompanha a carteira de clientes no painel. Perfil de quem responde: contador e dono de PME que emitem NF-e, NFC-e, NFS-e ou CT-e e acompanham o prazo de IBS e CBS. Tamanho da amostra planejado: estimativa de planejamento: 30 respostas válidas antes de ler qualquer faixa. As quatro perguntas abertas, nesta ordem de leitura: a que preço isso seria barato demais, a ponto de duvidar da qualidade; a que preço seria barato; a que preço seria caro; a que preço seria caro demais para considerar. Resposta fora da ordem crescente entre as quatro conta como inválida, registrada com o motivo e fora das curvas, pelo critério declarado aqui antes da coleta. Com as respostas válidas, as curvas acumuladas das quatro respostas definem a faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; o ponto de indiferença e o ponto ótimo entram somente como referência de percepção, nunca como demanda provada. A decisão final cruza a faixa com custo, margem e teste real de compra antes de qualquer preço publicado. Registro: coleta não executada até 29/12/2026; conceito, unidade, perfil e amostra planejada ficam registrados aqui, e respostas inválidas, curvas, os quatro pontos e a decisão tomada entram nesta seção quando a coleta rodar. Nenhum preço, demanda ou resultado fica afirmado sem essa prova.
