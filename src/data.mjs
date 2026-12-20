// data.mjs: recorte versionado dos 18 documentos fiscais eletrônicos
// do Ato Conjunto RFB/CGIBS nº 12/2026 (de 09/12/2026, publicado em
// 14/12/2026), com o calendário de obrigatoriedade de IBS/CBS dos Atos
// Conjuntos nº 4/2026 e nº 7/2026. Fonte única: painel, testes e
// exportador leem daqui; data/ é gerado a partir deste arquivo.
//
// RECORTE DECLARADO: cada prazo carrega fonte e data. Documento ou
// regime sem data confirmada na fonte entra como não publicado no
// recorte (null), nunca com data inventada. O ato consolida regras de
// emissão e eventos; não altera incidência, base, alíquotas nem
// sujeição passiva, segundo a Receita Federal em 14/12/2026.

export const FONTE_ATO = Object.freeze({
  nome: "Ato Conjunto RFB/CGIBS nº 12/2026, de 09/12/2026, publicado em 14/12/2026",
  data: "14/12/2026",
  periodo: "calendário de obrigatoriedade de IBS/CBS dos Atos Conjuntos nº 4/2026 e nº 7/2026, conferido em 20/12/2026",
  tipo: "primária",
  url: "https://www.gov.br/receitafederal/",
});

export const FONTE_CALENDARIO = Object.freeze({
  nome: "Calendário de obrigatoriedade dos Atos Conjuntos nº 4/2026 e nº 7/2026, consolidado na divulgação do Ato nº 12/2026",
  data: "14/12/2026",
});

// Frescor (A85): calendário muda por ato novo; validade curta obriga
// revisar o recorte em vez de exibir prazo velho como vigente.
export const FRESCOR = Object.freeze({
  coletadoEm: "2026-12-20",
  validadeDias: 30,
  revisarAte: "2027-01-19",
});

export const REGIMES = Object.freeze([
  Object.freeze({ id: "regular", rotulo: "Regime regular", detalhe: "Calendário geral de IBS/CBS" }),
  Object.freeze({ id: "simples", rotulo: "Simples Nacional", detalhe: "ME e EPP optantes, calendário próprio de 2027" }),
  Object.freeze({ id: "mei", rotulo: "MEI", detalhe: "Microempreendedor individual, regra própria por documento" }),
]);

export const CATEGORIAS = Object.freeze([
  Object.freeze({ id: "bens", rotulo: "Bens e consumo" }),
  Object.freeze({ id: "servicos", rotulo: "Serviços" }),
  Object.freeze({ id: "transporte", rotulo: "Transporte" }),
  Object.freeze({ id: "utilidades", rotulo: "Utilidades" }),
  Object.freeze({ id: "importacao", rotulo: "Importação" }),
  Object.freeze({ id: "controle", rotulo: "Controle e regimes" }),
]);

const NAO_PUBLICADO = "não publicado no recorte";
function prazo(dataISO, rotulo, nota) {
  return Object.freeze({ dataISO, rotulo, nota, fonte: FONTE_CALENDARIO.nome, dataFonte: FONTE_CALENDARIO.data });
}
function semData(nota) {
  return prazo(null, NAO_PUBLICADO, nota);
}
const SIMPLES_GERAL = () => prazo("2027-03-01", "01/03/2027",
  "Demais hipóteses do calendário do Simples (Ato nº 4/2026, art. 1, § 1, com Ato nº 7/2026), incluindo NF-e, NFC-e e CT-e conforme a operação.");
const MEI_NAO = () => semData(
  "Sem data de IBS/CBS para o MEI confirmada neste documento nas fontes do recorte; confira a norma do documento antes de emitir.");
function doc(sigla, nome, modelo, categoria, finalidade, muda, regular, simples, mei) {
  return Object.freeze({
    id: sigla.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    sigla, nome, modelo, categoria, finalidade, muda,
    prazos: Object.freeze({ regular, simples, mei }),
    fonte: FONTE_ATO.nome, dataFonte: FONTE_ATO.data,
  });
}

export const DOCUMENTOS = Object.freeze([
  doc("NF-e", "Nota Fiscal Eletrônica", "55", "bens",
    "Operacoes com bens materiais e demais hipóteses regulamentadas.",
    "Passa a informar classificação, base, alíquotas e valores de IBS e CBS por item, com campos próprios para quem recolhe pelo Simples e para quem optou pelo regime regular.",
    prazo("2026-08-03", "03/08/2026, com exceções", "Regra geral do regime regular; exceções em 01/12/2026, 01/01/2027 (monofásica e importação) conforme a operação."),
    SIMPLES_GERAL(),
    semData("Para o MEI (CRT 4), a Nota Técnica NF-e/NFC-e 2026.005 preve que o grupo IBSCBS não deve ser informado; sem data de destaque no recorte.")),
  doc("NFC-e", "Nota Fiscal de Consumidor Eletrônica", "65", "bens",
    "Fornecimento de bens a consumidor final.",
    "Mesmos campos de IBS/CBS da NF-e no varejo; o caixa precisa classificar cada item antes da primeira venda do prazo.",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    SIMPLES_GERAL(),
    semData("Para o MEI (CRT 4), o grupo IBSCBS não deve ser informado na NFC-e, segundo a Nota Técnica 2026.005; sem data de destaque no recorte.")),
  doc("NFS-e", "Nota Fiscal de Serviços Eletrônica", null, "servicos",
    "Serviços, bens imateriais e demais operações previstas.",
    "Calendário escalonado por hipótese e emissor nacional para MEI e Simples: a DPS vai ao emissor público nacional mesmo em município conveniado com emissor local (art. 28, § 2).",
    prazo("2026-10-01", "01/10/2026, 01/01/2027 ou 01/03/2027", "Conforme a hipótese: serviços com ISS em 01/10/2026; imateriais, locações e demais em 01/01/2027; plataformas, tecnologia e transporte coletivo municipal em 01/03/2027."),
    prazo("2027-01-01", "01/01/2027 ou 01/03/2027", "Hipoteses das alíneas d a h do inciso III em 01/01/2027; serviços específicos das alíneas a a c em 01/03/2027. Emissor nacional obrigatório para ME/EPP desde 01/11/2026 (Resolução CGSN 191/2026)."),
    semData("O MEI já emite NFS-e pelo padrão nacional (emissor web, aplicativo ou API); data de destaque de IBS/CBS para o MEI não publicada no recorte.")),
  doc("CT-e", "Conhecimento de Transporte Eletrônico", "57", "transporte",
    "Transporte de cargas.",
    "Informa IBS/CBS do serviço de transporte; transportadora e embarcador precisam da mesma classificação para não travar o crédito.",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    SIMPLES_GERAL(),
    MEI_NAO()),
  doc("CT-e OS", "Conhecimento de Transporte Eletrônico para Outros Serviços", "67", "transporte",
    "Transporte de pessoas em hipóteses específicas, valores e excesso de bagagem.",
    "Campos de IBS/CBS nos serviços fora do BP-e, com vínculo ao GTV-e no transporte de valores (art. 86).",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    semData("Data do Simples para o CT-e OS não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("BP-e", "Bilhete de Passagem Eletrônico", "63", "transporte",
    "Transporte de passageiros.",
    "Bilhete passa a carregar a informação de IBS/CBS da passagem, conforme a modalidade.",
    prazo("2026-08-03", "03/08/2026 ou 01/03/2027", "Conforme a modalidade de transporte de passageiros."),
    semData("Data do Simples para o BP-e não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("MDF-e", "Manifesto Eletrônico de Documentos Fiscais", "58", "transporte",
    "Controle e vinculação dos documentos de transporte.",
    "Documento de controle logístico: vincula notas e conhecimentos a carga e ao veículo; não e segunda nota de venda.",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    semData("Data do Simples para o MDF-e não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("GTV-e", "Guia de Transporte de Valores Eletrônica", "64", "transporte",
    "Transporte de numerário, bens ou valores por empresas de segurança privada.",
    "Registra valores transportados com vínculo ao CT-e OS; o valor transportado não e a base do serviço contratado.",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    semData("Data do Simples para a GTV-e não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("NF3e", "Nota Fiscal de Energia Elétrica Eletrônica", "66", "utilidades",
    "Distribuicao de energia elétrica.",
    "Conta de luz com campos de IBS/CBS por item de fornecimento.",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    semData("Data do Simples para a NF3e não confirmada nas fontes do recorte; distribuidora costuma estar no regime regular."),
    MEI_NAO()),
  doc("NFCom", "Nota Fiscal Fatura de Serviços de Comunicação Eletrônica", "62", "utilidades",
    "Prestacao de serviços de comunicação.",
    "Fatura de telecom com informação de IBS/CBS do serviço.",
    prazo("2026-10-01", "01/10/2026", "Calendário geral."),
    semData("Data do Simples para a NFCom não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("NFGas", "Nota Fiscal Eletrônica do Gás", "76", "utilidades",
    "Distribuicao de gás canalizado.",
    "Documento novo no calendário: distribuidora de gás passa a informar IBS/CBS na fatura.",
    prazo("2027-01-01", "01/01/2027", "Calendário geral."),
    semData("Data do Simples para a NFGas não confirmada nas fontes do recorte."),
    MEI_NAO()),
  doc("DC-e", "Declaração de Conteúdo Eletrônica", "99", "controle",
    "Transito de bens em hipóteses de remessa por pessoa física.",
    "Registra remessa de pessoa física; não comprova venda tributada nem substitui o documento do transportador.",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    semData("Data do Simples para a DC-e não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("NFS-e Via", "Nota Fiscal de Servico Eletrônica de Exploração de Via", null, "servicos",
    "Serviços de exploração de vias mediante cobrança.",
    "Pedagio e exploração de via com informação de IBS/CBS do serviço.",
    prazo("2026-08-03", "03/08/2026", "Regra geral do regime regular."),
    semData("Data do Simples para a NFS-e Via não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("Duimp", "Declaração Única de Importação", null, "importacao",
    "Registro e controle de operações de importação.",
    "Documento aduaneiro que alimenta a tributação da importação; a NF-e de importação acompanha o mesmo marco.",
    prazo("2027-01-01", "01/01/2027", "Calendário geral."),
    semData("Data do Simples para a Duimp não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("DIR", "Declaração de Importação de Remessa", null, "importacao",
    "Registro de remessas internacionais.",
    "Documento aduaneiro das remessas internacionais, com informação para IBS/CBS da importação.",
    prazo("2026-10-01", "01/10/2026", "Calendário geral."),
    semData("Data do Simples para a DIR não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
  doc("NFAg", "Nota Fiscal de Água e Saneamento Eletrônica", "75", "utilidades",
    "Abastecimento de água e serviços de saneamento.",
    "Conta de água e saneamento com campos de IBS/CBS.",
    prazo("2027-01-01", "01/01/2027", "Calendário geral."),
    semData("Data do Simples para a NFAg não confirmada nas fontes do recorte."),
    MEI_NAO()),
  doc("DeRE", "Declaração de Regimes Específicos", null, "controle",
    "Informacoes de apuração de regimes tributarios específicos.",
    "Não e nota por venda: registra informações periódicas e transacionais da apuração. Simples emite nas hipóteses do art. 163, § 2 (opção pelo regime regular ou excesso de sublimite).",
    semData("Escalonada entre 2026 e 2027 conforme o evento: mensais de nov/2026 entregues em 15/12/2026; transacionais a partir de jan/2027; mensais de jan/2027 com primeira entrega em 15/02/2027. Sem data única no recorte."),
    semData("Simples emite DeRE só nas hipóteses do art. 163, § 2; data única não publicada no recorte."),
    MEI_NAO()),
  doc("NF-e ABI", "Nota Fiscal Eletrônica de Alienação de Bens Imoveis", "77", "bens",
    "Operacoes de alienação imobiliária.",
    "Documento próprio para venda de imóvel, com informação de IBS/CBS da operação.",
    prazo("2027-03-01", "01/03/2027", "Calendário geral."),
    semData("Data do Simples para a NF-e ABI não confirmada individualmente nas fontes do recorte."),
    MEI_NAO()),
]);

export const MARCOS = Object.freeze([
  Object.freeze({ dataISO: "2026-08-03", rotulo: "03/08/2026", titulo: "Regime regular: NF-e, NFC-e, CT-e e outros 7 documentos", detalhe: "Início geral da obrigatoriedade de IBS/CBS em 10 dos 18 documentos, com exceções por operação.", fonte: FONTE_CALENDARIO.nome, dataFonte: FONTE_CALENDARIO.data }),
  Object.freeze({ dataISO: "2026-10-01", rotulo: "01/10/2026", titulo: "NFS-e com ISS, NFCom e DIR", detalhe: "Serviços também sujeitos ao ISS fora das exceções, comunicação e remessas internacionais.", fonte: FONTE_CALENDARIO.nome, dataFonte: FONTE_CALENDARIO.data }),
  Object.freeze({ dataISO: "2026-11-01", rotulo: "01/11/2026", titulo: "Emissor nacional da NFS-e para ME e EPP do Simples", detalhe: "Obrigatório pela Resolução CGSN 191/2026, no emissor web ou por API.", fonte: "Resolução CGSN 191/2026, citada na divulgação do Ato nº 12/2026", dataFonte: "14/12/2026" }),
  Object.freeze({ dataISO: "2026-12-14", rotulo: "14/12/2026", titulo: "Ato Conjunto nº 12/2026 publicado", detalhe: "Consolida emissão, cancelamento e eventos dos 18 documentos num texto só, sem mudar imposto.", fonte: FONTE_ATO.nome, dataFonte: FONTE_ATO.data }),
  Object.freeze({ dataISO: "2027-01-01", rotulo: "01/01/2027", titulo: "NFS-e do Simples (hipóteses d a h), NFGas, Duimp e NFAg", detalhe: "Primeira etapa do Simples e novos documentos de utilidades e importação.", fonte: FONTE_CALENDARIO.nome, dataFonte: FONTE_CALENDARIO.data }),
  Object.freeze({ dataISO: "2027-03-01", rotulo: "01/03/2027", titulo: "Simples: NF-e, NFC-e, CT-e e demais hipóteses", detalhe: "Segunda etapa do Simples, incluindo serviços específicos da NFS-e e a NF-e ABI no calendário geral.", fonte: FONTE_CALENDARIO.nome, dataFonte: FONTE_CALENDARIO.data }),
  Object.freeze({ dataISO: "2028-01-01", rotulo: "01/01/2028", titulo: "Prazos nacionais de cancelamento", detalhe: "Prazos de cancelamento de nove documentos só produzem efeitos nesta data (art. 208); até la valem as regras atuais.", fonte: FONTE_ATO.nome, dataFonte: FONTE_ATO.data }),
]);

export const KPIS = Object.freeze([
  Object.freeze({ id: "docs-18", rotulo: "Documentos consolidados no Ato nº 12/2026", valor: "18", detalhe: "Da NF-e a NF-e ABI, emissão, cancelamento e eventos num texto só (art. 1).", fonte: FONTE_ATO.nome, dataFonte: FONTE_ATO.data }),
  Object.freeze({ id: "nfse-simples", rotulo: "NFS-e do Simples: primeira etapa", valor: "01/01/2027", detalhe: "Hipoteses das alíneas d a h do inciso III; serviços específicos ficam para 01/03/2027.", fonte: FONTE_CALENDARIO.nome, dataFonte: FONTE_CALENDARIO.data }),
  Object.freeze({ id: "nfe-simples", rotulo: "NF-e e NFC-e do Simples", valor: "01/03/2027", detalhe: "Demais hipóteses do calendário do Simples, incluindo CT-e conforme a operação.", fonte: FONTE_CALENDARIO.nome, dataFonte: FONTE_CALENDARIO.data }),
  Object.freeze({ id: "cancelamento-2028", rotulo: "Prazos nacionais de cancelamento", valor: "01/01/2028", detalhe: "Nove documentos; o adiamento e só do cancelamento, não da informação de IBS/CBS.", fonte: FONTE_ATO.nome, dataFonte: FONTE_ATO.data }),
  Object.freeze({ id: "sem-imposto-novo", rotulo: "O ato muda o imposto?", valor: "Não", detalhe: "Não altera incidência, base de cálculo, alíquotas nem sujeição passiva, segundo a Receita.", fonte: FONTE_ATO.nome, dataFonte: FONTE_ATO.data }),
]);

export const AVISO =
  "Recorte declarado de 20/12/2026: confira sempre o ato vigente e a nota técnica do " +
  "seu documento antes de emitir. Documento ou regime marcado como não publicado no " +
  "recorte não tem data confirmada nas fontes consultadas, e este painel não inventa " +
  "prazo. Nota autorizada sem IBS/CBS não significa preenchimento facultativo.";

export const LIMITES = Object.freeze({ maxBytesCsv: 1_000_000, maxLinhasCsv: 2000, maxNome: 80 });
