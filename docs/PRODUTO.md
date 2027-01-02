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

## Escolha, prazo, pontuação, metas e jornada, 02/01/2027

### Análise conjunta de escolha

Decisão que esta análise sustenta: montar o painel mantido de prazos dos documentos fiscais sem adivinhar o que o contador valoriza entre cobertura, alerta de mudança e cruzamento com a carteira dele. Em vez de perguntar atributo por atributo, a pessoa escolhe entre perfis completos combinados, e a troca aceita em cada escolha revela o peso de cada atributo.
Quem escolhe: contador e analista fiscal que precisam saber, documento a documento e regime a regime, quando IBS e CBS passam a ser obrigatórios. Só entra na amostra quem vive a situação descrita, com triagem registrada junto das respostas.
Atributos e níveis, tirados do produto real e das candidatas registradas neste documento:

- cobertura de documentos e regimes: os 18 documentos do Ato Conjunto com Simples, MEI e regime regular; ou só os documentos do Simples; ou só NF-e e NFS-e.
- detalhe de cada prazo: fonte, data, finalidade e o que muda em cada regime; ou só a data; ou só o mês de vigência.
- aviso de mudança: alerta quando ato ou nota técnica mudar um prazo do recorte; ou revisão mensal sem alerta; ou painel parado na coleta.
- cruzamento com a carteira: CSV local dos documentos do escritório cruzado no navegador; ou filtro manual por regime; ou nenhum cruzamento.
- preço do painel mantido por ano: menor, intermediário ou maior dentro da faixa que a coleta de sensibilidade de preço indicar, sem valor fechado antes dela.

Proibição declarada antes de montar os perfis: nenhum perfil inventa data onde o recorte não confirmou, esconde o documento sem data de destaque ou apresenta o painel como substituto do ato vigente. Combinação proibida não entra em perfil nenhum, nem para testar limite.
Tarefa de escolha: em cada tarefa, dois ou três perfis completos lado a lado, mais a opção de não escolher nenhum. Estimativa de planejamento: 10 tarefas por pessoa, ordem dos perfis variando entre pessoas e perfil repetido de conferência no meio, sem aviso.
Hipótese declarada antes da coleta: alerta de mudança com fonte pesa mais que exportação bonita, e marcar não publicado no recorte é obrigação de honestidade, não fraqueza do painel. Hipótese é aposta registrada, não resultado.
Amostra alvo: estimativa de planejamento de 24 pessoas válidas do perfil acima, antes de ler qualquer utilidade. Não é contagem de gente já ouvida.
Leitura, só depois da coleta: utilidades parciais por nível e importância relativa de cada atributo, com a incerteza declarada ao lado. Simulação de perfil novo só dentro dos níveis testados, nunca extrapolando nível que ninguém escolheu. A decisão final cruza utilidade e importância com o custo de construir e manter cada nível e com teste real de uso ou de compra, porque escolha declarada em tarefa não é compra.
Registro: análise não executada até 02/01/2027, sem coleta, sem respondente e sem utilidade calculada. Nenhum número de demanda, preferência ou preço é afirmado aqui. Quando a coleta rodar, amostra real, tarefas aplicadas, utilidades parciais, importância relativa, simulações dentro dos níveis testados e a decisão tomada entram nesta seção, e a hipótese acima é conferida contra o resultado.

### Priorização MoSCoW por prazo fixo

Prazo fechado nomeado: a revisão do recorte até 19/01/2027, validade declarada da coleta de 20/12/2026, antes que o painel ensine prazo velho. A data não se move quando o trabalho aperta; quem cede é o escopo, rebaixando ou cortando requisito pelas categorias abaixo. Nenhuma data de cliente, demanda, usuário, métrica ou preço é afirmada como fato: o marco é do próprio produto e a classificação vale para esse prazo.
Repartição do esforço do prazo, como estimativa de planejamento: Must Have com 55 por cento, no teto de sessenta por cento ou abaixo dele; Should Have com 25 por cento; Could Have com 20 por cento, em torno de vinte por cento como contingência que absorve atraso sem tocar no núcleo. Must Have só entra quando, sem o item, a entrega perde o sentido ou fica ilegal, insegura ou inviável.

#### Must Have, sem o qual a entrega não sai neste prazo

- os 18 documentos com prazo por regime, fonte e data em cada linha: sem a origem ao lado da data, o painel vira boato com layout bonito.
- documento sem data confirmada marcado como não publicado no recorte, com o porquê: data inventada para o MEI faria o escritório preparar o cliente errado.
- aviso de recorte vencido quando a validade de revisão passar: prazo velho sem aviso é pior que painel fora do ar.

#### Should Have, importante e cortável se o prazo apertar

- filtros por regime, categoria e situação da data, com busca tolerante a acento: o contador chega pelo documento do cliente, não pela lista inteira.
- linha do tempo dos sete marcos com contagem regressiva e filtro ao tocar no marco: mostra o que vence primeiro sem ler dezoito fichas.

#### Could Have, contingência em torno de vinte por cento do esforço

- exportação CSV e resumo do filtro atual com fonte e data: leva o recorte para a reunião com o cliente e entra com folga.
- cruzamento do CSV local de documentos do escritório, lido só no navegador: personaliza sem enviar a carteira de ninguém para servidor.

#### Won't Have this time, exclusão registrada para este prazo

- data de obrigatoriedade estimada para documento sem confirmação no recorte: estimativa com cara de prazo oficial é o erro que este painel existe para evitar.
- emissão de documento fiscal ou cálculo de IBS e CBS: o painel organiza prazo e fonte; emitir e calcular são outros sistemas.

Item novo que aparecer no meio do prazo entra na fila e não empurra a data: quem cede é o escopo, nunca o prazo nomeado acima. Mudança de categoria só com registro datado nesta seção e motivo escrito, para a exclusão registrada não voltar por conversa informal.

### Pontuação RICE das iniciativas candidatas

O calendário fiscal de 2027 tem marcos em janeiro, março e 2028, e cada ato novo pode mover um deles. As candidatas foram ordenadas por ninguém ser pego pelo marco errado.

Período nomeado: primeiro trimestre de 2027. Alcance em consultas ao painel estimadas no cenário de planejamento: número declarado como estimativa de planejamento para comparar candidatas, nunca métrica de usuário, demanda ou receita afirmada como fato, porque não há medição de uso registrada neste documento. Impacto por pessoa na escala fixa de 3 maciço, 2 alto, 1 médio, 0,5 baixo e 0,25 mínimo. Confiança em 100, 80 ou 50 por cento conforme a evidência da estimativa. Esforço total de produto, design e engenharia em pessoas-mês, com mínimo de meio mês. Fórmula refeita em cada linha: pontuação igual a alcance vezes impacto vezes confiança, dividido pelo esforço.

| Iniciativa candidata | Alcance estimado | Impacto | Confiança | Esforço em pessoas-mês | Pontuação RICE |
|---|---|---|---|---|---|
| calendário de marcos exportável para a agenda do escritório, por regime | 800 | 1 | 80 por cento | 0,5 | 1280 |
| alerta de mudança de prazo com o antes e o depois e a fonte da alteração | 750 | 2 | 80 por cento | 1 | 1200 |
| comparação lado a lado dos três regimes para o mesmo documento | 650 | 1 | 80 por cento | 1 | 520 |
| histórico de versões do recorte, com o que entrou e saiu em cada revisão | 400 | 1 | 50 por cento | 0,5 | 400 |
| detalhe dos prazos nacionais de cancelamento que valem em 01/01/2028 | 450 | 1 | 80 por cento | 1 | 360 |

Motivo de cada estimativa, na mesma ordem da tabela:

- calendário de marcos exportável para a agenda do escritório, por regime: prazo na agenda avisa sozinho; prazo no painel espera ser lembrado.
- alerta de mudança de prazo com o antes e o depois e a fonte da alteração: quem planejou pelo prazo antigo precisa saber que ele se mexeu.
- comparação lado a lado dos três regimes para o mesmo documento: cliente que muda de regime precisa ver o que muda junto.
- histórico de versões do recorte, com o que entrou e saiu em cada revisão: revisão sem registro vira troca silenciosa de prazo.
- detalhe dos prazos nacionais de cancelamento que valem em 01/01/2028: cancelamento é onde a operação sente a mudança depois da emissão.

Ordenação resultante: 1º calendário de marcos exportável para a agenda do escritório, por regime (1280); 2º alerta de mudança de prazo com o antes e o depois e a fonte da alteração (1200); 3º comparação lado a lado dos três regimes para o mesmo documento (520); 4º histórico de versões do recorte, com o que entrou e saiu em cada revisão (400); 5º detalhe dos prazos nacionais de cancelamento que valem em 01/01/2028 (360). Limiar de corte deste ciclo: pontuação de 300 ou mais entra no próximo ciclo, o que seleciona 5 de 5 candidatas; abaixo do limiar, a iniciativa fica na fila e só sobe com estimativa nova registrada. A ordem não é regra rígida diante de dependência obrigatória ou item indispensável: item fora da ordem exige motivo escrito e datado nesta seção, e a tabela é reavaliada quando qualquer estimativa mudar.

### OKR do ciclo

O rumo do ciclo é o escritório planejar 2027 pelo marco certo de cada documento, sabendo o que ainda não foi publicado. Cobertura com data chutada reprova o objetivo.

Ciclo declarado: primeiro trimestre de 2027, com revisão do recorte até 19/01/2027. Objetivo qualitativo: contador sabe quando cada documento passa a informar IBS e CBS no regime do cliente, com fonte ao lado e sem data inventada.
Resultados-chave mensuráveis, cada um com valor de partida verificável no estado atual do produto, meta do ciclo e evidência fácil de conferir. Nenhum cliente, demanda ou métrica de uso é inventado como fato: partida é o que o repositório mostra hoje e meta é compromisso de produto, não promessa a terceiro.

- Resultado-chave 1: documentos do recorte com fonte e data em todos os regimes exibidos. Partida: 18 documentos do Ato Conjunto RFB/CGIBS número 12/2026 no painel. Meta: 18 de 18 documentos rechecados na revisão, com registro datado. Evidência: base do painel versionada e conferida por teste de frescor.
- Resultado-chave 2: documentos do Simples com data confirmada ou ausência explicada. Partida: 4 dos 18 com data confirmada no Simples, NF-e, NFC-e, NFS-e e CT-e, e nenhum de destaque no MEI neste recorte. Meta: 18 de 18 com data confirmada ou ausência explicada e rechecada. Evidência: ficha de cada documento com a situação da data por regime.
- Resultado-chave 3: dias com o recorte vencido sem aviso visível no painel. Partida: coleta de 20/12/2026 com revisão até 19/01/2027 e aviso de vencimento. Meta: 0 dias vencido sem aviso ao longo do ciclo. Evidência: teste de frescor no CI e captura do aviso conferida como espectador.

Conferência ao longo do ciclo registrada e datada nesta seção, sem transformar a lista em lista de tarefas: resultado-chave descreve resultado, não atividade. Ao fim do ciclo, nota de 0 a 1 por resultado a partir da evidência, com média em torno de 0,6 a 0,7 tratada como sinal de ambição saudável e nota cheia repetida tratada como meta pouco ambiciosa para o ciclo seguinte. A nota nunca avalia pessoa.

### Mapeamento de histórias do usuário (story mapping, A206)

Pessoa da história: contadora com clientes no Simples, no MEI e no regime regular perguntando quando a nota muda. Começo nomeado: ouvir que o Ato Conjunto consolidou as regras dos documentos fiscais. Fim nomeado: montar o plano de adequação de cada cliente pelo marco do regime dele. A espinha dorsal abaixo conta os passos na ordem em que a pessoa os vive, da esquerda para a direita, cada passo com frase curta de verbo e não nome de funcionalidade. Os detalhes pendurados em cada passo vão de cima para baixo, do indispensável ao refinamento, e os cortes horizontais formam fatias de entrega que atravessam a jornada inteira em vez de entregar uma parte perfeita com o resto faltando.

1. Buscar o documento do cliente:
   - filtrar por regime e categoria.
   - buscar pelo nome sem se preocupar com acento.
2. Ver quando o IBS e o CBS entram:
   - ler a data de cada regime com fonte ao lado.
   - entender o não publicado no recorte quando faltar data.
3. Comparar com os outros marcos:
   - andar pela linha do tempo dos sete marcos.
   - ver o que vence em janeiro e o que só vence em março.
4. Levar para a carteira:
   - cruzar o CSV local de documentos do escritório.
   - exportar o resumo do filtro com fonte e data.
5. Voltar na revisão do recorte:
   - ver o aviso de validade e o que mudou.
   - replanejar o cliente cujo marco se mexeu.

Cortes de entrega, do esqueleto que anda ao refinamento:
- Esqueleto que anda: buscar um documento, ver o prazo por regime com fonte e saber o que não foi publicado.
- Fatia seguinte: linha do tempo dos marcos, filtros e exportação do recorte do escritório.
- Fatia posterior: alerta de mudança e calendário de marcos na agenda.

Lacuna nomeada no mapa: a mudança de prazo ainda depende de voltar ao painel; sem alerta, quem planejou em janeiro pode não ver o marco novo. Lacuna escrita é trabalho visível na fila, nunca passo escondido da jornada. Quando um passo mudar de lugar ou uma fatia for cortada, o mapa é atualizado nesta seção com data e motivo, e a fatia entregue continua atravessando a história do começo ao fim.
