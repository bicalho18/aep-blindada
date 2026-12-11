import type { AEPEntry } from "./App";
import React, { useMemo } from "react";
import {
  BarChart3,
  AlertTriangle,
  Clock,
  AlertCircle,
  Activity,
  Plus,
} from "lucide-react";
import { PlanoAcaoPsicossocial } from "./Gestaopsicossocialtypes";
import {
  calcularIndicadoresExecutivos,
  obterStatusMaturidade,
  CORES_NATUREZA,
  IndicadoresExecutivos,
} from "./Dashboardexecutivodata";
import { RulaEntry } from "./rulaEngine";
import { NioshEntry } from "./nioshEngine";
import { NasaTlxEntry } from "./nasaTlxEngine";
import { MooreGargEntry } from "./mooreGargEngine";
import { RodgersEntry } from "./rodgersEngine";

interface DashboardExecutivoProps {
  entries: AEPEntry[];
  setAba: (aba: string) => void;
  setIsModalOpen?: (aberto: boolean) => void;
  planosPsicossociais?: PlanoAcaoPsicossocial[];
  rulaEntries?: RulaEntry[];
  nioshEntries?: NioshEntry[];
  nasaTlxEntries?: NasaTlxEntry[];
  mooreGargEntries?: MooreGargEntry[];
  rodgersEntries?: RodgersEntry[];
  // ========== ETAPA 4 — META DO PROJETO (Empresa > Projeto) ==========
  metaAEP?: number;
  metaAET?: number;
  // ========== ETAPA 6 — CONTAGEM REAL DE AEPs CONCLUÍDAS (histórico) ==========
  totalAEPsConcluidas?: number;
}

// ==========================================================================
// FASE 2 DA REARQUITETURA VISUAL — DASHBOARD COMO COCKPIT DE GESTÃO
// Mesmos dados, mesmos props, mesmo cálculo (calcularIndicadoresExecutivos
// não foi tocado). Só a apresentação: cards grandes → faixa de indicadores
// compacta, painéis, listas e barras — sem cartões coloridos/decorativos.
// ==========================================================================
export const DashboardExecutivo: React.FC<DashboardExecutivoProps> = ({
  entries,
  setAba,
  setIsModalOpen,
  planosPsicossociais,
  rulaEntries,
  nioshEntries,
  nasaTlxEntries,
  mooreGargEntries,
  rodgersEntries,
  metaAEP,
  metaAET,
  totalAEPsConcluidas,
}) => {
  const indicadores = useMemo(
    () =>
      calcularIndicadoresExecutivos(
        entries,
        planosPsicossociais,
        rulaEntries,
        nioshEntries,
        nasaTlxEntries,
        mooreGargEntries,
        rodgersEntries
      ),
    [
      entries,
      planosPsicossociais,
      rulaEntries,
      nioshEntries,
      nasaTlxEntries,
      mooreGargEntries,
      rodgersEntries,
    ]
  );

  const handleNovaAEP = () => {
    setAba("aep");
    window.scrollTo(0, 0);
  };

  const totalAEPExibido =
    typeof totalAEPsConcluidas === "number"
      ? totalAEPsConcluidas
      : indicadores.metricsAEP.totalAEPCadastradas;
  const temMetaAEP = typeof metaAEP === "number" && metaAEP > 0;
  const percentualMetaAEP = temMetaAEP
    ? Math.min(100, Math.round((totalAEPExibido / metaAEP) * 100))
    : null;

  const statusMaturidade = obterStatusMaturidade(
    indicadores.maturidadeGestao.escore
  );
  const corMaturidade =
    statusMaturidade === "verde"
      ? "#16a34a"
      : statusMaturidade === "amarelo"
      ? "#d97706"
      : "#dc2626";

  const acoesPendentes = planosPsicossociais
    ? planosPsicossociais
        .flatMap((p) => p.acoes)
        .filter((a) => a.status === "pendente").length
    : 0;
  const acoesAtrasadas = planosPsicossociais
    ? planosPsicossociais
        .flatMap((p) => p.acoes)
        .filter((a) => a.status === "atrasado").length
    : 0;
  const acoesConcluidas = planosPsicossociais
    ? planosPsicossociais
        .flatMap((p) => p.acoes)
        .filter((a) => a.status === "concluido").length
    : 0;

  const maxRiscoNatureza = Math.max(
    1,
    ...Object.values(indicadores.riscosPorNatureza)
  );
  const totalRiscoNatureza = Object.values(
    indicadores.riscosPorNatureza
  ).reduce((a, b) => a + b, 0);

  return (
    <div className="bg-slate-50 -m-6 p-4 min-h-screen">
      {/* ========== TOOLBAR ========== */}
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-[15px] font-bold text-slate-900">
            Dashboard Executivo
          </h1>
          <p className="text-[11px] text-slate-500">
            Visão consolidada da gestão de ergonomia — atualizado em{" "}
            {new Date(indicadores.metricsAEP.ultimaAtualizacao).toLocaleString(
              "pt-BR"
            )}
          </p>
        </div>
        <button
          onClick={handleNovaAEP}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide bg-blue-800 text-white hover:bg-blue-900 transition"
        >
          <Plus size={13} />
          Nova Avaliação
        </button>
      </div>

      {/* ========== FAIXA DE INDICADORES (substitui os 4 cards grandes) ========== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 divide-x divide-slate-200 border border-slate-200 bg-white mb-4">
        <IndicatorCell
          label="AEP Concluídas"
          valor={totalAEPExibido}
          meta={temMetaAEP ? metaAEP : undefined}
          percentual={percentualMetaAEP ?? undefined}
          icon={<BarChart3 size={13} className="text-blue-800" />}
        />
        <IndicatorCell
          label="Em Andamento"
          valor={indicadores.metricsAEP.totalAEPEmAndamento}
          icon={<Clock size={13} className="text-amber-600" />}
        />
        <IndicatorCell
          label="Pendentes"
          valor={indicadores.metricsAEP.totalAEPPendentes}
          icon={<AlertCircle size={13} className="text-orange-600" />}
        />
        <IndicatorCell
          label="Vencidas"
          valor={indicadores.metricsAEP.totalAEPVencidas}
          icon={<AlertTriangle size={13} className="text-red-600" />}
          destaque={indicadores.metricsAEP.totalAEPVencidas > 0}
        />
        <IndicatorCell
          label="Perigos na AEP Atual"
          valor={entries.length}
          icon={<Activity size={13} className="text-slate-500" />}
          className="hidden lg:flex"
        />
      </div>

      {typeof metaAET === "number" && metaAET > 0 && (
        <div className="border border-slate-200 bg-white px-3 py-2 mb-4 flex items-center justify-between text-[11px]">
          <span className="text-slate-500">
            Meta de AET do projeto — módulo de AET consultável na aba própria.
          </span>
          <span className="font-bold text-slate-700">0 / {metaAET}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* ========== MATURIDADE DA GESTÃO (lista + barra, sem donut) ========== */}
        <Panel
          titulo="Maturidade da Gestão Ergonômica"
          className="lg:col-span-7"
        >
          <div className="flex items-center gap-3 pb-3 mb-3 border-b border-slate-100">
            <span className="text-2xl font-bold text-slate-900 leading-none">
              {indicadores.maturidadeGestao.escore}
            </span>
            <span className="text-[11px] text-slate-400">/ 100</span>
            <div className="flex-1 h-1.5 bg-slate-100 overflow-hidden">
              <div
                className="h-1.5"
                style={{
                  width: `${indicadores.maturidadeGestao.escore}%`,
                  backgroundColor: corMaturidade,
                }}
              />
            </div>
            <span
              className="text-[11px] font-bold uppercase tracking-wide capitalize"
              style={{ color: corMaturidade }}
            >
              {indicadores.maturidadeGestao.nivel}
            </span>
          </div>

          <table className="w-full text-[11px]">
            <tbody>
              {[
                {
                  label: "Diagnóstico Inicial",
                  valor:
                    indicadores.maturidadeGestao.componentes.diagnosticoInicial,
                },
                {
                  label: "Inventário Ergonômico",
                  valor:
                    indicadores.maturidadeGestao.componentes
                      .inventarioErgonomico,
                },
                {
                  label: "AEPs Concluídas",
                  valor:
                    indicadores.maturidadeGestao.componentes.aepsConcluidas,
                },
                {
                  label: "Plano de Ação",
                  valor: indicadores.maturidadeGestao.componentes.planoDeAcao,
                },
                {
                  label: "Reavaliações",
                  valor: indicadores.maturidadeGestao.componentes.reavaliacoes,
                  hint: "Requer histórico",
                },
                {
                  label: "Monitoramento",
                  valor: indicadores.maturidadeGestao.componentes.monitoramento,
                  hint: "Requer histórico",
                },
                {
                  label: "Indicadores",
                  valor: indicadores.maturidadeGestao.componentes.indicadores,
                  hint: "Requer histórico",
                },
              ].map((comp, idx) => (
                <tr
                  key={idx}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="py-1.5 pr-3 text-slate-600 whitespace-nowrap w-40">
                    {comp.label}
                  </td>
                  <td className="py-1.5 pr-3 w-full">
                    <div className="h-1.5 bg-slate-100 overflow-hidden">
                      <div
                        className={`h-1.5 ${
                          comp.valor === 0
                            ? "bg-slate-300"
                            : comp.valor < 40
                            ? "bg-red-500"
                            : comp.valor < 70
                            ? "bg-amber-500"
                            : "bg-green-600"
                        }`}
                        style={{ width: `${comp.valor}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-1.5 pr-2 text-right font-bold text-slate-700 w-10">
                    {comp.valor}%
                  </td>
                  <td className="py-1.5 text-slate-400 italic whitespace-nowrap">
                    {comp.hint || ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        {/* ========== RISCOS POR NATUREZA (barra empilhada + tabela, sem pizza SVG) ========== */}
        <Panel
          titulo="Inventário Ergonômico por Natureza"
          className="lg:col-span-5"
        >
          {totalRiscoNatureza === 0 ? (
            <p className="text-[11px] text-slate-400 italic py-4 text-center">
              Nenhum risco identificado ainda.
            </p>
          ) : (
            <>
              <div className="flex h-3 w-full overflow-hidden mb-3">
                {Object.entries(indicadores.riscosPorNatureza).map(
                  ([chave, quantidade]) => (
                    <div
                      key={chave}
                      style={{
                        width: `${(quantidade / totalRiscoNatureza) * 100}%`,
                        backgroundColor:
                          CORES_NATUREZA[chave as keyof typeof CORES_NATUREZA],
                      }}
                    />
                  )
                )}
              </div>
              <table className="w-full text-[11px]">
                <tbody>
                  {Object.entries(indicadores.riscosPorNatureza).map(
                    ([chave, quantidade]) => {
                      const labels: Record<string, string> = {
                        biomecanicoQuantidade: "Biomecânicos",
                        organizacionalQuantidade: "Organizacionais",
                        ambientalQuantidade: "Ambientais",
                        cognitivoQuantidade: "Cognitivos",
                        psicossocialQuantidade: "Psicossociais",
                      };
                      return (
                        <tr
                          key={chave}
                          className="border-b border-slate-50 last:border-0"
                        >
                          <td className="py-1 pr-2 w-4">
                            <span
                              className="inline-block w-2.5 h-2.5"
                              style={{
                                backgroundColor:
                                  CORES_NATUREZA[
                                    chave as keyof typeof CORES_NATUREZA
                                  ],
                              }}
                            />
                          </td>
                          <td className="py-1 pr-2 text-slate-600">
                            {labels[chave]}
                          </td>
                          <td className="py-1 text-right font-bold text-slate-800">
                            {quantidade}
                          </td>
                          <td className="py-1 pl-2 text-right text-slate-400 w-12">
                            {Math.round(
                              (quantidade / totalRiscoNatureza) * 100
                            )}
                            %
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </>
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
        {/* ========== ALERTAS INTELIGENTES (lista densa, não cards coloridos) ========== */}
        <Panel titulo="Alertas Inteligentes" className="lg:col-span-7">
          {indicadores.alertasInteligentes.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic py-4 text-center">
              Nenhum alerta no momento.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {indicadores.alertasInteligentes.map((alerta) => (
                <li key={alerta.id} className="py-2 flex items-start gap-2">
                  <span
                    className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                      alerta.tipo === "error"
                        ? "bg-red-600"
                        : alerta.tipo === "warning"
                        ? "bg-amber-500"
                        : "bg-blue-600"
                    }`}
                  />
                  <div>
                    <p className="text-[12px] font-semibold text-slate-800">
                      {alerta.titulo}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {alerta.descricao}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {/* ========== PLANO DE AÇÃO (tabela, não 3 cards) ========== */}
        <Panel titulo="Plano de Ação (Psicossocial)" className="lg:col-span-5">
          <table className="w-full text-[11px]">
            <tbody>
              <tr className="border-b border-slate-50">
                <td className="py-1.5 text-slate-600">Ações Pendentes</td>
                <td className="py-1.5 text-right font-bold text-amber-600">
                  {acoesPendentes}
                </td>
              </tr>
              <tr className="border-b border-slate-50">
                <td className="py-1.5 text-slate-600">Ações Atrasadas</td>
                <td className="py-1.5 text-right font-bold text-red-600">
                  {acoesAtrasadas}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 text-slate-600">Ações Concluídas</td>
                <td className="py-1.5 text-right font-bold text-green-700">
                  {acoesConcluidas}
                </td>
              </tr>
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
};

// ============================================
// COMPONENTES AUXILIARES (Fase 2 — estilo painel/tabela denso)
// ============================================

const Panel: React.FC<{
  titulo: string;
  className?: string;
  children: React.ReactNode;
}> = ({ titulo, className, children }) => (
  <div className={`bg-white border border-slate-200 p-4 ${className || ""}`}>
    <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-3 pb-2 border-b border-slate-100">
      {titulo}
    </h2>
    {children}
  </div>
);

interface IndicatorCellProps {
  label: string;
  valor: number;
  icon: React.ReactNode;
  meta?: number;
  percentual?: number;
  destaque?: boolean;
  className?: string;
}

const IndicatorCell: React.FC<IndicatorCellProps> = ({
  label,
  valor,
  icon,
  meta,
  percentual,
  destaque,
  className,
}) => (
  <div className={`p-3 flex flex-col gap-1 ${className || "flex"}`}>
    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
      {icon}
      {label}
    </div>
    <div className="flex items-baseline gap-1">
      <span
        className={`text-xl font-bold leading-none ${
          destaque ? "text-red-600" : "text-slate-900"
        }`}
      >
        {valor}
      </span>
      {typeof meta === "number" && (
        <span className="text-[11px] text-slate-400">/ {meta}</span>
      )}
    </div>
    {typeof percentual === "number" && (
      <div className="h-1 bg-slate-100 overflow-hidden mt-0.5">
        <div className="h-1 bg-blue-800" style={{ width: `${percentual}%` }} />
      </div>
    )}
  </div>
);

export default DashboardExecutivo;
