import React, { useMemo } from "react";
import {
  Briefcase,
  FileCheck2,
  Clock,
  AlertOctagon,
  FileStack,
  FileBarChart,
} from "lucide-react";
import { Empresa } from "./Empresatypes";
import { Projeto } from "./Projetotypes";
import { Cargo } from "./Cargotypes";
import { AEPConcluida } from "./AEPConcluidatypes";

// ==========================================================================
// DASHBOARD DO PROJETO — painel principal do trabalho dentro de um projeto.
// FASE 3 DA REARQUITETURA VISUAL: cockpit denso (faixa de indicadores +
// painéis com tabela/lista/barra), sem cards grandes nem donuts SVG.
// Nenhum cálculo muda — só a apresentação. Mesmas props, mesma lógica.
// ==========================================================================

interface DashboardProjetoProps {
  empresa: Empresa;
  projeto: Projeto;
  cargos: Cargo[];
  aepsConcluidas: AEPConcluida[];
  aetsConcluidasCount: number;
  quantidadeAnalisesFerramentas: number;
  onIrParaCargos: () => void;
  onIrParaAEP: () => void;
  onIrParaAET: () => void;
  onIrParaLaudoEmpresa: () => void;
}

export const DashboardProjeto: React.FC<DashboardProjetoProps> = ({
  empresa,
  projeto,
  cargos,
  aepsConcluidas,
  aetsConcluidasCount,
  quantidadeAnalisesFerramentas,
  onIrParaCargos,
  onIrParaAEP,
  onIrParaAET,
  onIrParaLaudoEmpresa,
}) => {
  const totalCargos = cargos.length;
  const cargosPendentes = cargos.filter((c) => c.status !== "Avaliado").length;

  const aepConcluidas = aepsConcluidas.length;
  const aepPendentes = Math.max(0, projeto.qtdPrevistaAEP - aepConcluidas);
  const percentualAEP =
    projeto.qtdPrevistaAEP > 0
      ? Math.min(
          100,
          Math.round((aepConcluidas / projeto.qtdPrevistaAEP) * 100)
        )
      : 0;

  // AET agora é um módulo real (Etapa 9) — a contagem vem de fora.
  const aetConcluidas = aetsConcluidasCount;
  const aetPendentes = Math.max(0, projeto.qtdPrevistaAET - aetConcluidas);

  const cronograma = useMemo(() => {
    if (!projeto.data || !projeto.prazo) return null;
    const inicio = new Date(projeto.data).getTime();
    const fim = new Date(projeto.prazo).getTime();
    const hoje = Date.now();
    if (isNaN(inicio) || isNaN(fim) || fim <= inicio) return null;
    const percentualTempo = Math.min(
      100,
      Math.max(0, Math.round(((hoje - inicio) / (fim - inicio)) * 100))
    );
    const diasRestantes = Math.ceil((fim - hoje) / (1000 * 60 * 60 * 24));
    return { percentualTempo, diasRestantes };
  }, [projeto.data, projeto.prazo]);

  const ultimosDocumentos = useMemo(
    () =>
      [...aepsConcluidas]
        .sort(
          (a, b) =>
            new Date(b.concluidoEm).getTime() -
            new Date(a.concluidoEm).getTime()
        )
        .slice(0, 5),
    [aepsConcluidas]
  );

  const statusCor: Record<string, string> = {
    Concluído: "bg-green-600 text-white",
    "Em Andamento": "bg-[#1E63FF] text-white",
    Pausado: "bg-amber-500 text-slate-900",
  };

  return (
    <div className="bg-slate-50 -m-6 p-4 min-h-screen">
      {/* ========== TOOLBAR ========== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-[15px] font-bold text-slate-900">
            Dashboard do Projeto
          </h1>
          <p className="text-[11px] text-slate-500">
            {empresa.nomeFantasia || empresa.razaoSocial} / {projeto.nome}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] font-bold uppercase px-2 py-1 ${
              statusCor[projeto.status] || "bg-slate-500 text-white"
            }`}
          >
            {projeto.status}
          </span>
          <button
            onClick={onIrParaLaudoEmpresa}
            className="bg-[#081D34] hover:bg-[#0d2847] text-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors"
          >
            <FileBarChart className="w-3.5 h-3.5" /> Laudo da Empresa
          </button>
        </div>
      </div>

      {/* ========== FAIXA DE INDICADORES (substitui os 4 cards grandes) ========== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-200 border border-slate-200 bg-white mb-4">
        <IndicatorCell
          label="Total de Cargos"
          valor={totalCargos}
          icon={<Briefcase size={13} className="text-slate-500" />}
          onClick={onIrParaCargos}
        />
        <IndicatorCell
          label="AEP Concluídas"
          valor={aepConcluidas}
          meta={projeto.qtdPrevistaAEP}
          percentual={percentualAEP}
          icon={<FileCheck2 size={13} className="text-[#1E63FF]" />}
          onClick={onIrParaAEP}
        />
        <IndicatorCell
          label="AEP Pendentes"
          valor={aepPendentes}
          icon={<Clock size={13} className="text-amber-600" />}
        />
        <IndicatorCell
          label="AET Concluídas"
          valor={aetConcluidas}
          meta={projeto.qtdPrevistaAET}
          icon={<FileStack size={13} className="text-slate-500" />}
          onClick={onIrParaAET}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* ========== PROGRESSO (barra, sem donut) ========== */}
        <Panel titulo="Progresso do Projeto" className="lg:col-span-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl font-bold text-slate-900 leading-none">
              {percentualAEP}%
            </span>
            <div className="flex-1 h-1.5 bg-slate-100 overflow-hidden">
              <div
                className="h-1.5 bg-[#1E63FF]"
                style={{ width: `${percentualAEP}%` }}
              />
            </div>
          </div>
          <table className="w-full text-[11px]">
            <tbody>
              <tr className="border-b border-slate-50">
                <td className="py-1 text-slate-600">
                  AEPs previstas concluídas
                </td>
                <td className="py-1 text-right font-bold text-slate-800">
                  {aepConcluidas} / {projeto.qtdPrevistaAEP}
                </td>
              </tr>
              <tr>
                <td className="py-1 text-slate-600">
                  Avaliações de ferramentas registradas
                  <span className="block text-[10px] text-slate-400">
                    RULA, NIOSH, NASA-TLX, Moore &amp; Garg, Rodgers, NHO 11
                  </span>
                </td>
                <td className="py-1 text-right font-bold text-slate-800 align-top">
                  {quantidadeAnalisesFerramentas}
                </td>
              </tr>
            </tbody>
          </table>
        </Panel>

        {/* ========== CRONOGRAMA ========== */}
        <Panel titulo="Cronograma" className="lg:col-span-6">
          {cronograma ? (
            <>
              <div className="w-full bg-slate-100 h-1.5 mb-1.5 overflow-hidden">
                <div
                  className={`h-1.5 ${
                    cronograma.diasRestantes < 0 ? "bg-red-500" : "bg-[#1E63FF]"
                  }`}
                  style={{ width: `${cronograma.percentualTempo}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-2">
                <span>
                  {new Date(projeto.data).toLocaleDateString("pt-BR")}
                </span>
                <span>
                  {new Date(projeto.prazo).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <p className="text-[11px] text-slate-600">
                {cronograma.diasRestantes >= 0
                  ? `${cronograma.diasRestantes} dia(s) restante(s) até o prazo.`
                  : `Prazo vencido há ${Math.abs(
                      cronograma.diasRestantes
                    )} dia(s).`}
              </p>
            </>
          ) : (
            <p className="text-[11px] text-slate-400 italic">
              Cadastre a data de início e o prazo no cadastro do projeto para
              ver o cronograma aqui.
            </p>
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
        {/* ========== PENDÊNCIAS ========== */}
        <Panel titulo="Pendências" className="lg:col-span-5">
          {cargosPendentes === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhuma pendência de cargo no momento.
            </p>
          ) : (
            <div className="flex items-center gap-2 text-[11px]">
              <AlertOctagon className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <p className="text-slate-600">
                <span className="font-bold text-slate-900">
                  {cargosPendentes}
                </span>{" "}
                cargo(s) ainda não avaliado(s) —{" "}
                <button
                  onClick={onIrParaCargos}
                  className="text-[#1E63FF] font-bold hover:underline"
                >
                  ver na aba Cargos
                </button>
              </p>
            </div>
          )}
        </Panel>

        {/* ========== ÚLTIMOS DOCUMENTOS (timeline compacta) ========== */}
        <Panel titulo="Últimos Documentos Emitidos" className="lg:col-span-7">
          {ultimosDocumentos.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhuma AEP concluída ainda.
            </p>
          ) : (
            <ul className="divide-y divide-slate-50">
              {ultimosDocumentos.map((doc) => (
                <li
                  key={doc.id}
                  className="py-1.5 flex items-center gap-2 text-[11px]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-green-600 shrink-0" />
                  <span className="text-slate-700 font-medium truncate flex-1">
                    {doc.metadata.cargoFuncao ||
                      doc.metadata.identificacaoPosto ||
                      "AEP sem título"}
                  </span>
                  <span className="text-slate-400 shrink-0">
                    {new Date(doc.concluidoEm).toLocaleDateString("pt-BR")}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {aepsConcluidas.length > 0 && (
            <button
              onClick={onIrParaAEP}
              className="text-[10px] text-[#1E63FF] font-bold hover:underline mt-2 uppercase tracking-wide"
            >
              Ver todas na aba Painel AEP →
            </button>
          )}
        </Panel>
      </div>
    </div>
  );
};

// ============================================
// COMPONENTES AUXILIARES (Fase 2/3 — mesmo padrão do Dashboard Executivo)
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
  onClick?: () => void;
}

const IndicatorCell: React.FC<IndicatorCellProps> = ({
  label,
  valor,
  icon,
  meta,
  percentual,
  onClick,
}) => {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={`p-3 flex flex-col gap-1 text-left ${
        onClick ? "hover:bg-slate-50 transition-colors" : ""
      }`}
    >
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        {icon}
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-bold leading-none text-slate-900">
          {valor}
        </span>
        {typeof meta === "number" && (
          <span className="text-[11px] text-slate-400">/ {meta}</span>
        )}
      </div>
      {typeof percentual === "number" && (
        <div className="h-1 bg-slate-100 overflow-hidden mt-0.5">
          <div
            className="h-1 bg-[#1E63FF]"
            style={{ width: `${percentual}%` }}
          />
        </div>
      )}
    </Tag>
  );
};

export default DashboardProjeto;
