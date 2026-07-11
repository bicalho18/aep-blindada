// ==========================================================================
// MOTOR DE CÁLCULO DO MÉTODO SUZANNE (SUE) RODGERS
// Fonte única de verdade dos tipos e da tabela de classificação (Rodgers, 1992)
// Esta é a estrutura "scores / e / d / f / obs", que é a que o componente
// RodgersMethod.tsx realmente usa na interface visual.
// ==========================================================================

export type ScoreLevel = 1 | 2 | 3;
export type RiskLevel = 1 | 2 | 3 | 4;

export type SegmentKey =
  | "pescoco"
  | "ombros"
  | "tronco"
  | "bracos"
  | "maos"
  | "pernas";

export const SEGMENT_LABELS: Record<SegmentKey, string> = {
  pescoco: "Pescoço",
  ombros: "Ombros",
  tronco: "Tronco",
  bracos: "Braços/Antebraços",
  maos: "Mãos/Punhos/Dedos",
  pernas: "Pernas/Pés/Dedos",
};

export interface SegmentScore {
  e: ScoreLevel;
  d: ScoreLevel;
  f: ScoreLevel;
  notas: string;
}

export type ScoresMap = Record<SegmentKey, SegmentScore>;

export interface RodgersData {
  atividade: string;
  avaliador: string;
  dataAnalise: string;
  obs: string;
  scores: ScoresMap;
}

export interface RodgersEntry extends RodgersData {
  id: string;
}

const SEGMENT_KEYS: SegmentKey[] = [
  "pescoco",
  "ombros",
  "tronco",
  "bracos",
  "maos",
  "pernas",
];

const defaultScore = (): SegmentScore => ({ e: 1, d: 1, f: 1, notas: "" });

export const createEmptyRodgersEntry = (): RodgersEntry => ({
  id: "rodgers_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  atividade: "",
  avaliador: "",
  dataAnalise: "",
  obs: "",
  scores: Object.fromEntries(
    SEGMENT_KEYS.map((k) => [k, defaultScore()])
  ) as ScoresMap,
});

// Tabela oficial Rodgers 1992 (código EDF → nível de risco 1-4)
export const TABELA_RODGERS: Record<string, RiskLevel> = {
  "111": 1, "112": 1, "113": 2,
  "121": 1, "122": 2, "123": 3,
  "131": 2, "132": 3, "133": 4,
  "211": 1, "212": 2, "213": 3,
  "221": 2, "222": 3, "223": 4,
  "231": 3, "232": 4, "233": 4,
  "311": 2, "312": 3, "313": 4,
  "321": 3, "322": 4, "323": 4,
  "331": 4, "332": 4, "333": 4,
};

export interface RiskConfig {
  label: string;
  cor: string;
  bg: string;
  borda: string;
  tc: string;
  acao: string;
}

export const RISCO: Record<RiskLevel, RiskConfig> = {
  1: {
    label: "BAIXO",
    cor: "#16a34a",
    bg: "#f0fdf4",
    borda: "#86efac",
    tc: "#14532d",
    acao: "Sem ação imediata",
  },
  2: {
    label: "MODERADO",
    cor: "#d97706",
    bg: "#fffbeb",
    borda: "#fde68a",
    tc: "#78350f",
    acao: "Monitorar e investigar",
  },
  3: {
    label: "ALTO",
    cor: "#dc2626",
    bg: "#fef2f2",
    borda: "#fca5a5",
    tc: "#7f1d1d",
    acao: "Intervir a curto prazo",
  },
  4: {
    label: "MUITO ALTO",
    cor: "#7c3aed",
    bg: "#f5f3ff",
    borda: "#c4b5fd",
    tc: "#3b0764",
    acao: "Ação corretiva urgente",
  },
};

export function getSegmentResult(score: SegmentScore) {
  const codigo = `${score.e}${score.d}${score.f}`;
  const rl: RiskLevel = (TABELA_RODGERS[codigo] ?? 1) as RiskLevel;
  return { codigo, rl, soma: score.e + score.d + score.f, ...RISCO[rl] };
}

export function calculateRodgers(e: RodgersEntry) {
  const results = SEGMENT_KEYS.map((key) => {
    const score = e.scores[key];
    const result = getSegmentResult(score);
    return {
      key,
      segmentName: SEGMENT_LABELS[key],
      score,
      ...result,
    };
  });

  const worstRl = Math.max(...results.map((r) => r.rl)) as RiskLevel;
  const worstSegments = results.filter((r) => r.rl === worstRl);

  return { results, worstRl, worstSegments };
}
