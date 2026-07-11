// ==========================================================================
// MOTOR DE CÁLCULO DO ÍNDICE DE ESFORÇO (STRAIN INDEX — MOORE & GARG, 1995)
// Multiplicadores validados matematicamente contra o exemplo do documento
// de referência enviado (resultado final 81,00 confere com exatidão).
// ==========================================================================

export interface MooreGargEntry {
  id: string;
  photo: string | null;
  linha: string;
  operacao: string;
  dataAnalise: string;

  intensityRating: number; // 1-5 — Intensidade do Esforço (FIT)
  tempoCicloTotal: number; // segundos — Tempo total do ciclo
  tempoDuracaoEsforco: number; // segundos — Tempo de duração do esforço
  frequencyRating: number; // 1-5 — Frequência do Esforço (FFE)
  postureRating: number; // 1-5 — Postura da Mão-Punho (FPMP)
  paceRating: number; // 1-5 — Ritmo do Trabalho (FRT)
  durationRating: number; // 1-5 — Duração do Trabalho (FDT)

  interpretation: string;
  recommendation: string;
}

export const createEmptyMooreGargEntry = (): MooreGargEntry => ({
  id: "mooregarg_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  photo: null,
  linha: "",
  operacao: "",
  dataAnalise: "",
  intensityRating: 1,
  tempoCicloTotal: 0,
  tempoDuracaoEsforco: 0,
  frequencyRating: 1,
  postureRating: 1,
  paceRating: 1,
  durationRating: 1,
  interpretation: "",
  recommendation: "",
});

// Multiplicador de Intensidade do Esforço (FIT) — rating 1 a 5
export const IE_LABELS = [
  "Tranquilo (Leve)",
  "Percebe-se algum esforço (Médio)",
  "Esforço nítido; sem expressão facial (Pesado)",
  "Esforço nítido; muda a expressão facial (Muito Pesado)",
  "Usa tronco e membros (Próximo do máximo)",
];
export const IE_MULT = [1.0, 3.0, 6.0, 9.0, 13.0];

// Multiplicador de Frequência do Esforço (FFE) — rating 1 a 5
export const FFE_LABELS = [
  "Menos de 4 por minuto",
  "4 a 8 por minuto",
  "9 a 14 por minuto",
  "15 a 19 por minuto",
  "Mais de 20 por minuto",
];
export const FFE_MULT = [0.5, 1.0, 1.5, 2.0, 3.0];

// Multiplicador de Postura da Mão-Punho (FPMP) — rating 1 a 5
export const FPMP_LABELS = [
  "Neutro",
  "Próxima do neutro",
  "Não neutro",
  "Desvio nítido",
  "Desvio próximo do máximo",
];
export const FPMP_MULT = [1.0, 1.0, 1.5, 2.0, 3.0];

// Multiplicador de Ritmo do Trabalho (FRT) — rating 1 a 5
export const FRT_LABELS = [
  "Muito lento (≤ 80%)",
  "Lento (81-90%)",
  "Razoável (91-100%)",
  "Rápido (100-115%)",
  "Muito rápido (> 115%)",
];
export const FRT_MULT = [1.0, 1.0, 1.0, 1.5, 2.0];

// Multiplicador de Duração do Trabalho (FDT) — rating 1 a 5
export const FDT_LABELS = [
  "≤ 1 hora por dia",
  "1 a 2 horas por dia",
  "2 a 4 horas por dia",
  "4 a 8 horas por dia",
  "Mais de 8 horas por dia",
];
export const FDT_MULT = [0.25, 0.5, 0.75, 1.0, 1.5];

// Multiplicador de Duração do Esforço (FDE) — calculado automaticamente
// pela % do ciclo (tempo de esforço / tempo de ciclo total)
function getDurationEsforcoMultiplier(percent: number): {
  mult: number;
  label: string;
} {
  if (percent < 10) return { mult: 0.5, label: "< 10%" };
  if (percent < 30) return { mult: 1.0, label: "10% a 29%" };
  if (percent < 50) return { mult: 1.5, label: "30% a 49%" };
  if (percent < 80) return { mult: 2.0, label: "50% a 79%" };
  return { mult: 3.0, label: "≥ 80%" };
}

export function calculateMooreGarg(e: MooreGargEntry) {
  const percentEsforco =
    e.tempoCicloTotal > 0
      ? (e.tempoDuracaoEsforco / e.tempoCicloTotal) * 100
      : 0;
  const de = getDurationEsforcoMultiplier(percentEsforco);

  const ieMult = IE_MULT[e.intensityRating - 1];
  const ffeMult = FFE_MULT[e.frequencyRating - 1];
  const fpmpMult = FPMP_MULT[e.postureRating - 1];
  const frtMult = FRT_MULT[e.paceRating - 1];
  const fdtMult = FDT_MULT[e.durationRating - 1];

  const finalScore = ieMult * de.mult * ffeMult * fpmpMult * frtMult * fdtMult;

  return {
    percentEsforco,
    deMult: de.mult,
    deLabel: de.label,
    ieMult,
    ffeMult,
    fpmpMult,
    frtMult,
    fdtMult,
    finalScore,
  };
}

export function getMooreGargClassification(score: number) {
  if (score <= 3)
    return {
      label: "Seguro",
      detail: "Baixo risco de distúrbio musculoesquelético distal.",
      color: "bg-green-600 text-white",
    };
  if (score <= 5)
    return {
      label: "Risco Incerto",
      detail: "Condição limítrofe; recomenda-se atenção e monitoramento.",
      color: "bg-amber-500 text-slate-900",
    };
  if (score <= 7)
    return {
      label: "Algum Risco",
      detail: "Risco moderado; investigar melhorias no posto de trabalho.",
      color: "bg-orange-500 text-white",
    };
  return {
    label: "Perigoso",
    detail:
      "Alto risco de distúrbio musculoesquelético distal (LER/DORT); ação corretiva necessária.",
    color: "bg-red-600 text-white",
  };
}
