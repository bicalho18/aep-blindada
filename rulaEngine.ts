// ==========================================================================
// MOTOR DE CÁLCULO DO MÉTODO RULA
// Separado em arquivo próprio para ser usado tanto pela calculadora
// interativa quanto pelo relatório final (Visualizar Laudo).
// ==========================================================================

export interface RulaEntry {
  id: string;
  photo: string | null;
  operacao: string;
  dataAnalise: string;

  upperArmBase: number;
  shoulderRaised: boolean;
  armAbducted: boolean;
  armSupported: boolean;

  forearmBase: number;
  crossMidline: boolean;
  outToSide: boolean;

  wristPosition: number;
  wristNearEnd: boolean;
  wristTwist: number;

  muscleUseA: boolean;
  forceLoadA: number;

  neckBase: number;
  neckTwisted: boolean;
  neckSideBent: boolean;

  trunkBase: number;
  trunkTwisted: boolean;
  trunkSideBent: boolean;

  legs: number;

  muscleUseB: boolean;
  forceLoadB: number;

  interpretation: string;
  recommendation: string;
}

export const createEmptyRulaEntry = (): RulaEntry => ({
  id: "rula_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  photo: null,
  operacao: "",
  dataAnalise: "",
  upperArmBase: 1,
  shoulderRaised: false,
  armAbducted: false,
  armSupported: false,
  forearmBase: 1,
  crossMidline: false,
  outToSide: false,
  wristPosition: 1,
  wristNearEnd: false,
  wristTwist: 1,
  muscleUseA: false,
  forceLoadA: 0,
  neckBase: 1,
  neckTwisted: false,
  neckSideBent: false,
  trunkBase: 1,
  trunkTwisted: false,
  trunkSideBent: false,
  legs: 1,
  muscleUseB: false,
  forceLoadB: 0,
  interpretation: "",
  recommendation: "",
});

// TABELA A: [Braço 1-6][Antebraço 1-3][Punho 1-4] -> [Torção 1, Torção 2]
const TABLE_A: number[][][][] = [
  [
    [
      [1, 2],
      [2, 2],
      [2, 3],
      [3, 3],
    ],
    [
      [2, 2],
      [2, 2],
      [3, 3],
      [3, 3],
    ],
    [
      [2, 3],
      [2, 3],
      [3, 3],
      [4, 4],
    ],
  ],
  [
    [
      [2, 2],
      [2, 3],
      [3, 3],
      [4, 4],
    ],
    [
      [2, 2],
      [2, 3],
      [3, 3],
      [4, 4],
    ],
    [
      [2, 3],
      [3, 3],
      [4, 4],
      [4, 5],
    ],
  ],
  [
    [
      [2, 3],
      [3, 3],
      [4, 4],
      [5, 5],
    ],
    [
      [2, 3],
      [3, 3],
      [4, 4],
      [5, 5],
    ],
    [
      [2, 3],
      [3, 4],
      [4, 4],
      [5, 5],
    ],
  ],
  [
    [
      [3, 4],
      [4, 4],
      [4, 4],
      [5, 5],
    ],
    [
      [3, 4],
      [4, 4],
      [4, 4],
      [5, 5],
    ],
    [
      [3, 4],
      [4, 5],
      [5, 5],
      [6, 6],
    ],
  ],
  [
    [
      [5, 5],
      [5, 5],
      [5, 5],
      [6, 7],
    ],
    [
      [5, 6],
      [6, 6],
      [6, 7],
      [7, 7],
    ],
    [
      [6, 6],
      [6, 7],
      [7, 7],
      [7, 8],
    ],
  ],
  [
    [
      [7, 7],
      [7, 7],
      [7, 8],
      [8, 9],
    ],
    [
      [7, 8],
      [8, 8],
      [8, 9],
      [9, 9],
    ],
    [
      [9, 9],
      [9, 9],
      [9, 9],
      [9, 9],
    ],
  ],
];

// TABELA B: [Pescoço 1-7+][Tronco 1-6] -> [Perna 1, Perna 2]
const TABLE_B: number[][][] = [
  [
    [1, 2],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 4],
    [4, 4],
  ],
  [
    [1, 2],
    [2, 2],
    [3, 4],
    [4, 5],
    [5, 5],
    [5, 5],
  ],
  [
    [2, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 5],
    [6, 6],
  ],
  [
    [2, 3],
    [2, 3],
    [3, 4],
    [4, 5],
    [6, 6],
    [6, 6],
  ],
  [
    [3, 4],
    [4, 4],
    [4, 5],
    [5, 6],
    [6, 6],
    [6, 6],
  ],
  [
    [4, 5],
    [5, 5],
    [5, 6],
    [6, 7],
    [7, 7],
    [7, 7],
  ],
  [
    [5, 5],
    [5, 6],
    [6, 7],
    [7, 7],
    [7, 7],
    [7, 7],
  ],
];

// TABELA C: [Score A 1-8+][Score B 1-7+]
const TABLE_C: number[][] = [
  [1, 2, 3, 3, 4, 5, 5],
  [2, 2, 3, 4, 4, 5, 5],
  [3, 3, 3, 4, 4, 5, 6],
  [3, 3, 3, 4, 5, 6, 6],
  [4, 4, 4, 5, 6, 7, 7],
  [4, 4, 5, 6, 6, 7, 7],
  [5, 5, 6, 6, 7, 7, 7],
  [5, 5, 6, 7, 7, 7, 7],
];

const clip = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export function calculateRula(e: RulaEntry) {
  const upperArmFinal = clip(
    e.upperArmBase +
      (e.shoulderRaised ? 1 : 0) +
      (e.armAbducted ? 1 : 0) +
      (e.armSupported ? -1 : 0),
    1,
    6
  );
  const forearmFinal = clip(
    e.forearmBase + (e.crossMidline ? 1 : 0) + (e.outToSide ? 1 : 0),
    1,
    3
  );
  const wristFinal = clip(e.wristPosition + (e.wristNearEnd ? 1 : 0), 1, 4);

  const tableAValue =
    TABLE_A[upperArmFinal - 1][forearmFinal - 1][wristFinal - 1][
      e.wristTwist - 1
    ];
  const scoreA = clip(
    tableAValue + (e.muscleUseA ? 1 : 0) + e.forceLoadA,
    1,
    8
  );

  const neckFinal = clip(
    e.neckBase + (e.neckTwisted ? 1 : 0) + (e.neckSideBent ? 1 : 0),
    1,
    7
  );
  const trunkFinal = clip(
    e.trunkBase + (e.trunkTwisted ? 1 : 0) + (e.trunkSideBent ? 1 : 0),
    1,
    6
  );

  const tableBValue = TABLE_B[neckFinal - 1][trunkFinal - 1][e.legs - 1];
  const scoreB = clip(
    tableBValue + (e.muscleUseB ? 1 : 0) + e.forceLoadB,
    1,
    7
  );

  const finalScore = TABLE_C[scoreA - 1][scoreB - 1];

  return {
    upperArmFinal,
    forearmFinal,
    wristFinal,
    neckFinal,
    trunkFinal,
    scoreA,
    scoreB,
    finalScore,
  };
}

export function getRulaClassification(score: number) {
  if (score <= 2)
    return {
      label: "Aceitável",
      detail:
        "Postura aceitável se não for mantida ou repetida por longos períodos.",
      color: "bg-green-600 text-white",
    };
  if (score <= 4)
    return {
      label: "Investigar",
      detail: "É necessário investigar mais e possivelmente fazer mudanças.",
      color: "bg-amber-500 text-slate-900",
    };
  if (score <= 6)
    return {
      label: "Investigar e Mudar Logo",
      detail: "Investigação e mudanças são necessárias em breve.",
      color: "bg-orange-500 text-white",
    };
  return {
    label: "Investigar e Mudar Imediatamente",
    detail:
      "A postura representa risco elevado; mudanças são necessárias imediatamente.",
    color: "bg-red-600 text-white",
  };
}
