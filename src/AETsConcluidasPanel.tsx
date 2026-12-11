import React, { useState } from "react";
import {
  CheckCircle2,
  FolderOpen,
  Printer,
  Trash2,
  X,
  ClipboardCheck,
} from "lucide-react";
import { AETConcluida } from "./AETtypes";
import {
  ORGANIZACAO_TRABALHO_LABELS,
  AETOrganizacaoTrabalho,
} from "./AETtypes";

// ==========================================================================
// PAINEL DE AETs CONCLUÍDAS — histórico das AETs já fechadas neste projeto.
// Mesmo padrão do AEPsConcluidasPanel: reabrir (editável), imprimir/baixar
// (PDF isolado dessa AET específica) ou excluir.
// ==========================================================================

interface AETsConcluidasPanelProps {
  aetsConcluidas: AETConcluida[];
  onReabrir: (aet: AETConcluida) => void;
  onExcluir: (id: string) => void;
}

export const AETsConcluidasPanel: React.FC<AETsConcluidasPanelProps> = ({
  aetsConcluidas,
  onReabrir,
  onExcluir,
}) => {
  const [aetParaImprimir, setAetParaImprimir] = useState<AETConcluida | null>(
    null
  );

  const handleExcluir = (aet: AETConcluida) => {
    const confirmado = window.confirm(
      `Excluir definitivamente a AET "${
        aet.documento.funcaoAvaliada || "sem título"
      }"? Esta ação não pode ser desfeita.`
    );
    if (confirmado) onExcluir(aet.id);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h3 className="font-black text-xs uppercase tracking-wider text-slate-800 flex items-center">
          <ClipboardCheck className="w-5 h-5 text-blue-800 mr-2" />
          AETs Concluídas deste Projeto
        </h3>
        <span className="text-[10px] text-slate-400 font-bold">
          {aetsConcluidas.length} concluída
          {aetsConcluidas.length !== 1 ? "s" : ""}
        </span>
      </div>

      {aetsConcluidas.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-8 border border-dashed border-slate-200 rounded-lg bg-slate-50/30">
          Nenhuma AET concluída ainda. Ao clicar em "Concluir AET e Iniciar
          Nova" acima, ela aparece aqui.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {aetsConcluidas.map((aet) => (
            <div
              key={aet.id}
              className="border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="bg-slate-50 px-3 py-2.5 border-b border-slate-200">
                <h4 className="font-bold text-xs text-slate-900 truncate">
                  {aet.documento.funcaoAvaliada || "AET sem título"}
                </h4>
                <p className="text-[10px] text-slate-500 truncate">
                  {aet.documento.areaLinha || "Área não informada"}
                </p>
              </div>

              <div className="p-3 text-[11px] text-slate-600 space-y-1.5 flex-1">
                <p>
                  <span className="font-semibold text-slate-500">
                    Atividades avaliadas:
                  </span>{" "}
                  {aet.documento.atividades.length}
                </p>
                <p>
                  <span className="font-semibold text-slate-500">
                    Concluída em:
                  </span>{" "}
                  {new Date(aet.concluidoEm).toLocaleDateString("pt-BR")}
                </p>
              </div>

              <div className="border-t border-slate-100 flex divide-x divide-slate-100 text-[11px]">
                <button
                  onClick={() => onReabrir(aet)}
                  className="flex-1 py-2 text-slate-500 hover:bg-slate-50 flex items-center justify-center gap-1 font-semibold"
                >
                  <FolderOpen className="w-3.5 h-3.5" /> Reabrir
                </button>
                <button
                  onClick={() => setAetParaImprimir(aet)}
                  className="flex-1 py-2 text-blue-800 hover:bg-blue-50 flex items-center justify-center gap-1 font-bold"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir
                </button>
                <button
                  onClick={() => handleExcluir(aet)}
                  className="flex-1 py-2 text-red-500 hover:bg-red-50 flex items-center justify-center gap-1 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE IMPRESSÃO — imprime só esta AET concluída */}
      {aetParaImprimir && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center print:hidden">
              <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> AET Concluída —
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
                  onClick={() => setAetParaImprimir(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div id="print-area" className="p-8 space-y-5">
              {(() => {
                const d = aetParaImprimir.documento;
                return (
                  <>
                    <div className="border-b-4 border-slate-900 pb-2 mb-4">
                      <h1 className="text-xl font-bold uppercase tracking-tight">
                        Análise Ergonômica do Trabalho (AET)
                      </h1>
                      <p className="text-xs text-slate-500">
                        {d.unidadeOperacional} — Emissão: {d.emissao}
                      </p>
                    </div>

                    <table className="w-full text-[10px] border-collapse border border-slate-300 mb-4">
                      <tbody>
                        <tr className="bg-slate-50 font-bold">
                          <td className="border border-slate-300 p-2 w-1/4">
                            Empresa:
                          </td>
                          <td className="border border-slate-300 p-2 font-normal w-1/4">
                            {d.empresa}
                          </td>
                          <td className="border border-slate-300 p-2 w-1/4">
                            CNPJ:
                          </td>
                          <td className="border border-slate-300 p-2 font-normal w-1/4">
                            {d.cnpj}
                          </td>
                        </tr>
                        <tr className="bg-slate-50 font-bold">
                          <td className="border border-slate-300 p-2">
                            Função Avaliada:
                          </td>
                          <td className="border border-slate-300 p-2 font-normal">
                            {d.funcaoAvaliada}
                          </td>
                          <td className="border border-slate-300 p-2">
                            Área/Linha:
                          </td>
                          <td className="border border-slate-300 p-2 font-normal">
                            {d.areaLinha}
                          </td>
                        </tr>
                        <tr className="bg-slate-50 font-bold">
                          <td className="border border-slate-300 p-2">
                            Nº Empregados:
                          </td>
                          <td className="border border-slate-300 p-2 font-normal">
                            {d.numeroEmpregadosFuncao}
                          </td>
                          <td className="border border-slate-300 p-2">
                            Período de Coleta:
                          </td>
                          <td className="border border-slate-300 p-2 font-normal">
                            {d.periodoColetaInicio} a {d.periodoColetaFim}
                          </td>
                        </tr>
                        <tr className="bg-slate-50 font-bold">
                          <td className="border border-slate-300 p-2">
                            Responsável Técnica:
                          </td>
                          <td
                            className="border border-slate-300 p-2 font-normal"
                            colSpan={3}
                          >
                            {d.responsavelTecnica}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      1. Análise da Demanda
                    </h3>
                    <p className="text-[11px] text-slate-700 leading-relaxed">
                      {d.analiseDemanda}
                    </p>

                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1 mt-4">
                      2. Análise Global da Empresa
                    </h3>
                    <p className="text-[11px] text-slate-700 leading-relaxed">
                      {d.analiseGlobalEmpresa}
                    </p>

                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1 mt-4">
                      3. Análise da População Geral da Planta
                    </h3>
                    <p className="text-[11px] text-slate-700 leading-relaxed">
                      {d.analisePopulacaoGeral}
                    </p>

                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1 mt-4">
                      4. Dados Gerais da Condição de Trabalho
                    </h3>
                    {d.equipamentos.length > 0 && (
                      <table className="w-full text-[9px] border-collapse border border-slate-300 my-2">
                        <thead>
                          <tr className="bg-slate-100 font-bold">
                            <th className="border border-slate-300 p-1.5 text-left">
                              Equipamento
                            </th>
                            <th className="border border-slate-300 p-1.5 text-left">
                              Finalidade
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.equipamentos.map((eq) => (
                            <tr key={eq.id}>
                              <td className="border border-slate-300 p-1.5 font-semibold">
                                {eq.nome}
                              </td>
                              <td className="border border-slate-300 p-1.5">
                                {eq.finalidade}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    <div className="space-y-2 mt-2">
                      {(
                        Object.keys(
                          ORGANIZACAO_TRABALHO_LABELS
                        ) as (keyof AETOrganizacaoTrabalho)[]
                      ).map(
                        (key) =>
                          d.organizacaoTrabalho[key] && (
                            <div key={key} className="text-[11px]">
                              <strong className="text-slate-800">
                                {ORGANIZACAO_TRABALHO_LABELS[key].titulo}:
                              </strong>{" "}
                              <span className="text-slate-700">
                                {d.organizacaoTrabalho[key]}
                              </span>
                            </div>
                          )
                      )}
                    </div>
                    {d.analiseAmbiental && (
                      <p className="text-[11px] text-slate-700 leading-relaxed mt-2">
                        <strong className="text-slate-800">
                          4.3 Análise Ambiental:
                        </strong>{" "}
                        {d.analiseAmbiental}
                      </p>
                    )}

                    {d.atividades.map((atv, idx) => (
                      <div key={atv.id} className="mt-6 break-inside-avoid">
                        <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                          {5 + idx}. {atv.nome || `Atividade ${idx + 1}`}
                        </h3>
                        <p className="text-[11px] text-slate-700 leading-relaxed mt-1">
                          <strong>Análise da Tarefa (Prescrito):</strong>{" "}
                          {atv.analiseTarefaPrescrito}
                        </p>
                        <p className="text-[11px] text-slate-700 leading-relaxed mt-1">
                          <strong>Análise da Atividade (Real):</strong>{" "}
                          {atv.analiseAtividadeReal}
                        </p>

                        {atv.evidencias.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                            {atv.evidencias.map((ev) => (
                              <div
                                key={ev.id}
                                className="border border-slate-300 rounded p-2 text-[10px]"
                              >
                                {ev.foto && (
                                  <img
                                    src={ev.foto}
                                    alt=""
                                    className="w-full h-24 object-cover rounded mb-1"
                                  />
                                )}
                                <p className="font-bold text-slate-800">
                                  {ev.descricao}
                                </p>
                                <p className="text-slate-600 mt-1">
                                  {ev.analiseBiomecanica}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="text-[11px] text-slate-700 space-y-1 mt-2">
                          <p>
                            <strong>Exigência Biomecânica:</strong>{" "}
                            {atv.preDiagnostico.exigenciaBiomecanica}
                          </p>
                          <p>
                            <strong>Exigência Organizacional:</strong>{" "}
                            {atv.preDiagnostico.exigenciaOrganizacional}
                          </p>
                          <p>
                            <strong>Exigência Ambiental:</strong>{" "}
                            {atv.preDiagnostico.exigenciaAmbiental}
                          </p>
                          <p>
                            <strong>Exigência Psicossocial/Cognitiva:</strong>{" "}
                            {atv.preDiagnostico.exigenciaPsicossocialCognitiva}
                          </p>
                        </div>

                        {atv.metodologiasAplicadas.length > 0 && (
                          <table className="w-full text-[9px] border-collapse border border-slate-300 mt-2">
                            <thead>
                              <tr className="bg-slate-100 font-bold">
                                <th className="border border-slate-300 p-1.5 text-left">
                                  Metodologia
                                </th>
                                <th className="border border-slate-300 p-1.5 text-left">
                                  Condição Avaliada
                                </th>
                                <th className="border border-slate-300 p-1.5 text-left">
                                  Resultado
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {atv.metodologiasAplicadas.map((m) => (
                                <tr key={m.id}>
                                  <td className="border border-slate-300 p-1.5 font-semibold">
                                    {m.metodologia}
                                  </td>
                                  <td className="border border-slate-300 p-1.5">
                                    {m.condicaoAvaliada}
                                  </td>
                                  <td className="border border-slate-300 p-1.5 font-bold">
                                    {m.resultado}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    ))}

                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1 mt-6">
                      Conclusão/Diagnóstico
                    </h3>
                    <p className="text-[11px] text-slate-700 leading-relaxed">
                      {d.conclusaoDiagnostico}
                    </p>

                    {d.recomendacoes.length > 0 && (
                      <>
                        <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1 mt-4">
                          Recomendações de Melhorias
                        </h3>
                        <table className="w-full text-[9px] border-collapse border border-slate-300 mt-2">
                          <thead>
                            <tr className="bg-slate-100 font-bold">
                              <th className="border border-slate-300 p-1.5 text-left">
                                Atividade
                              </th>
                              <th className="border border-slate-300 p-1.5 text-left">
                                Risco Ergonômico
                              </th>
                              <th className="border border-slate-300 p-1.5 text-left">
                                Recomendações
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {d.recomendacoes.map((r) => (
                              <tr key={r.id}>
                                <td className="border border-slate-300 p-1.5 font-semibold">
                                  {r.atividade}
                                </td>
                                <td className="border border-slate-300 p-1.5">
                                  {r.riscoErgonomico}
                                </td>
                                <td className="border border-slate-300 p-1.5">
                                  {r.recomendacoes}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AETsConcluidasPanel;
