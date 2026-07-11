import React from "react";
import { Paperclip, Plus } from "lucide-react";

interface TechnicalSummaryProps {
  summary: string;
  onSummaryChange: (v: string) => void;
  influence: {
    checkedOptions: string[];
    otherText: string;
  };
  onInfluenceChange: (field: string, value: any) => void;
  generalEvidences: string[];
  onAddEvidence: (fileName: string) => void;
}

const INFLUENCE_OPTIONS = [
  "Refinaram a gradação do risco",
  "Confirmaram hipóteses levantadas durante a análise",
  "Auxiliaram na identificação dos fatores de risco",
  "Fundamentaram recomendações ergonômicas",
  "Compararam condições antes e depois das intervenções",
  "Complementaram o julgamento técnico",
  "Serviram apenas como registro documental",
];

export const TechnicalSummary: React.FC<TechnicalSummaryProps> = ({
  summary,
  onSummaryChange,
  influence,
  onInfluenceChange,
  generalEvidences,
  onAddEvidence,
}) => {
  const handleToggleOption = (opt: string) => {
    const current = influence.checkedOptions;
    const next = current.includes(opt)
      ? current.filter((o) => o !== opt)
      : [...current, opt];
    onInfluenceChange("checkedOptions", next);
  };

  return (
    <div className="space-y-4">
      {/* #4. SÍNTESE TÉCNICA */}
      <div className="bg-white rounded border border-slate-200 shadow-sm p-4 text-xs">
        <h3 className="text-sm font-bold text-slate-800 mb-2">
          Síntese Técnica da Utilização das Metodologias
        </h3>
        <textarea
          rows={4}
          value={summary}
          onChange={(e) => onSummaryChange(e.target.value)}
          placeholder="Descreva como os métodos selecionados contribuíram para fundamentar tecnicamente a classificação do risco e as conclusões da AEP."
          className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded p-2 text-slate-800 placeholder-slate-400"
        />
      </div>

      {/* #5. FUNDAMENTAÇÃO DO JULGAMENTO */}
      <div className="bg-white rounded border border-slate-200 shadow-sm p-4 text-xs">
        <h3 className="text-sm font-bold text-slate-800 mb-3">
          Influência das Metodologias na Avaliação
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
          {INFLUENCE_OPTIONS.map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-2 p-1.5 rounded hover:bg-slate-50 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={influence.checkedOptions.includes(opt)}
                onChange={() => handleToggleOption(opt)}
                className="h-3.5 w-3.5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
              />
              <span className="text-slate-700 font-medium">{opt}</span>
            </label>
          ))}

          <label className="flex items-center gap-2 p-1.5 rounded hover:bg-slate-50 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={influence.checkedOptions.includes("Outros")}
              onChange={() => handleToggleOption("Outros")}
              className="h-3.5 w-3.5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
            />
            <span className="text-slate-700 font-medium">Outros</span>
          </label>
        </div>

        {influence.checkedOptions.includes("Outros") && (
          <div className="mt-2">
            <input
              type="text"
              value={influence.otherText}
              onChange={(e) => onInfluenceChange("otherText", e.target.value)}
              placeholder="Digite outros fatores..."
              className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded p-2 text-slate-800 font-medium"
            />
          </div>
        )}
      </div>

      {/* #6. EVIDÊNCIAS */}
      <div className="bg-white rounded border border-slate-200 shadow-sm p-4 text-xs">
        <h3 className="text-sm font-bold text-slate-800 mb-3">
          Documentos e Evidências
        </h3>

        <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/40 text-center flex flex-col items-center justify-center gap-2">
          {generalEvidences.length === 0 ? (
            <p className="text-slate-400 text-[11px] italic mb-1">
              Nenhum arquivo anexado.
            </p>
          ) : (
            <div className="w-full max-w-md space-y-1 mb-2 text-left">
              {generalEvidences.map((file, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded p-1.5 px-3 flex items-center justify-between shadow-sm"
                >
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Paperclip className="w-3 h-3 text-indigo-500" /> {file}
                  </span>
                  <span className="text-[9px] text-slate-400 uppercase bg-slate-100 px-1 rounded font-bold">
                    Local
                  </span>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const name = prompt(
                "Nome do arquivo/relatório para anexo global (Ex: relatorio_niosh.pdf):"
              );
              if (name) onAddEvidence(name);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Arquivo
          </button>
        </div>
      </div>
    </div>
  );
};
