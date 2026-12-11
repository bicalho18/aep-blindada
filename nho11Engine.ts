// ==========================================================================
// MOTOR DE CÁLCULO — NHO 11 (Fundacentro)
// Avaliação dos Níveis de Iluminamento em Ambientes Internos de Trabalho
// NR-17, item 17.5.3.3 e 17.5.3.4
// ==========================================================================
// A norma define 6 arranjos de medição conforme a disposição das luminárias
// no ambiente (extraídos fielmente da planilha de referência fornecida).
// Cada arranjo usa um subconjunto de pontos (R = área central, Q = lados
// opostos, T = lados opostos no sentido transversal, P = dois cantos opostos)
// e uma fórmula própria para a iluminância média (I).
// ==========================================================================

import {
  CATEGORIAS_NHO11,
  getItemNHO11ById,
  getCategoriaDoItem,
  ItemReferenciaNHO11,
} from "./nho11ReferenceData";

export { CATEGORIAS_NHO11, getItemNHO11ById, getCategoriaDoItem };
export type { ItemReferenciaNHO11 };

export type ModeloMedicaoId = 1 | 2 | 3 | 4 | 5 | 6;

export interface ModeloMedicaoInfo {
  id: ModeloMedicaoId;
  nome: string;
  descricao: string;
  numR: number; // quantidade de pontos do grupo R (0 = não usa)
  numQ: number;
  numT: number;
  numP: number;
  usaNM: boolean; // usa N (luminárias por fila) e M (número de filas)
  usaLW: boolean; // usa L (comprimento) e W (largura) do ambiente em metros
}

export const MODELOS_MEDICAO: ModeloMedicaoInfo[] = [
  {
    id: 1,
    nome: "Modelo 1 — Múltiplas Fileiras (padrão completo)",
    descricao:
      "Ambiente retangular iluminado com fontes de padrão regular, simetricamente espaçadas em duas ou mais fileiras. Requer 8 pontos centrais (R), 4 pontos de lado (Q), 4 pontos de lado transversal (T) e 2 pontos de canto (P).",
    numR: 8,
    numQ: 4,
    numT: 4,
    numP: 2,
    usaNM: true,
    usaLW: false,
  },
  {
    id: 2,
    nome: "Modelo 2 — Luminária Central (ambiente pequeno)",
    descricao:
      "Ambiente retangular com luminária central única. Medição simplificada: apenas 4 pontos de canto (P), com iluminância média sendo a simples média aritmética dos 4 pontos.",
    numR: 0,
    numQ: 0,
    numT: 0,
    numP: 4,
    usaNM: false,
    usaLW: false,
  },
  {
    id: 3,
    nome: "Modelo 3 — Linha Única de Luminárias (padrão completo)",
    descricao:
      "Ambiente retangular com uma única fileira de luminárias. Requer 8 pontos de lado (Q) e 2 pontos de canto (P).",
    numR: 0,
    numQ: 8,
    numT: 0,
    numP: 2,
    usaNM: true,
    usaLW: false,
  },
  {
    id: 4,
    nome: "Modelo 4 — Múltiplas Fileiras (variante reduzida)",
    descricao:
      "Variante do Modelo 1 com menos pontos centrais. Requer 4 pontos centrais (R), 2 pontos de lado (Q), 4 pontos de lado transversal (T) e 2 pontos de canto (P).",
    numR: 4,
    numQ: 2,
    numT: 4,
    numP: 2,
    usaNM: true,
    usaLW: false,
  },
  {
    id: 5,
    nome: "Modelo 5 — Linha Única de Luminárias (variante reduzida)",
    descricao:
      "Variante do Modelo 3 com menos pontos de lado. Requer 6 pontos de lado (Q) e 2 pontos de canto (P).",
    numR: 0,
    numQ: 6,
    numT: 0,
    numP: 2,
    usaNM: true,
    usaLW: false,
  },
  {
    id: 6,
    nome: "Modelo 6 — Baseado nas Dimensões do Ambiente (fórmula geral)",
    descricao:
      "Fórmula geral da NHO 11 que usa diretamente o comprimento (L) e a largura (W) do ambiente em metros, em vez do número de luminárias. Pontos Q e T medidos a aproximadamente 60 cm da parede. Requer 4 pontos centrais (R), 2 pontos de lado (Q), 2 pontos de lado transversal (T) e 2 pontos de canto (P).",
    numR: 4,
    numQ: 2,
    numT: 2,
    numP: 2,
    usaNM: false,
    usaLW: true,
  },
];

export const getModeloInfo = (id: ModeloMedicaoId): ModeloMedicaoInfo =>
  MODELOS_MEDICAO.find((m) => m.id === id)!;

// ---- Pontos medidos (todos em lux, valor lido no luxímetro) ----
export interface PontosMedidos {
  r: number[];
  q: number[];
  t: number[];
  p: number[];
  n: number; // quantidade de luminárias por fila (ou total, conforme o modelo)
  m: number; // número de filas
  l: number; // comprimento do ambiente em metros (Modelo 6)
  w: number; // largura do ambiente em metros (Modelo 6)
}

export const createEmptyPontosMedidos = (modelo: ModeloMedicaoInfo): PontosMedidos => ({
  r: new Array(modelo.numR).fill(0),
  q: new Array(modelo.numQ).fill(0),
  t: new Array(modelo.numT).fill(0),
  p: new Array(modelo.numP).fill(0),
  n: 1,
  m: 1,
  l: 1,
  w: 1,
});

const media = (arr: number[]): number =>
  arr.length === 0 ? 0 : arr.reduce((s, v) => s + v, 0) / arr.length;

// ---- Cálculo da iluminância média (I), conforme o modelo selecionado ----
export function calcularIluminanciaMedia(modeloId: ModeloMedicaoId, pontos: PontosMedidos): number {
  const R = media(pontos.r);
  const Q = media(pontos.q);
  const T = media(pontos.t);
  const P = media(pontos.p);
  const { n: N, m: M, l: L, w: W } = pontos;

  switch (modeloId) {
    case 1: {
      // I = [R(N-1)(M-1) + Q(N-1) + T(M-1) + P] / (N.M)
      if (N * M === 0) return 0;
      return (R * (N - 1) * (M - 1) + Q * (N - 1) + T * (M - 1) + P) / (N * M);
    }
    case 2: {
      // I = (P1+P2+P3+P4) / 4 — média simples dos 4 pontos de canto
      return P;
    }
    case 3: {
      // I = [Q(N-1) + P] / N
      if (N === 0) return 0;
      return (Q * (N - 1) + P) / N;
    }
    case 4: {
      // I = [R.N(M-1) + Q.N + T(M-1) + P] / [M(N+1)]
      if (M * (N + 1) === 0) return 0;
      return (R * N * (M - 1) + Q * N + T * (M - 1) + P) / (M * (N + 1));
    }
    case 5: {
      // I = [Q.N + P] / (N+1)
      if (N + 1 === 0) return 0;
      return (Q * N + P) / (N + 1);
    }
    case 6: {
      // I = [R(L-8)(W-8) + Q(L-8) + 8T(W-8) + 64P] / (W.L)
      if (W * L === 0) return 0;
      return (R * (L - 8) * (W - 8) + Q * (L - 8) + 8 * T * (W - 8) + 64 * P) / (W * L);
    }
    default:
      return 0;
  }
}

// ---- Classificação de conformidade ----
export type ClassificacaoNHO11 = "conforme" | "nao_conforme" | "sem_referencia";

export interface ResultadoNHO11 {
  iluminanciaMedia: number;
  eLuxExigido?: number;
  ircRaExigido?: number;
  classificacaoLux: ClassificacaoNHO11;
  classificacaoIrc: ClassificacaoNHO11;
  percentualAtendimento?: number; // I / eLux * 100
}

export function avaliarConformidade(
  iluminanciaMedia: number,
  item: ItemReferenciaNHO11 | undefined,
  ircMedido?: number
): ResultadoNHO11 {
  if (!item || item.eLux === undefined) {
    return {
      iluminanciaMedia,
      classificacaoLux: "sem_referencia",
      classificacaoIrc: "sem_referencia",
    };
  }

  const classificacaoLux: ClassificacaoNHO11 =
    iluminanciaMedia >= item.eLux ? "conforme" : "nao_conforme";

  let classificacaoIrc: ClassificacaoNHO11 = "sem_referencia";
  if (item.ircRa !== undefined && ircMedido !== undefined) {
    classificacaoIrc = ircMedido >= item.ircRa ? "conforme" : "nao_conforme";
  }

  return {
    iluminanciaMedia,
    eLuxExigido: item.eLux,
    ircRaExigido: item.ircRa,
    classificacaoLux,
    classificacaoIrc,
    percentualAtendimento: Math.round((iluminanciaMedia / item.eLux) * 100),
  };
}

export const CLASSIFICACAO_LABELS: Record<ClassificacaoNHO11, { label: string; color: string }> = {
  conforme: { label: "Conforme", color: "bg-green-600 text-white" },
  nao_conforme: { label: "Não Conforme", color: "bg-red-600 text-white" },
  sem_referencia: { label: "Sem Referência", color: "bg-slate-400 text-white" },
};

// ==========================================================================
// ENTRADA DE AVALIAÇÃO NHO 11 (uma medição completa, salva no hub)
// ==========================================================================
export interface NHO11Entry {
  id: string;
  operacao: string;
  avaliador: string;
  dataAnalise: string;
  photo?: string;

  categoriaId: number; // número da categoria (1-31)
  itemId: string; // id do item específico dentro da categoria

  modeloMedicao: ModeloMedicaoId;
  pontos: PontosMedidos;
  ircMedido?: number;

  interpretation: string;
  recommendation: string;
}

export const createEmptyNHO11Entry = (): NHO11Entry => {
  const modeloPadrao = getModeloInfo(6);
  return {
    id: "nho11_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
    operacao: "",
    avaliador: "",
    dataAnalise: "",
    categoriaId: 1,
    itemId: CATEGORIAS_NHO11[0].itens[0]?.id ?? "",
    modeloMedicao: 6,
    pontos: createEmptyPontosMedidos(modeloPadrao),
    interpretation: "",
    recommendation: "",
  };
};

export function calcularNHO11(entry: NHO11Entry): ResultadoNHO11 {
  const iluminanciaMedia = calcularIluminanciaMedia(entry.modeloMedicao, entry.pontos);
  const item = getItemNHO11ById(entry.itemId);
  return avaliarConformidade(iluminanciaMedia, item, entry.ircMedido);
}
