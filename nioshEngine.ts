// ==========================================================================
// MOTOR DE CÁLCULO DA EQUAÇÃO NIOSH (ISO 11228-1 / D.Lgs. 81/08)
// Separado em arquivo próprio para ser usado tanto pela calculadora
// interativa quanto pelo relatório final (Visualizar Laudo).
// ==========================================================================

export const LOAD_CONSTANTS = {
  homem_18_45: { label: "Homem, 18 a 45 anos", lc: 25 },
  homem_outros: { label: "Homem, menor de 18 ou maior de 45 anos", lc: 20 },
  mulher_18_45: { label: "Mulher, 18 a 45 anos", lc: 20 },
  mulher_outros: { label: "Mulher, menor de 18 ou maior de 45 anos", lc: 15 },
};
export type ProfileKey = keyof typeof LOAD_CONSTANTS;

export const COUPLING_MULTIPLIERS: Record<string, number> = {
  boa: 1.0,
  suficiente: 0.95,
  fraca: 0.9,
};

export interface NioshEntry {
  id: string;
  photo: string | null;
  operacao: string;
  dataAnalise: string;

  horizontal: number;
  verticalOrigem: number;
  deslocamentoVertical: number;
  assimetria: number;
  coupling: string;
  frequencia: number;
  duracao: "ate1h" | "entre1e2h" | "entre2e8h";
  pesoLevantado: number;
  doisOperadores: boolean;
  perfil: ProfileKey;

  interpretation: string;
  recommendation: string;
}

export const createEmptyNioshEntry = (): NioshEntry => ({
  id: "niosh_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  photo: null,
  operacao: "",
  dataAnalise: "",
  horizontal: 25,
  verticalOrigem: 75,
  deslocamentoVertical: 25,
  assimetria: 0,
  coupling: "boa",
  frequencia: 1,
  duracao: "ate1h",
  pesoLevantado: 0,
  doisOperadores: false,
  perfil: "homem_18_45",
  interpretation: "",
  recommendation: "",
});

const FM_TABLE: {
  freq: number;
  ate1h: [number, number];
  entre1e2h: [number, number];
  entre2e8h: [number, number];
}[] = [
  {
    freq: 0.2,
    ate1h: [1.0, 1.0],
    entre1e2h: [0.95, 0.95],
    entre2e8h: [0.85, 0.85],
  },
  {
    freq: 0.5,
    ate1h: [0.97, 0.97],
    entre1e2h: [0.92, 0.92],
    entre2e8h: [0.81, 0.81],
  },
  {
    freq: 1,
    ate1h: [0.94, 0.94],
    entre1e2h: [0.88, 0.88],
    entre2e8h: [0.75, 0.75],
  },
  {
    freq: 2,
    ate1h: [0.91, 0.91],
    entre1e2h: [0.84, 0.84],
    entre2e8h: [0.65, 0.65],
  },
  {
    freq: 3,
    ate1h: [0.88, 0.88],
    entre1e2h: [0.79, 0.79],
    entre2e8h: [0.55, 0.55],
  },
  {
    freq: 4,
    ate1h: [0.84, 0.84],
    entre1e2h: [0.72, 0.72],
    entre2e8h: [0.45, 0.45],
  },
  {
    freq: 5,
    ate1h: [0.8, 0.8],
    entre1e2h: [0.6, 0.6],
    entre2e8h: [0.35, 0.35],
  },
  {
    freq: 6,
    ate1h: [0.75, 0.75],
    entre1e2h: [0.5, 0.5],
    entre2e8h: [0.27, 0.27],
  },
  {
    freq: 7,
    ate1h: [0.7, 0.7],
    entre1e2h: [0.42, 0.42],
    entre2e8h: [0.22, 0.22],
  },
  {
    freq: 8,
    ate1h: [0.6, 0.6],
    entre1e2h: [0.35, 0.35],
    entre2e8h: [0.18, 0.18],
  },
  {
    freq: 9,
    ate1h: [0.52, 0.52],
    entre1e2h: [0.3, 0.3],
    entre2e8h: [0.15, 0.15],
  },
  {
    freq: 10,
    ate1h: [0.45, 0.45],
    entre1e2h: [0.26, 0.26],
    entre2e8h: [0.13, 0.13],
  },
  { freq: 11, ate1h: [0.41, 0.41], entre1e2h: [0, 0.23], entre2e8h: [0, 0] },
  { freq: 12, ate1h: [0.37, 0.37], entre1e2h: [0, 0.21], entre2e8h: [0, 0] },
  { freq: 13, ate1h: [0, 0.34], entre1e2h: [0, 0], entre2e8h: [0, 0] },
  { freq: 14, ate1h: [0, 0.31], entre1e2h: [0, 0], entre2e8h: [0, 0] },
  { freq: 15, ate1h: [0, 0.28], entre1e2h: [0, 0], entre2e8h: [0, 0] },
];

const clip = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

function getFrequencyMultiplier(
  freq: number,
  duration: "ate1h" | "entre1e2h" | "entre2e8h",
  vGreaterThan75: boolean
): number {
  if (freq <= 0) return 1;
  if (freq > 15) return 0;
  const row =
    FM_TABLE.find((r) => r.freq >= freq) || FM_TABLE[FM_TABLE.length - 1];
  const pair = row[duration];
  return vGreaterThan75 ? pair[1] : pair[0];
}

export function calculateNiosh(e: NioshEntry) {
  const HM = e.horizontal <= 25 ? 1 : e.horizontal > 63 ? 0 : 25 / e.horizontal;
  const VM =
    e.verticalOrigem > 175
      ? 0
      : clip(1 - 0.003 * Math.abs(e.verticalOrigem - 75), 0, 1);
  const dEff = Math.max(e.deslocamentoVertical, 25);
  const DM = e.deslocamentoVertical > 175 ? 0 : 0.82 + 4.5 / dEff;
  const AM = e.assimetria > 135 ? 0 : clip(1 - 0.0032 * e.assimetria, 0, 1);
  const CM = COUPLING_MULTIPLIERS[e.coupling];
  const FM = getFrequencyMultiplier(
    e.frequencia,
    e.duracao,
    e.verticalOrigem >= 75
  );
  const PM = e.doisOperadores ? 0.85 : 1.0;

  const resultados = (Object.keys(LOAD_CONSTANTS) as ProfileKey[]).map(
    (key) => {
      const lc = LOAD_CONSTANTS[key].lc;
      const rwl = lc * HM * VM * DM * AM * CM * FM * PM;
      const li = rwl > 0 ? e.pesoLevantado / rwl : 0;
      return { key, label: LOAD_CONSTANTS[key].label, rwl, li };
    }
  );

  return { HM, VM, DM, AM, CM, FM, PM, resultados };
}

export function getNioshClassification(li: number) {
  if (li <= 1)
    return {
      label: "Risco Baixo",
      detail: "Condição aceitável para a maioria dos trabalhadores.",
      color: "bg-green-600 text-white",
    };
  if (li <= 2)
    return {
      label: "Risco Moderado",
      detail:
        "Alguns trabalhadores podem estar em risco. Considerar melhorias no posto.",
      color: "bg-amber-500 text-slate-900",
    };
  if (li <= 3)
    return {
      label: "Risco Alto",
      detail:
        "Tarefa inadequada para parte significativa dos trabalhadores. Redesenho recomendado.",
      color: "bg-orange-500 text-white",
    };
  return {
    label: "Risco Muito Alto",
    detail:
      "Tarefa inadequada para a maioria dos trabalhadores. Redesenho necessário.",
    color: "bg-red-600 text-white",
  };
}
