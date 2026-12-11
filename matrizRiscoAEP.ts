// ==========================================================================
// MOTOR DE AVALIAÇÃO DE RISCO DA AEP — Modelo Exigência × Eficácia
//
// Substitui o cálculo antigo (probabilidade escolhida à mão × severidade,
// com limiares sobre o produto). Agora:
//
//   1. O ergonomista NÃO escolhe a probabilidade. Ele informa duas notas:
//        - EXIGÊNCIA da atividade (1-5)  → o quanto a atividade exige
//        - EFICÁCIA das medidas  (1-5)   → o quanto o controle existente reduz
//   2. A PROBABILIDADE é derivada dessas duas notas, por fórmula fixa.
//   3. O NÍVEL DE RISCO sai de uma matriz Severidade × Probabilidade de
//      5 níveis (tabela de consulta, não produto com limiar).
//
// FUNDAMENTO NORMATIVO
// NR-1, subitem 1.5.4.4.5.3: "Para a probabilidade de ocorrência das lesões ou
// agravos à saúde decorrentes de fatores ergonômicos, incluindo os fatores de
// riscos psicossociais relacionados ao trabalho, a avaliação de risco deve
// considerar as exigências da atividade de trabalho e a eficácia das medidas
// de prevenção implementadas."
//
// É esse dispositivo que torna o modelo Exigência × Eficácia a leitura literal
// da norma para fatores ergonômicos — diferente dos agentes físicos/químicos/
// biológicos (subitem 1.5.4.4.5.2), que têm valor de referência para comparar.
//
// Demais bases: NR-1 1.5.4.4.4 e 1.5.4.4.4.1 (severidade e consequência de
// maior magnitude), 1.5.4.4.5.1 (descumprimento de requisito de NR eleva a
// probabilidade ao grau máximo), 1.5.5.2.1.1 (nº de expostos como critério de
// priorização), 1.5.5.1.2 (hierarquia de medidas).
// ==========================================================================

// ==========================================================================
// TIPOS
// ==========================================================================

/** Nota de 1 a 5 usada em Exigência, Eficácia, Probabilidade e Severidade. */
export type Nota1a5 = 1 | 2 | 3 | 4 | 5;

/** Os 5 níveis de risco da matriz. Substitui o antigo conjunto de 4. */
export type NivelRisco =
  | "Baixo"
  | "Médio"
  | "Alto"
  | "Muito Alto"
  | "Crítico";

/** Ordem crescente de gravidade — usada para ordenar e achar o pior risco. */
export const ORDEM_NIVEIS_RISCO: NivelRisco[] = [
  "Baixo",
  "Médio",
  "Alto",
  "Muito Alto",
  "Crítico",
];

// ==========================================================================
// ESCALA DE EXIGÊNCIA DA ATIVIDADE (1 a 5)
// Critério objetivo: percentual da jornada com exposição ao fator, e presença
// de item crítico na lista de verificação da AEP.
// ==========================================================================

export interface OpcaoEscala {
  value: Nota1a5;
  nivel: string;
  criterio: string;
  /** Rótulo pronto para <option> — junta nível e critério. */
  label: string;
}

export const ESCALA_EXIGENCIA: OpcaoEscala[] = [
  {
    value: 1,
    nivel: "Mínima",
    criterio: "Exposição desprezível ou inexistente a fatores de exigência",
    label: "1 - Mínima (exposição desprezível ou inexistente)",
  },
  {
    value: 2,
    nivel: "Leve",
    criterio:
      "Exposição intermitente a um fator reconhecido — postura, força, repetição, demanda cognitiva ou emocional —, sem predominância na jornada",
    label: "2 - Leve (exposição intermitente, sem predominância na jornada)",
  },
  {
    value: 3,
    nivel: "Moderada",
    criterio:
      "Exposição habitual a um ou mais fatores, entre 26% e 50% da jornada",
    label: "3 - Moderada (exposição habitual, 26% a 50% da jornada)",
  },
  {
    value: 4,
    nivel: "Alta",
    criterio: "Exposição sistemática e prolongada, entre 51% e 75% da jornada",
    label: "4 - Alta (exposição sistemática, 51% a 75% da jornada)",
  },
  {
    value: 5,
    nivel: "Extrema",
    criterio:
      "Exposição contínua acima de 75% da jornada, ou item crítico assinalado na lista de verificação",
    label: "5 - Extrema (exposição contínua acima de 75% da jornada)",
  },
];

// ==========================================================================
// ESCALA DE EFICÁCIA DAS MEDIDAS (1 a 5)
// Critério objetivo: posição da medida na hierarquia de controle e
// comprovação da sua manutenção.
//
// REGRA DE VEDAÇÃO: medida existente apenas no papel, ou implantada em área
// diversa da avaliada, NÃO reduz a probabilidade na situação sob avaliação.
// A nota 2 existe precisamente para registrar essa hipótese.
// ==========================================================================

export const ESCALA_EFICACIA: OpcaoEscala[] = [
  {
    value: 1,
    nivel: "Inexistente",
    criterio: "Nenhuma medida implementada",
    label: "1 - Inexistente (nenhuma medida implementada)",
  },
  {
    value: 2,
    nivel: "Inadequada",
    criterio:
      "Medida existe apenas em documento ou procedimento, ou comprovadamente não é seguida na prática",
    label: "2 - Inadequada (só no papel, ou não seguida na prática)",
  },
  {
    value: 3,
    nivel: "Parcialmente eficaz",
    criterio:
      "Medida administrativa em uso — pausa, rodízio, treinamento —, com redução parcial da exposição",
    label: "3 - Parcialmente eficaz (medida administrativa em uso)",
  },
  {
    value: 4,
    nivel: "Eficaz",
    criterio:
      "Medida de engenharia ou mecanização implementada e mantida, com redução consistente da exposição",
    label: "4 - Eficaz (engenharia/mecanização implementada e mantida)",
  },
  {
    value: 5,
    nivel: "Altamente eficaz",
    criterio:
      "Eliminação ou substituição da exposição na fonte, por exemplo pela automação da tarefa",
    label: "5 - Altamente eficaz (eliminação/substituição na fonte)",
  },
];

// ==========================================================================
// ESCALA DE SEVERIDADE (1 a 5)
// Escala única, comum a todos os fatores de risco do inventário. A coluna
// "leitura ergonômica" é apoio para aplicação uniforme aos agravos típicos
// da ergonomia — não cria escala paralela.
// ==========================================================================

export interface OpcaoSeveridade {
  value: Nota1a5;
  rotulo: string;
  leituraErgonomica: string;
  label: string;
}

export const ESCALA_SEVERIDADE: OpcaoSeveridade[] = [
  {
    value: 1,
    rotulo: "Lesão leve",
    leituraErgonomica:
      "Desconforto transitório e reversível, sem necessidade de afastamento",
    label: "1 - Lesão leve (desconforto transitório, sem afastamento)",
  },
  {
    value: 2,
    rotulo: "Lesão com incômodo / desconforto leve",
    leituraErgonomica:
      "Dor ou desconforto recorrente, sem incapacidade funcional relevante",
    label: "2 - Lesão com incômodo (dor recorrente, sem incapacidade)",
  },
  {
    value: 3,
    rotulo: "Lesão com restrição de alto potencial",
    leituraErgonomica:
      "Quadro compatível com LER/DORT inicial, tendinite, lombalgia; ou quadro de sofrimento psíquico com necessidade de acompanhamento",
    label: "3 - Lesão com restrição (LER/DORT inicial, sofrimento psíquico)",
  },
  {
    value: 4,
    rotulo: "Lesão grave parcial de alto potencial",
    leituraErgonomica:
      "Hérnia de disco com radiculopatia, lesões articulares degenerativas; transtorno mental com afastamento temporário",
    label: "4 - Lesão grave parcial (hérnia com radiculopatia, afastamento)",
  },
  {
    value: 5,
    rotulo: "Lesão grave permanente de alto potencial / Fatalidade",
    leituraErgonomica:
      "Incapacidade laboral permanente; transtorno mental grave com afastamento prolongado; evento com potencial de dano irreversível",
    label: "5 - Lesão grave permanente / Fatalidade (incapacidade permanente)",
  },
];

// ==========================================================================
// CONVERSÃO EXIGÊNCIA × EFICÁCIA → PROBABILIDADE
//
// Fórmula: Probabilidade = arredondar( (2 × Exigência + (6 − Eficácia)) ÷ 3 )
//
// A grade abaixo é a expressão integral dessa fórmula e é a REFERÊNCIA ÚNICA
// de conversão — é ela, e não a fórmula recalculada, que o sistema aplica.
// Linhas = Exigência (1-5). Colunas = Eficácia (1-5).
//
// Dois efeitos deliberados da régua:
//   - Exigência elevada NÃO produz, sozinha, probabilidade máxima:
//     exigência 5 com eficácia 5 dá probabilidade 4, não 5 — porque a norma
//     manda considerar também a eficácia das medidas.
//   - Medidas eficazes NÃO zeram uma exigência extrema: a mesma combinação
//     não desce abaixo de 4.
// ==========================================================================

export const GRADE_PROBABILIDADE: Record<Nota1a5, Record<Nota1a5, Nota1a5>> = {
  1: { 1: 2, 2: 2, 3: 2, 4: 1, 5: 1 },
  2: { 1: 3, 2: 3, 3: 2, 4: 2, 5: 2 },
  3: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 },
  4: { 1: 4, 2: 4, 3: 4, 4: 3, 5: 3 },
  5: { 1: 5, 2: 5, 3: 4, 4: 4, 5: 4 },
};

/** Normaliza qualquer número para uma nota válida de 1 a 5. */
const clamp1a5 = (n: number): Nota1a5 => {
  const inteiro = Math.round(Number(n) || 1);
  if (inteiro <= 1) return 1;
  if (inteiro >= 5) return 5;
  return inteiro as Nota1a5;
};

/**
 * Deriva a probabilidade a partir da Exigência e da Eficácia.
 * Usa a grade oficial (não recalcula a fórmula a cada chamada), garantindo
 * que o resultado seja sempre idêntico à tabela de referência.
 */
export const calcularProbabilidade = (
  exigencia: number,
  eficacia: number
): Nota1a5 => GRADE_PROBABILIDADE[clamp1a5(exigencia)][clamp1a5(eficacia)];

/**
 * Mesma conversão, pela fórmula aritmética. Existe só para auditoria/teste:
 * deve produzir resultado idêntico a `calcularProbabilidade` em todas as 25
 * combinações. Não é usada pela interface.
 */
export const calcularProbabilidadePelaFormula = (
  exigencia: number,
  eficacia: number
): Nota1a5 =>
  clamp1a5(Math.round((2 * clamp1a5(exigencia) + (6 - clamp1a5(eficacia))) / 3));

// ==========================================================================
// MATRIZ DE RISCO — SEVERIDADE × PROBABILIDADE → NÍVEL
//
// Linhas = Severidade (1-5). Colunas = Probabilidade (1-5).
//
// Observação sobre a faixa de Risco Baixo: nesta grade, "Baixo" só ocorre na
// combinação S=1 / P=1. Para a maioria dos perigos ergonômicos e
// psicossociais, cuja severidade-âncora tipicamente não é 1, o piso real de
// classificação é "Médio" — coerente com o princípio de que fator presente e
// controlado permanece no inventário, no menor nível que a matriz permitir, e
// não é retirado por estar sob controle.
// ==========================================================================

export const MATRIZ_RISCO: Record<Nota1a5, Record<Nota1a5, NivelRisco>> = {
  1: {
    1: "Baixo",
    2: "Médio",
    3: "Médio",
    4: "Médio",
    5: "Alto",
  },
  2: {
    1: "Médio",
    2: "Médio",
    3: "Alto",
    4: "Alto",
    5: "Muito Alto",
  },
  3: {
    1: "Médio",
    2: "Alto",
    3: "Alto",
    4: "Muito Alto",
    5: "Muito Alto",
  },
  4: {
    1: "Médio",
    2: "Alto",
    3: "Muito Alto",
    4: "Muito Alto",
    5: "Crítico",
  },
  5: {
    1: "Alto",
    2: "Muito Alto",
    3: "Muito Alto",
    4: "Crítico",
    5: "Crítico",
  },
};

/** Classifica o risco pela matriz oficial (Severidade × Probabilidade). */
export const classificarRisco = (
  severidade: number,
  probabilidade: number
): NivelRisco => MATRIZ_RISCO[clamp1a5(severidade)][clamp1a5(probabilidade)];

/**
 * Caminho completo em uma chamada: das duas notas de entrada até o nível.
 * É o que a interface usa ao salvar um Perigo.
 */
export const avaliarRisco = (
  exigencia: number,
  eficacia: number,
  severidade: number
): {
  exigencia: Nota1a5;
  eficacia: Nota1a5;
  probabilidade: Nota1a5;
  severidade: Nota1a5;
  nivelRisco: NivelRisco;
} => {
  const ex = clamp1a5(exigencia);
  const ef = clamp1a5(eficacia);
  const sev = clamp1a5(severidade);
  const prob = calcularProbabilidade(ex, ef);
  return {
    exigencia: ex,
    eficacia: ef,
    probabilidade: prob,
    severidade: sev,
    nivelRisco: classificarRisco(sev, prob),
  };
};

// ==========================================================================
// REGRA DO DESCUMPRIMENTO DE REQUISITO DE NR (NR-1, subitem 1.5.4.4.5.1)
//
// Identificado descumprimento de requisito específico de NR sobre medida de
// prevenção aplicável à situação avaliada, a probabilidade é lançada na mais
// alta gradação (5), INDEPENDENTEMENTE do resultado da régua Exigência ×
// Eficácia, e o motivo é registrado na linha.
//
// Alcance: aplica-se ao descumprimento de requisito específico de NR sobre
// medida de prevenção — por exemplo assento sem os requisitos do item 17.6.6,
// ausência das pausas obrigatórias do item 17.4.3.1.1, alcance de pega em
// desacordo com o item 17.5.2.1. NÃO se aplica à ausência de medida que a
// norma não exige nominalmente, hipótese em que vale a régua normal.
// ==========================================================================

export const PROBABILIDADE_POR_DESCUMPRIMENTO: Nota1a5 = 5;

export const avaliarRiscoComRegraNormativa = (
  exigencia: number,
  eficacia: number,
  severidade: number,
  descumprimentoRequisitoNR: boolean
) => {
  const base = avaliarRisco(exigencia, eficacia, severidade);
  if (!descumprimentoRequisitoNR) return { ...base, elevadaPorNorma: false };
  return {
    ...base,
    probabilidade: PROBABILIDADE_POR_DESCUMPRIMENTO,
    nivelRisco: classificarRisco(
      base.severidade,
      PROBABILIDADE_POR_DESCUMPRIMENTO
    ),
    elevadaPorNorma: true,
  };
};

// ==========================================================================
// PRIORIDADE DE TRATAMENTO POR NÍVEL DE RISCO
//
// Regra de manutenção para riscos baixo e médio: risco classificado como
// baixo ou médio não gera, em regra, ação corretiva — mas gera registro. O
// lançamento identifica QUAIS medidas mantêm o risco naquele nível, e essas
// medidas passam a ser objeto de verificação no ciclo ordinário. A razão é
// simples: um risco só é baixo porque algo o mantém baixo. Se esse algo não
// estiver identificado, não há como verificar se continua existindo.
//
// Critério adicional obrigatório (NR-1, 1.5.5.2.1.1): o número de
// trabalhadores possivelmente atingidos é usado para AUMENTAR a prioridade.
// ==========================================================================

export interface PrioridadeTratamento {
  encaminhamento: string;
  exigePlanoAcao: boolean;
  avaliarGatilhoAET: boolean;
}

export const PRIORIDADE_POR_NIVEL: Record<NivelRisco, PrioridadeTratamento> = {
  Baixo: {
    encaminhamento:
      "Registro de manutenção das medidas existentes, com identificação nominal de quais são. Monitoramento no ciclo ordinário.",
    exigePlanoAcao: false,
    avaliarGatilhoAET: false,
  },
  Médio: {
    encaminhamento:
      "Registro de manutenção das medidas existentes, com identificação nominal de quais são. Monitoramento no ciclo ordinário, com atenção à recorrência entre ciclos.",
    exigePlanoAcao: false,
    avaliarGatilhoAET: false,
  },
  Alto: {
    encaminhamento: "Plano de ação com prazo definido e acompanhamento.",
    exigePlanoAcao: true,
    avaliarGatilhoAET: false,
  },
  "Muito Alto": {
    encaminhamento:
      "Plano de ação prioritário; avaliação do gatilho “a” do item 17.3.2 da NR-17 (necessidade de avaliação mais aprofundada).",
    exigePlanoAcao: true,
    avaliarGatilhoAET: true,
  },
  Crítico: {
    encaminhamento:
      "Ação imediata; abertura de AET quando configurado o gatilho; acompanhamento da alta direção.",
    exigePlanoAcao: true,
    avaliarGatilhoAET: true,
  },
};

// ==========================================================================
// CORES DOS 5 NÍVEIS (classes Tailwind)
// ==========================================================================

export const getRiskColor = (nivel: string): string => {
  switch (nivel) {
    case "Crítico":
      return "bg-red-600 text-white";
    case "Muito Alto":
      return "bg-orange-600 text-white";
    case "Alto":
      return "bg-orange-500 text-white";
    case "Médio":
    // "Moderado" é o rótulo antigo — mantido para não quebrar dados já salvos
    case "Moderado":
      return "bg-amber-500 text-slate-900";
    default:
      return "bg-emerald-600 text-white";
  }
};

/** Versão clara (fundo suave + texto escuro), para tabelas e laudos. */
export const getRiskColorSuave = (nivel: string): string => {
  switch (nivel) {
    case "Crítico":
      return "bg-red-50 text-red-700 border-red-200";
    case "Muito Alto":
      return "bg-orange-50 text-orange-800 border-orange-200";
    case "Alto":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "Médio":
    case "Moderado":
      return "bg-amber-50 text-amber-800 border-amber-200";
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
};

// ==========================================================================
// COMPATIBILIDADE COM DADOS ANTIGOS
//
// Perigos salvos antes desta mudança têm riskLevel "Moderado" (rótulo que
// deixou de existir) e não têm exigência/eficácia. Estas funções convertem
// sem perder o registro nem inventar notas que o ergonomista não deu.
// ==========================================================================

/** Converte o rótulo antigo "Moderado" para "Médio". Demais passam direto. */
export const migrarNivelAntigo = (nivel: string): NivelRisco => {
  if (nivel === "Moderado") return "Médio";
  if (ORDEM_NIVEIS_RISCO.includes(nivel as NivelRisco))
    return nivel as NivelRisco;
  return "Médio";
};

/**
 * Para um Perigo antigo que só tem `probability`, deduz a dupla
 * Exigência/Eficácia MAIS CONSERVADORA que produz aquela probabilidade —
 * ou seja, a que assume o menor crédito possível para as medidas existentes.
 *
 * Isso é deliberado: como o ergonomista nunca informou a eficácia real, o
 * sistema não pode presumir que havia controle eficaz. O registro migrado
 * deve ser revisado na próxima reemissão da AEP.
 */
export const deduzirExigenciaEficacia = (
  probabilidadeAntiga: number
): { exigencia: Nota1a5; eficacia: Nota1a5 } => {
  const alvo = clamp1a5(probabilidadeAntiga);
  for (let ex = 1; ex <= 5; ex++) {
    for (let ef = 1; ef <= 5; ef++) {
      if (GRADE_PROBABILIDADE[ex as Nota1a5][ef as Nota1a5] === alvo) {
        return { exigencia: ex as Nota1a5, eficacia: ef as Nota1a5 };
      }
    }
  }
  return { exigencia: 3, eficacia: 3 };
};

// ==========================================================================
// HIERARQUIA DE MEDIDAS DE PREVENÇÃO (5 níveis)
//
// Construção derivada: alínea "g" do item 1.4.1 da NR-1 (ordem de prioridade),
// subitem 1.5.5.1.2 (quando comprovada a inviabilidade ou insuficiência da
// proteção coletiva, medidas administrativas ou de organização do trabalho e,
// por último, o EPI) e o funil de eficácia decrescente do Manual GRO/PGR.
//
// O nível 5 é acréscimo interno — não consta de hierarquia oficial, e está
// registrado aqui justamente para que sua posição subordinada fique expressa.
//
// DIRETRIZ: medidas de nível 5 NÃO são suficientes, isoladamente, para
// encerrar risco classificado como Alto, Muito Alto ou Crítico. Podem ser
// implementadas em paralelo, mas o plano deve conter também medida dos
// níveis 1 a 4.
//
// REGRA SOBRE EPI: o EPI não é medida de controle para fator de risco
// ergonômico de natureza organizacional, cognitiva ou psicossocial, e não é
// admitido como tal nos registros.
// ==========================================================================

export interface NivelHierarquiaMedida {
  nivel: 1 | 2 | 3 | 4 | 5;
  medida: string;
  aplicacaoErgonomica: string;
}

export const HIERARQUIA_MEDIDAS: NivelHierarquiaMedida[] = [
  {
    nivel: 1,
    medida: "Eliminação",
    aplicacaoErgonomica:
      "Redesenho do processo ou da tarefa que elimina a condição geradora",
  },
  {
    nivel: 2,
    medida: "Substituição",
    aplicacaoErgonomica:
      "Substituição de meio, equipamento, prática de gestão ou escala por alternativa de menor potencial de dano",
  },
  {
    nivel: 3,
    medida: "Controles de engenharia e organizacionais",
    aplicacaoErgonomica:
      "Redesenho de posto, meio auxiliar de movimentação, interface e alarmes, revisão de dimensionamento, controle de metas, pausas, alternância, margem de decisão, fluxos de comunicação",
  },
  {
    nivel: 4,
    medida: "Controles administrativos",
    aplicacaoErgonomica:
      "Procedimento, capacitação, orientação de liderança, rodízio administrado, canais de escuta estruturados",
  },
  {
    nivel: 5,
    medida: "Medidas individuais e de suporte",
    aplicacaoErgonomica:
      "Encaminhamento ao serviço médico ocupacional, apoio psicológico, suporte individual",
  },
];

// ==========================================================================
// DECISÃO SOBRE AET — campo obrigatório em toda AEP
//
// Toda AEP registra, em campo próprio, a decisão quanto ao acionamento de
// AET, AINDA QUE A DECISÃO SEJA NEGATIVA, com justificativa referida aos
// quatro gatilhos do item 17.3.2 da NR-17.
//
// A AET é a única válvula de aprofundamento do sistema. Quando a decisão de
// não acioná-la não é registrada, não há como demonstrar que ela foi
// efetivamente tomada em bases técnicas — e a ausência de AET passa a se
// parecer com omissão, quando na verdade era conclusão fundamentada.
// ==========================================================================

export type DecisaoAET = "nao" | "sim" | "em_analise";

export const OPCOES_DECISAO_AET: { value: DecisaoAET; label: string }[] = [
  { value: "nao", label: "Não — AEP suficiente" },
  { value: "sim", label: "Sim — AET acionada" },
  { value: "em_analise", label: "Em análise" },
];

/** Os quatro gatilhos legais do item 17.3.2 da NR-17. */
export const GATILHOS_AET: { alinea: string; texto: string }[] = [
  {
    alinea: "a",
    texto:
      "Observada a necessidade de uma avaliação mais aprofundada da situação",
  },
  {
    alinea: "b",
    texto: "Identificadas inadequações ou insuficiência das ações adotadas",
  },
  {
    alinea: "c",
    texto:
      "Sugerida pelo acompanhamento de saúde dos trabalhadores, nos termos do PCMSO",
  },
  {
    alinea: "d",
    texto:
      "Indicada causa relacionada às condições de trabalho na análise de acidentes e doenças relacionadas ao trabalho",
  },
];

// ==========================================================================
// SÍNTESE DA AEP — frase-resumo e recapitulação por área
//
// Gerada automaticamente a partir dos Perigos lançados. Aparece no documento
// impresso da AEP, dando ao leitor não-técnico (gestor, auditor) a conclusão
// em uma linha, antes da tabela detalhada.
// ==========================================================================

export interface PerigoParaSintese {
  macroAreaId: string;
  riskLevel: string;
}

export interface SinteseAEP {
  /** Frase única de conclusão, em caixa alta. */
  frase: string;
  /** Texto de apoio, explicando o que a frase significa. */
  detalhe: string;
  /** Pior nível encontrado, ou null se não há Perigos. */
  piorNivel: NivelRisco | null;
  /** Quantos Perigos em cada nível. */
  contagemPorNivel: Record<NivelRisco, number>;
  /** Total de Perigos que exigem plano de ação (Alto ou acima). */
  totalQueExigemAcao: number;
  /** Áreas (macroAreaId) em que houve pelo menos um achado Alto ou acima. */
  areasComAchado: string[];
}

export const sintetizarAEP = (perigos: PerigoParaSintese[]): SinteseAEP => {
  const contagemPorNivel: Record<NivelRisco, number> = {
    Baixo: 0,
    Médio: 0,
    Alto: 0,
    "Muito Alto": 0,
    Crítico: 0,
  };

  const areasComAchado = new Set<string>();
  let piorIndice = -1;

  perigos.forEach((p) => {
    const nivel = migrarNivelAntigo(p.riskLevel);
    contagemPorNivel[nivel] += 1;
    const indice = ORDEM_NIVEIS_RISCO.indexOf(nivel);
    if (indice > piorIndice) piorIndice = indice;
    if (indice >= ORDEM_NIVEIS_RISCO.indexOf("Alto")) {
      areasComAchado.add(p.macroAreaId);
    }
  });

  const totalQueExigemAcao =
    contagemPorNivel["Alto"] +
    contagemPorNivel["Muito Alto"] +
    contagemPorNivel["Crítico"];

  if (perigos.length === 0) {
    return {
      frase: "AVALIAÇÃO SEM PERIGOS LANÇADOS",
      detalhe:
        "Nenhum perigo foi registrado nesta avaliação. Conforme o princípio de que a AEP que “não encontra nada” deve demonstrar o que procurou, registre a justificativa técnica da ausência de achados antes de concluir.",
      piorNivel: null,
      contagemPorNivel,
      totalQueExigemAcao: 0,
      areasComAchado: [],
    };
  }

  const piorNivel = ORDEM_NIVEIS_RISCO[piorIndice];
  const plural = totalQueExigemAcao === 1 ? "perigo" : "perigos";

  if (piorNivel === "Crítico") {
    return {
      frase: "RISCO CRÍTICO — AÇÃO IMEDIATA NECESSÁRIA",
      detalhe: `Foram identificados ${totalQueExigemAcao} ${plural} em nível Alto ou superior, sendo ${contagemPorNivel["Crítico"]} em nível Crítico. Exige ação imediata, avaliação do gatilho de AET e acompanhamento da alta direção.`,
      piorNivel,
      contagemPorNivel,
      totalQueExigemAcao,
      areasComAchado: Array.from(areasComAchado),
    };
  }

  if (piorNivel === "Muito Alto") {
    return {
      frase: "RISCO MUITO ALTO — INTERVENÇÃO PRIORITÁRIA",
      detalhe: `Foram identificados ${totalQueExigemAcao} ${plural} em nível Alto ou superior, sendo ${contagemPorNivel["Muito Alto"]} em nível Muito Alto. Exige plano de ação prioritário e avaliação do gatilho “a” do item 17.3.2 da NR-17.`,
      piorNivel,
      contagemPorNivel,
      totalQueExigemAcao,
      areasComAchado: Array.from(areasComAchado),
    };
  }

  if (piorNivel === "Alto") {
    return {
      frase: "RISCO ALTO — INTERVENÇÃO PLANEJADA NECESSÁRIA",
      detalhe: `Foram identificados ${totalQueExigemAcao} ${plural} em nível Alto. Exige plano de ação com prazo definido e acompanhamento.`,
      piorNivel,
      contagemPorNivel,
      totalQueExigemAcao,
      areasComAchado: Array.from(areasComAchado),
    };
  }

  return {
    frase: "RISCO CONTROLADO — MANUTENÇÃO E MONITORAMENTO",
    detalhe:
      "Nenhum perigo atingiu nível Alto ou superior. Os fatores identificados permanecem no inventário, no menor nível que a matriz permite, com registro nominal das medidas que os mantêm nesse patamar e verificação no ciclo ordinário.",
    piorNivel,
    contagemPorNivel,
    totalQueExigemAcao,
    areasComAchado: Array.from(areasComAchado),
  };
};