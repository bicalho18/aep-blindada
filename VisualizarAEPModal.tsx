import React from "react";
import { X, Printer, Camera } from "lucide-react";
import { AEPConcluida } from "./AEPConcluidatypes";
import { MACRO_AREAS } from "./Macroareas";
import {
  NivelRisco,
  getRiskColor,
  migrarNivelAntigo,
  sintetizarAEP,
} from "./matrizRiscoAEP";

// ==========================================================================
// VISUALIZAÇÃO SOMENTE-LEITURA DE UMA AEP CONCLUÍDA
// Usado quando alguém (ex: gerente lendo o Laudo da Empresa, ou o Plano de
// Ação) clica em "Ver AEP de origem" — abre só a leitura/impressão daquela
// AEP específica, sem poder editar. Não duplica a lógica da aba "Painel
// AEP" (que é editável) nem da "Visualizar Laudo" antiga (que só mostrava
// a AEP em andamento) — este componente é focado, recebe o `id` e mostra
// só aquele documento fechado.
// ==========================================================================

interface VisualizarAEPModalProps {
  aep: AEPConcluida;
  empresaNome: string;
  onClose: () => void;
}

// Campos do modelo Exigência × Eficácia. Perigos salvos antes da mudança não
// os têm, então são lidos como opcionais — a AEP antiga continua abrindo.
interface CamposNovosPerigo {
  perigoCodigo?: string;
  exigencia?: number;
  eficacia?: number;
  justificativaElevacaoSeveridade?: string;
  descumprimentoRequisitoNR?: boolean;
  requisitoNRDescumprido?: string;
}
const extras = (e: object): CamposNovosPerigo => e as CamposNovosPerigo;

const NIVEIS_DO_MAIS_GRAVE: NivelRisco[] = [
  "Crítico",
  "Muito Alto",
  "Alto",
  "Médio",
  "Baixo",
];

export const VisualizarAEPModal: React.FC<VisualizarAEPModalProps> = ({
  aep,
  empresaNome,
  onClose,
}) => {
  const sintese = sintetizarAEP(
    aep.entries.map((e) => ({
      macroAreaId: e.macroAreaId,
      riskLevel: e.riskLevel as string,
    }))
  );

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl max-w-4xl w-full border shadow-2xl max-h-[92vh] overflow-y-auto print:max-h-none print:overflow-visible print:shadow-none print:border-0 print:rounded-none">
        {/* CABEÇALHO DO MODAL (some na impressão) */}
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#081D34] text-white flex justify-between items-center print:hidden">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider">
              Visualização da AEP — Somente Leitura
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {aep.metadata.cargoFuncao ||
                aep.metadata.identificacaoPosto ||
                "Cargo/função não informado"}{" "}
              — concluída em{" "}
              {new Date(aep.concluidoEm).toLocaleDateString("pt-BR")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Imprimir
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CONTEÚDO IMPRIMÍVEL */}
        <div id="print-area-aep-especifica" className="p-6 space-y-4">
          <div className="border-b-4 border-slate-900 pb-2 mb-2">
            <h1 className="text-lg font-bold uppercase tracking-tight">
              Avaliação Ergonômica Preliminar (AEP)
            </h1>
            <p className="text-xs text-slate-500">
              {empresaNome} — Documento concluído em{" "}
              {new Date(aep.concluidoEm).toLocaleDateString("pt-BR")}
            </p>
          </div>

          <table className="w-full text-[10px] border-collapse border border-slate-300">
            <tbody>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-300 p-2 w-1/4">Empresa:</td>
                <td className="border border-slate-300 p-2 font-normal w-1/4">
                  {aep.metadata.empresa}
                </td>
                <td className="border border-slate-300 p-2 w-1/4">Unidade:</td>
                <td className="border border-slate-300 p-2 font-normal w-1/4">
                  {aep.metadata.unidade}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-300 p-2">Cargo / Função:</td>
                <td className="border border-slate-300 p-2 font-normal">
                  {aep.metadata.cargoFuncao}
                </td>
                <td className="border border-slate-300 p-2">Sector:</td>
                <td className="border border-slate-300 p-2 font-normal">
                  {aep.metadata.setor}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-300 p-2">
                  Responsável Técnico:
                </td>
                <td className="border border-slate-300 p-2 font-normal">
                  {aep.metadata.elaborador}
                </td>
                <td className="border border-slate-300 p-2">Revisão:</td>
                <td className="border border-slate-300 p-2 font-normal">
                  {aep.metadata.revisao}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-300 p-2">
                  Tarefa Prescrita (Teórica):
                </td>
                <td
                  className="border border-slate-300 p-2 font-normal leading-relaxed text-slate-700"
                  colSpan={3}
                >
                  {aep.metadata.tarefaPrescrita}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-300 p-2">
                  Atividade Real (Observada):
                </td>
                <td
                  className="border border-slate-300 p-2 font-medium leading-relaxed text-slate-800"
                  colSpan={3}
                >
                  {aep.metadata.caracterizacaoAtividade}
                </td>
              </tr>
            </tbody>
          </table>

          {/* SÍNTESE DA AVALIAÇÃO — conclusão em uma linha, gerada a partir
              dos perigos lançados, antes do detalhamento. */}
          <div className="border-2 border-slate-800 rounded-lg overflow-hidden mt-4">
            <div className="bg-slate-800 text-white px-3 py-1.5">
              <h3 className="text-[10px] font-bold uppercase tracking-wider">
                Síntese da Avaliação
              </h3>
            </div>
            <div className="p-3 space-y-3">
              <div
                className={`text-center py-2.5 px-3 rounded font-black text-sm uppercase tracking-wide ${getRiskColor(
                  sintese.piorNivel || "Baixo"
                )}`}
              >
                {sintese.frase}
              </div>
              <p className="text-[10px] text-slate-700 leading-relaxed text-justify">
                {sintese.detalhe}
              </p>

              <table className="w-full text-[9px] border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100 font-bold">
                    <th className="border border-slate-300 p-1.5 text-left">
                      Área de condições de trabalho (NR-17, 17.1.1.1)
                    </th>
                    <th className="border border-slate-300 p-1.5 w-16">
                      Perigos
                    </th>
                    <th className="border border-slate-300 p-1.5 w-28">
                      Achado relevante
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(MACRO_AREAS).map((area) => {
                    const daArea = aep.entries.filter(
                      (e) => e.macroAreaId === area.id
                    );
                    const temAchado = sintese.areasComAchado.includes(area.id);
                    return (
                      <tr key={area.id}>
                        <td className="border border-slate-300 p-1.5">
                          {area.title}
                        </td>
                        <td className="border border-slate-300 p-1.5 text-center">
                          {daArea.length}
                        </td>
                        <td
                          className={`border border-slate-300 p-1.5 text-center font-bold uppercase ${
                            temAchado
                              ? "text-red-700"
                              : daArea.length
                              ? "text-emerald-700"
                              : "text-slate-400"
                          }`}
                        >
                          {temAchado
                            ? "Sim"
                            : daArea.length
                            ? "Não"
                            : "Não avaliado"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="flex flex-wrap gap-1.5">
                {NIVEIS_DO_MAIS_GRAVE.map((nivel) => (
                  <span
                    key={nivel}
                    className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full ${getRiskColor(
                      nivel
                    )} ${
                      sintese.contagemPorNivel[nivel] === 0 ? "opacity-30" : ""
                    }`}
                  >
                    {nivel}: {sintese.contagemPorNivel[nivel]}
                  </span>
                ))}
              </div>

              <p className="text-[8px] text-slate-500 leading-relaxed border-t pt-2">
                <strong>Critério.</strong> A probabilidade é derivada da
                exigência da atividade e da eficácia das medidas de prevenção
                implementadas (NR-1, subitem 1.5.4.4.5.3). O nível de risco
                resulta da matriz Severidade × Probabilidade de cinco níveis.
                “Achado relevante” indica perigo classificado como Alto ou
                superior. “Não avaliado” indica área sem perigo lançado — se
                corresponder a conclusão pela não aplicabilidade, deve estar
                registrado com justificativa técnica.
              </p>
            </div>
          </div>

          <h3 className="text-xs font-bold uppercase text-slate-800 mt-4">
            Inventário de Perigos Identificados
          </h3>
          <table className="w-full text-[9px] border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 font-bold text-center">
                <th className="border border-slate-300 p-2 text-left w-1/3">
                  Factor Adverso (Perigo)
                </th>
                <th className="border border-slate-300 p-2 text-left w-1/3">
                  Evidências de Campo
                </th>
                <th className="border border-slate-300 p-2 w-16">
                  Probabilidade
                </th>
                <th className="border border-slate-300 p-2 w-16">Severidade</th>
                <th className="border border-slate-300 p-2 w-16">Risco</th>
              </tr>
            </thead>
            <tbody>
              {aep.entries.map((e) => (
                <tr key={e.id} className="align-top">
                  <td className="border border-slate-300 p-2">
                    <span className="font-bold text-[8px] text-[#1E63FF] block uppercase">
                      {MACRO_AREAS[e.macroAreaId]?.title || e.macroAreaId}
                      {extras(e).perigoCodigo
                        ? ` · ${extras(e).perigoCodigo}`
                        : ""}
                    </span>
                    <p className="font-medium text-slate-900 leading-snug">
                      {e.hazard}
                    </p>
                    <p className="text-slate-500 text-[8px] mt-1">
                      Agravos: {e.possibleInjuries}
                    </p>
                  </td>
                  <td className="border border-slate-300 p-2 text-slate-600 space-y-1">
                    <p>
                      <strong>Cenário:</strong> {e.sourceCircumstance} (
                      {e.exposedGroup} - {e.exposedCount} trab.)
                    </p>
                    {e.recommendations && (
                      <p>
                        <strong>Recomendação:</strong> {e.recommendations}
                      </p>
                    )}
                    {extras(e).descumprimentoRequisitoNR && (
                      <p className="text-red-700">
                        <strong>Descumprimento de requisito de NR:</strong>{" "}
                        {extras(e).requisitoNRDescumprido || "não especificado"}{" "}
                        — probabilidade na gradação máxima (NR-1,
                        1.5.4.4.5.1).
                      </p>
                    )}
                    {extras(e).justificativaElevacaoSeveridade && (
                      <p>
                        <strong>Severidade elevada acima da âncora:</strong>{" "}
                        {extras(e).justificativaElevacaoSeveridade}
                      </p>
                    )}
                  </td>
                  <td className="border border-slate-300 p-2 text-center font-bold">
                    {e.probability}
                    {extras(e).exigencia && extras(e).eficacia ? (
                      <span className="block text-[7px] font-normal text-slate-500">
                        E{extras(e).exigencia}×Ef{extras(e).eficacia}
                      </span>
                    ) : null}
                  </td>
                  <td className="border border-slate-300 p-2 text-center font-bold">
                    {e.severity}
                  </td>
                  <td className="border border-slate-300 p-2 text-center">
                    <span
                      className={`px-1.5 py-0.5 rounded font-bold uppercase text-[8px] ${getRiskColor(
                        migrarNivelAntigo(e.riskLevel as string)
                      )}`}
                    >
                      {migrarNivelAntigo(e.riskLevel as string)}
                    </span>
                  </td>
                </tr>
              ))}
              {aep.entries.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="border border-slate-300 p-4 text-center text-slate-400 italic"
                  >
                    Nenhum perigo registrado nesta AEP.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {aep.images.length > 0 && (
            <div className="space-y-2 mt-4">
              <h3 className="text-xs font-bold uppercase text-slate-800 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" /> Registro Fotográfico
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {aep.images.map((img) => (
                  <div
                    key={img.id}
                    className="border rounded p-2 bg-slate-50 space-y-1.5"
                  >
                    <img
                      src={img.url}
                      alt={img.title}
                      className="w-full h-32 object-cover rounded"
                    />
                    <h4 className="font-bold text-[10px] text-slate-900">
                      {img.title}
                    </h4>
                    <p className="text-[9px] text-slate-500 italic leading-snug">
                      {img.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area-aep-especifica, #print-area-aep-especifica * { visibility: visible; }
          #print-area-aep-especifica { position: absolute; top: 0; left: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default VisualizarAEPModal;