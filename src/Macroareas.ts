import React from "react";
import { Briefcase, Truck, Armchair, Wrench, Thermometer } from "lucide-react";

// ==========================================================================
// MACROÁREAS NR-17 — fonte única de verdade
// Extraído do App.tsx para ser compartilhado com a Biblioteca de Exposições
// Ergonômicas sem gerar import circular.
// A NR-17 é usada aqui apenas como MACROESTRUTURA de alto nível; a lógica
// interna de subcategorias/tipos de exposição (em ergoLibraryData.ts) segue
// lógica ergonômica própria, não a redação literal da norma.
// ==========================================================================

export type MacroAreaId =
  | "organizacao"
  | "movimentacao"
  | "mobiliario"
  | "maquinas"
  | "conforto";

export interface MacroArea {
  id: MacroAreaId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<any>;
  color: string;
  bgLight: string;
}

export const MACRO_AREAS: Record<MacroAreaId, MacroArea> = {
  organizacao: {
    id: "organizacao",
    title:
      "Organização do Trabalho (Incluindo Fatores Psicossociais e Cognitivos)",
    subtitle: "Aspectos de ritmo, cobrança e estrutura de tarefas.",
    icon: Briefcase,
    color: "text-blue-800",
    bgLight: "bg-blue-50",
  },
  movimentacao: {
    id: "movimentacao",
    title: "Exigências Biomecânicas (Posturas, Força e Movimentação de Cargas)",
    subtitle: "Posturas, força, repetitividade e levantamento/transporte.",
    icon: Truck,
    color: "text-amber-600",
    bgLight: "bg-amber-50",
  },
  mobiliario: {
    id: "mobiliario",
    title: "Mobiliário dos Postos de Trabalho",
    subtitle: "Bancadas, postos de checkout e assentos.",
    icon: Armchair,
    color: "text-emerald-600",
    bgLight: "bg-emerald-50",
  },
  maquinas: {
    id: "maquinas",
    title: "Trabalho com Máquinas, Equipamentos e Ferramentas Manuais",
    subtitle: "Ferramental de mão, vibrações e acionadores.",
    icon: Wrench,
    color: "text-sky-600",
    bgLight: "bg-sky-50",
  },
  conforto: {
    id: "conforto",
    title: "Condições de Conforto no Ambiente de Trabalho",
    subtitle: "Iluminação, ruído de fundo e estresse térmico.",
    icon: Thermometer,
    color: "text-rose-600",
    bgLight: "bg-rose-50",
  },
};
