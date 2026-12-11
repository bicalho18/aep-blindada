import React, { useState } from "react";
import {
  CheckCircle2,
  FolderOpen,
  Printer,
  Trash2,
  X,
  ClipboardCheck,
} from "lucide-react";
import { AEPConcluida } from "./AEPConcluidatypes";
import { MACRO_AREAS } from "./Macroareas";

// ==========================================================================
// PAINEL DE AEPs CONCLUÍDAS — histórico das AEPs já fechadas neste projeto.
// Cada card permite: reabrir para editar, imprimir/baixar (PDF isolado
// daquela AEP específica) ou excluir. Não altera o motor de cálculo, a
// matriz de risco ou o fluxo de "Visualizar Laudo" já existentes — é uma
// camada nova, só de organização/histórico.
// ==========================================================================

const getRiskBadgeColor = (level: string) => {
  switch (level) {
    case "Crítico":
      return "bg-red-600 text-white";
    case "Alto":
      return "bg-orange-500 text-white";
    case "Moderado":
      return "bg-amber-500 text-slate-900";
    default:
      return "bg-green-600 text-white";
  }
};

interface AEPsConcluidasPanelProps {
  aepsConcluidas: AEPConcluida[];
  onReabrir: (aep: AEPConcluida) => void;
  onExcluir: (id: string) => void;
}

export const AEPsConcluidasPanel: React.FC<AEPsConcluidasPanelProps> = ({
  aepsConcluidas,
  onReabrir,
  onExcluir,
}) => {
  const [aepParaImprimir, setAepParaImprimir] = useState<AEPConcluida | null>(
    null
  );

  const handleExcluir = (aep: AEPConcluida) => {
    const confirmado = window.confirm(
      `Excluir definitivamente a AEP "${
        aep.metadata.cargoFuncao ||
        aep.metadata.identificacaoPosto ||
        "sem título"
      }"? Esta ação não pode ser desfeita.`
    );
    if (confirmado) onExcluir(aep.id);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h3 className="font-black text-xs uppercase tracking-wider text-slate-800 flex items-center">
          <ClipboardCheck className="w-5 h-5 text-blue-800 mr-2" />
          AEPs Concluídas deste Projeto
        </h3>
        <span className="text-[10px] text-slate-400 font-bold">
          {aepsConcluidas.length} concluída
          {aepsConcluidas.length !== 1 ? "s" : ""}
        </span>
      </div>

      {aepsConcluidas.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-8 border border-dashed border-slate-200 rounded-lg bg-slate-50/30">
          Nenhuma AEP concluída ainda. Ao clicar em "Concluir AEP e Iniciar
          Nova" acima, ela aparece aqui.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {aepsConcluidas.map((aep) => (
            <div
              key={aep.id}
              className="border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="bg-slate-50 px-3 py-2.5 border-b border-slate-200">
                <h4 className="font-bold text-xs text-slate-900 truncate">
                  {aep.metadata.cargoFuncao ||
                    aep.metadata.identificacaoPosto ||
                    "AEP sem título"}
                </h4>
                <p className="text-[10px] text-slate-500 truncate">
                  {aep.metadata.setor || "Setor não informado"}
                </p>
              </div>

              <div className="p-3 text-[11px] text-slate-600 space-y-1.5 flex-1">
                <p>
                  <span className="font-semibold text-slate-500">
                    Perigos identificados:
                  </span>{" "}
                  {aep.entries.length}
                </p>
                <p>
                  <span className="font-semibold text-slate-500">
                    Concluída em:
                  </span>{" "}
                  {new Date(aep.concluidoEm).toLocaleDateString("pt-BR")}
                </p>
                {aep.entries.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {aep.entries.map((e) => (
                      <span
                        key={e.id}
                        className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${getRiskBadgeColor(
                          e.riskLevel
                        )}`}
                        title={e.hazard}
                      >
                        {e.riskLevel}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 flex divide-x divide-slate-100 text-[11px]">
                <button
                  onClick={() => onReabrir(aep)}
                  className="flex-1 py-2 text-slate-500 hover:bg-slate-50 flex items-center justify-center gap-1 font-semibold"
                  title="Reabrir para editar"
                >
                  <FolderOpen className="w-3.5 h-3.5" /> Reabrir
                </button>
                <button
                  onClick={() => setAepParaImprimir(aep)}
                  className="flex-1 py-2 text-blue-800 hover:bg-blue-50 flex items-center justify-center gap-1 font-bold"
                  title="Imprimir / Baixar PDF desta AEP"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir
                </button>
                <button
                  onClick={() => handleExcluir(aep)}
                  className="flex-1 py-2 text-red-500 hover:bg-red-50 flex items-center justify-center gap-1 font-semibold"
                  title="Excluir"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE IMPRESSÃO — imprime SÓ esta AEP concluída (não afeta a aba "Visualizar Laudo") */}
      {aepParaImprimir && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center print:hidden">
              <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> AEP Concluída —
                Pré-visualização
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-blue-800 hover:bg-blue-900 text-white rounded text-xs font-bold uppercase flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir / Baixar PDF
                </button>
                <button
                  onClick={() => setAepParaImprimir(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div id="print-area" className="p-8 space-y-4">
              <div className="border-b-4 border-slate-900 pb-2 mb-4">
                <h1 className="text-xl font-bold uppercase tracking-tight">
                  Avaliação Ergonômica Preliminar (AEP)
                </h1>
                <p className="text-xs text-slate-500">
                  Documento concluído em{" "}
                  {new Date(aepParaImprimir.concluidoEm).toLocaleString(
                    "pt-BR"
                  )}
                </p>
              </div>

              <table className="w-full text-[10px] border-collapse border border-slate-300 mb-4">
                <tbody>
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-slate-300 p-2 w-1/4">
                      Empresa:
                    </td>
                    <td className="border border-slate-300 p-2 font-normal w-1/4">
                      {aepParaImprimir.metadata.empresa}
                    </td>
                    <td className="border border-slate-300 p-2 w-1/4">
                      Unidade:
                    </td>
                    <td className="border border-slate-300 p-2 font-normal w-1/4">
                      {aepParaImprimir.metadata.unidade}
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-slate-300 p-2">
                      Cargo / Função:
                    </td>
                    <td className="border border-slate-300 p-2 font-normal">
                      {aepParaImprimir.metadata.cargoFuncao}
                    </td>
                    <td className="border border-slate-300 p-2">Setor:</td>
                    <td className="border border-slate-300 p-2 font-normal">
                      {aepParaImprimir.metadata.setor}
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-slate-300 p-2">
                      Unidade de Avaliação:
                    </td>
                    <td
                      className="border border-slate-300 p-2 font-semibold text-blue-800"
                      colSpan={3}
                    >
                      {aepParaImprimir.metadata.identificacaoPosto}
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-slate-300 p-2">
                      Responsável Técnico:
                    </td>
                    <td className="border border-slate-300 p-2 font-normal">
                      {aepParaImprimir.metadata.elaborador}
                    </td>
                    <td className="border border-slate-300 p-2">Revisão:</td>
                    <td className="border border-slate-300 p-2 font-normal">
                      {aepParaImprimir.metadata.revisao}
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-slate-300 p-2">
                      Actividade Real (Observada):
                    </td>
                    <td
                      className="border border-slate-300 p-2 font-medium leading-relaxed text-slate-800"
                      colSpan={3}
                    >
                      {aepParaImprimir.metadata.caracterizacaoAtividade}
                    </td>
                  </tr>
                </tbody>
              </table>

              <h3 className="text-xs font-bold uppercase text-slate-800 mb-2">
                Inventário de Perigos Identificados
              </h3>
              <table className="w-full text-[9px] border-collapse border border-slate-300 mb-4">
                <thead>
                  <tr className="bg-slate-100 font-bold text-center">
                    <th className="border border-slate-300 p-2 text-left w-1/2">
                      Factor Adverso (Perigo / NR-17)
                    </th>
                    <th className="border border-slate-300 p-2 text-left w-1/3">
                      Recomendação
                    </th>
                    <th className="border border-slate-300 p-2 w-16">Risco</th>
                  </tr>
                </thead>
                <tbody>
                  {aepParaImprimir.entries.map((e) => (
                    <tr key={e.id} className="align-top">
                      <td className="border border-slate-300 p-2">
                        <span className="font-bold text-[8px] text-blue-800 block uppercase">
                          {MACRO_AREAS[e.macroAreaId]?.title}
                        </span>
                        <p className="font-medium text-slate-900 leading-snug">
                          {e.hazard}
                        </p>
                      </td>
                      <td className="border border-slate-300 p-2 text-slate-600">
                        {e.recommendations || "—"}
                      </td>
                      <td className="border border-slate-300 p-2 text-center font-bold uppercase">
                        {e.riskLevel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {aepParaImprimir.images.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                    Anexos Fotográficos
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {aepParaImprimir.images.map((img) => (
                      <div
                        key={img.id}
                        className="border p-2 rounded bg-slate-50"
                      >
                        <img
                          src={img.url}
                          alt={img.title}
                          className="w-full h-28 object-cover rounded mb-1"
                        />
                        <p className="text-[9px] font-bold text-slate-900">
                          {img.title}
                        </p>
                        <p className="text-[9px] text-slate-500 italic">
                          {img.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AEPsConcluidasPanel;
