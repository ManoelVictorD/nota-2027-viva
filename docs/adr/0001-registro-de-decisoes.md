# ADR 0001: Registro de decisões de arquitetura

Status: aceito (2026-12-20, elevação ESP-02).

## Contexto
Painel imersivo dos 18 documentos fiscais do Ato Conjunto RFB/CGIBS
nº 12/2026, com prazo de IBS/CBS por regime, recorte declarado, fonte
e data em cada prazo. Site estático, zero dependência de runtime, que
evolui com auditorias recorrentes de especialistas (ESP-01 a ESP-21).
Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra fica puro e testável; borda (UI, disco) depende do
núcleo, nunca o contrário. Linha do tempo é própria, sem biblioteca externa, para manter CSP
fechada e custo zero. Prazo sem fonte confirmada nunca se apresenta
como data: entra como não publicado no recorte.

## Consequência
Histórico auditável; revisão de arquitetura compara código e ADR.
