# Dicionário de dados: Nota 2027 Viva

Fonte: Ato Conjunto RFB/CGIBS nº 12/2026, de 09/12/2026, publicado em
14/12/2026, com o calendário dos Atos Conjuntos nº 4/2026 e nº 7/2026.
Coleta do recorte: 20/12/2026. Frescor: validade de 30 dias para
revisão (revisar até 19/01/2027); o teste de frescor reprova depois do
teto.

| Conjunto | Campos | Significado |
|---|---|---|
| `DOCUMENTOS` | sigla, nome, modelo, categoria, finalidade, muda, prazos, fonte, dataFonte | os 18 documentos do art. 1 do ato; modelo null quando a fonte não traz número |
| `prazos` | regular, simples, mei, cada um com dataISO, rótulo, nota, fonte, dataFonte | data de obrigatoriedade de IBS/CBS por regime; dataISO null é não publicado no recorte, nunca data inventada |
| `MARCOS` | dataISO, rótulo, título, detalhe, fonte, dataFonte | sete marcos da linha do tempo, em ordem |
| `KPIS` | id, rótulo, valor, detalhe, fonte, dataFonte | manchetes do recorte |
| CSV do usuário | documento;regime | lista local cruzada com os prazos, nunca enviada |

Campo novo entra neste dicionário na mesma mudança que o cria.
