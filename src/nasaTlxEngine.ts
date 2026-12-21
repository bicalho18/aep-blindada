// ==========================================================================
// MOTOR DE CÁLCULO DO MÉTODO NASA-TLX
// (Task Load Index — Avaliação de Carga Mental de Trabalho)
// ==========================================================================

export const FACTORS = {
  mental: "Demanda Mental",
  fisica: "Demanda Física",
  temporal: "Demanda Temporal",
  performance: "Performance",
  esforco: "Esforço",
  frustracao: "Nível de Frustração",
};
export type FactorKey = keyof typeof FACTORS;

// As 15 comparações pareadas oficiais do NASA-TLX (todas as combinações
// possíveis entre os 6 fatores, C(6,2) = 15).
export const PAIRS: { id: string; a: FactorKey; b: FactorKey }[] = [
  { id: "p1", a: "mental", b: "fisica" },
  { id: "p2", a: "mental", b: "temporal" },
  { id: "p3", a: "mental", b: "performance" },
  { id: "p4", a: "mental", b: "esforco" },
  { id: "p5", a: "mental", b: "frustracao" },
  { id: "p6", a: "fisica", b: "temporal" },
  { id: "p7", a: "fisica", b: "performance" },
  { id: "p8", a: "fisica", b: "esforco" },
  { id: "p9", a: "fisica", b: "frustracao" },
  { id: "p10", a: "temporal", b: "performance" },
  { id: "p11", a: "temporal", b: "esforco" },
  { id: "p12", a: "temporal", b: "frustracao" },
  { id: "p13", a: "performance", b: "esforco" },
  { id: "p14", a: "performance", b: "frustracao" },
  { id: "p15", a: "esforco", b: "frustracao" },
];

export interface NasaTlxEntry {
  id: string;
  photo: string | null;
  operacao: string;
  funcao: string;
  avaliador: string;
  dataAnalise: string;

  magnitudes: Record<FactorKey, number>; // 1 a 20
  comparisons: Record<string, FactorKey>; // pairId -> fator vencedor

  interpretation: string;
  recommendation: string;
}

export const createEmptyNasaTlxEntry = (): NasaTlxEntry => ({
  id: "nasatlx_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  photo: null,
  operacao: "",
  funcao: "",
  avaliador: "",
  dataAnalise: "",
  magnitudes: {
    mental: 10,
    fisica: 10,
    temporal: 10,
    performance: 10,
    esforco: 10,
    frustracao: 10,
  },
  // Por padrão, cada par começa com o primeiro fator selecionado
  // (o usuário ajusta conforme sua avaliação real).
  comparisons: PAIRS.reduce((acc, pair) => {
    acc[pair.id] = pair.a;
    return acc;
  }, {} as Record<string, FactorKey>),
  interpretation: "",
  recommendation: "",
});

export function calculateNasaTlx(e: NasaTlxEntry) {
  // Peso de cada fator = quantas vezes ele foi escolhido como mais relevante
  const weights: Record<FactorKey, number> = {
    mental: 0,
    fisica: 0,
    temporal: 0,
    performance: 0,
    esforco: 0,
    frustracao: 0,
  };

  PAIRS.forEach((pair) => {
    const winner = e.comparisons[pair.id];
    if (winner) weights[winner] += 1;
  });

  const weightedSum = (Object.keys(FACTORS) as FactorKey[]).reduce(
    (sum, key) => sum + e.magnitudes[key] * weights[key],
    0
  );

  // Cada nota da escala de 20 pontos vale 5 na escala de 0 a 100 (Hart & Staveland, 1988).
  // Sem o fator 5 o resultado máximo seria 20 e toda tarefa cairia em "Carga Baixa".
  const finalScore = (weightedSum * 5) / 15;

  return { weights, weightedSum, finalScore };
}

export function getNasaTlxClassification(score: number) {
  if (score <= 33)
    return {
      label: "Carga Baixa",
      detail: "Exigência mental/física geral considerada baixa para a tarefa.",
      color: "bg-green-600 text-white",
    };
  if (score <= 66)
    return {
      label: "Carga Média",
      detail: "Exigência moderada; acompanhar sinais de fadiga e desconforto.",
      color: "bg-amber-500 text-slate-900",
    };
  return {
    label: "Carga Alta",
    detail:
      "Exigência elevada; recomenda-se investigar redução de carga na tarefa.",
    color: "bg-red-600 text-white",
  };
}
