import {
  Campanha,
  PlanoAcaoPsicossocial,
  AcaoPsicossocial,
} from "./Gestaopsicossocialtypes";
import { RulaEntry } from "./rulaEngine";
import { NioshEntry } from "./nioshEngine";
import { NasaTlxEntry } from "./nasaTlxEngine";
import { MooreGargEntry } from "./mooreGargEngine";
import { RodgersEntry } from "./rodgersEngine";

// Type genérico para AEPEntry (para evitar import circular)
type AEPEntry = any;

// ============================================
// CÁLCULO DE INDICADORES - DASHBOARD EXECUTIVO
// ============================================

/**
 * Métricas básicas de AEP
 */
export interface MetricasAEP {
  totalAEPCadastradas: number;
  totalAEPConcluidas: number;
  totalAEPEmAndamento: number;
  totalAEPPendentes: number;
  totalAEPVencidas: number;
  ultimaAtualizacao: string;
}

export function calcularMetricasAEP(
  entries: AEPEntry[],
  rulaEntries?: RulaEntry[],
  nioshEntries?: NioshEntry[],
  nasaTlxEntries?: NasaTlxEntry[],
  mooreGargEntries?: MooreGargEntry[],
  rodgersEntries?: RodgersEntry[]
): MetricasAEP {
  const hoje = new Date().toISOString().split("T")[0];

  let totalAEPConcluidas = 0;
  let totalAEPEmAndamento = 0;
  let totalAEPPendentes = 0;
  let totalAEPVencidas = 0;

  for (const entry of entries) {
    if (entry.status === "Controlado") {
      totalAEPConcluidas++;
    } else if (entry.status === "Sob Análise") {
      totalAEPEmAndamento++;
    } else if (entry.status === "Identificado") {
      totalAEPPendentes++;
    }
    // Nota: sem data de vencimento em AEPEntry ainda — será adicionada depois
  }

  return {
    totalAEPCadastradas: entries.length,
    totalAEPConcluidas,
    totalAEPEmAndamento,
    totalAEPPendentes,
    totalAEPVencidas,
    ultimaAtualizacao: new Date().toISOString(),
  };
}

/**
 * Calcular Maturidade da Gestão Ergonômica (0-100)
 * Critérios: Diagnóstico, Inventário, AEPs, Plano, Reavaliações, Monitoramento, Indicadores
 */
export interface MaturidadeGestaoErgonomica {
  escore: number; // 0-100
  nivel: "incompleto" | "basico" | "defensavel" | "robusto";
  componentes: {
    diagnosticoInicial: number; // 0-100
    inventarioErgonomico: number;
    aepsConcluidas: number;
    planoDeAcao: number;
    reavaliacoes: number;
    monitoramento: number;
    indicadores: number;
  };
}

export function calcularMaturidadeGestaoErgonomica(
  entries: AEPEntry[],
  planosPsicossociais?: PlanoAcaoPsicossocial[]
): MaturidadeGestaoErgonomica {
  // Scoring simplificado (cada componente: 0-100 baseado em dados reais)

  // 1. Diagnóstico Inicial: se existem AEPs, assume que diagnóstico foi feito (50%) + qualidade (50%)
  const diagnosticoInicial =
    entries.length > 0
      ? 50 + Math.min(50, (entries.length / 20) * 50) // Max 100 se ≥20 AEPs
      : 0;

  // 2. Inventário Ergonômico: % de AEPs com dados de Natureza caracterizada
  const comNatureza = entries.filter((e) => e.macroAreaId).length;
  const inventarioErgonomico =
    entries.length > 0 ? (comNatureza / entries.length) * 100 : 0;

  // 3. AEPs Concluídas: % de AEPs com status "Controlado"
  const concluidas = entries.filter((e) => e.status === "Controlado").length;
  const aepsConcluidas =
    entries.length > 0 ? (concluidas / entries.length) * 100 : 0;

  // 4. Plano de Ação: se existem planos psicossociais, considerar como 60% base + 40% de conclusão
  const planosPsicossociaisExistem =
    planosPsicossociais && planosPsicossociais.length > 0;
  const planoDeAcao = planosPsicossociaisExistem ? 60 : 0;

  // 5. Reavaliações: sem histórico temporal, marcar como 0 (insuficiente ainda)
  const reavaliacoes = 0;

  // 6. Monitoramento: sem rastreamento contínuo, marcar como 0
  const monitoramento = 0;

  // 7. Indicadores: sem histórico, marcar como 0
  const indicadores = 0;

  const escore = Math.round(
    (diagnosticoInicial +
      inventarioErgonomico +
      aepsConcluidas +
      planoDeAcao +
      reavaliacoes +
      monitoramento +
      indicadores) /
      7
  );

  const nivel: "incompleto" | "basico" | "defensavel" | "robusto" =
    escore < 25
      ? "incompleto"
      : escore < 50
      ? "basico"
      : escore < 75
      ? "defensavel"
      : "robusto";

  return {
    escore,
    nivel,
    componentes: {
      diagnosticoInicial: Math.round(diagnosticoInicial),
      inventarioErgonomico: Math.round(inventarioErgonomico),
      aepsConcluidas: Math.round(aepsConcluidas),
      planoDeAcao: Math.round(planoDeAcao),
      reavaliacoes,
      monitoramento,
      indicadores,
    },
  };
}

/**
 * Contar riscos por natureza
 */
export interface RiscosPorNatureza {
  biomecanicoQuantidade: number;
  organizacionalQuantidade: number;
  ambientalQuantidade: number;
  cognitivoQuantidade: number;
  psicossocialQuantidade: number;
}

export function calcularRiscosPorNatureza(
  entries: AEPEntry[]
): RiscosPorNatureza {
  // Mapeamento simplificado: macroAreaId → natureza
  const naturezaMap: Record<string, string> = {
    movimentacao: "biomecanicoQuantidade",
    mobiliario: "biomecanicoQuantidade",
    maquinas: "ambientalQuantidade",
    conforto: "ambientalQuantidade",
    organizacao: "organizacionalQuantidade",
  };

  const resultado: RiscosPorNatureza = {
    biomecanicoQuantidade: 0,
    organizacionalQuantidade: 0,
    ambientalQuantidade: 0,
    cognitivoQuantidade: 0,
    psicossocialQuantidade: 0,
  };

  for (const entry of entries) {
    const chaveNatureza =
      naturezaMap[entry.macroAreaId] || "cognitivoQuantidade";
    resultado[chaveNatureza as keyof RiscosPorNatureza]++;
  }

  return resultado;
}

/**
 * Alertas Inteligentes — gerar cartões de alerta baseados em dados reais
 */
export interface AlertaInteligente {
  id: string;
  tipo: "info" | "warning" | "error";
  titulo: string;
  descricao: string;
  dataGerada: string;
}

export function gerarAlertasInteligentes(
  entries: AEPEntry[],
  planosPsicossociais?: PlanoAcaoPsicossocial[]
): AlertaInteligente[] {
  const alertas: AlertaInteligente[] = [];
  const hoje = new Date();

  // Alerta 1: AEPs vencidas (usando proxy: AEPs com status "Identificado" há muito tempo)
  const aepsPendentes = entries.filter(
    (e) => e.status === "Identificado"
  ).length;
  if (aepsPendentes > 0) {
    alertas.push({
      id: "alerta_aeps_pendentes",
      tipo: "error",
      titulo: `${aepsPendentes} AEP${aepsPendentes > 1 ? "s" : ""} Pendente${
        aepsPendentes > 1 ? "s" : ""
      }`,
      descricao: `Existem ${aepsPendentes} avaliações ergonômicas preliminares ainda sem análise concluída.`,
      dataGerada: hoje.toISOString(),
    });
  }

  // Alerta 2: Ações atrasadas (simulado — sem data de vencimento real ainda)
  if (planosPsicossociais && planosPsicossociais.length > 0) {
    const acoesAtrasadas = planosPsicossociais
      .flatMap((p) => p.acoes)
      .filter((a) => a.status === "atrasado").length;
    if (acoesAtrasadas > 0) {
      alertas.push({
        id: "alerta_acoes_atrasadas",
        tipo: "error",
        titulo: `${acoesAtrasadas} Ação${
          acoesAtrasadas > 1 ? "es" : ""
        } Atrasada${acoesAtrasadas > 1 ? "s" : ""}`,
        descricao: `Existem ${acoesAtrasadas} ações do Plano de Ação com prazo vencido.`,
        dataGerada: hoje.toISOString(),
      });
    }
  }

  // Alerta 3: Cobertura baixa de AEPs
  if (entries.length < 5) {
    alertas.push({
      id: "alerta_cobertura_baixa",
      tipo: "warning",
      titulo: "Cobertura de AEP Insuficiente",
      descricao:
        "Recomenda-se conduzir avaliações para pelo menos 5 postos/cargos diferentes para construir um programa robusto.",
      dataGerada: hoje.toISOString(),
    });
  }

  // Alerta 4: Nenhuma ação de Psicossocial implementada
  if (!planosPsicossociais || planosPsicossociais.length === 0) {
    alertas.push({
      id: "alerta_psicossocial_nao_iniciado",
      tipo: "info",
      titulo: "Gestão de Fatores Psicossociais Não Iniciada",
      descricao:
        "Recomenda-se iniciar avaliação de fatores psicossociais conforme mandatório pela Portaria MTE 1.419/2024.",
      dataGerada: hoje.toISOString(),
    });
  }

  return alertas;
}

/**
 * Agregação de indicadores para tela inicial
 */
export interface IndicadoresExecutivos {
  metricsAEP: MetricasAEP;
  maturidadeGestao: MaturidadeGestaoErgonomica;
  riscosPorNatureza: RiscosPorNatureza;
  alertasInteligentes: AlertaInteligente[];
}

export function calcularIndicadoresExecutivos(
  entries: AEPEntry[],
  planosPsicossociais?: PlanoAcaoPsicossocial[],
  rulaEntries?: RulaEntry[],
  nioshEntries?: NioshEntry[],
  nasaTlxEntries?: NasaTlxEntry[],
  mooreGargEntries?: MooreGargEntry[],
  rodgersEntries?: RodgersEntry[]
): IndicadoresExecutivos {
  return {
    metricsAEP: calcularMetricasAEP(
      entries,
      rulaEntries,
      nioshEntries,
      nasaTlxEntries,
      mooreGargEntries,
      rodgersEntries
    ),
    maturidadeGestao: calcularMaturidadeGestaoErgonomica(
      entries,
      planosPsicossociais
    ),
    riscosPorNatureza: calcularRiscosPorNatureza(entries),
    alertasInteligentes: gerarAlertasInteligentes(entries, planosPsicossociais),
  };
}

/**
 * Calcular status/cor para componente de maturidade
 */
export function obterStatusMaturidade(
  escore: number
): "verde" | "amarelo" | "vermelho" {
  if (escore >= 70) return "verde";
  if (escore >= 40) return "amarelo";
  return "vermelho";
}

/**
 * Cores para gráfico de riscos por natureza
 */
export const CORES_NATUREZA = {
  biomecanicoQuantidade: "#ef4444", // red
  organizacionalQuantidade: "#f97316", // orange
  ambientalQuantidade: "#eab308", // yellow
  cognitivoQuantidade: "#3b82f6", // blue
  psicossocialQuantidade: "#ec4899", // pink
};
