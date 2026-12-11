import React from "react";
import { Method, CATEGORIES } from "./methodData";
import { Trash2, Paperclip } from "lucide-react";

interface MethodCardProps {
  method: Method;
  values: {
    result: string;
    classification: string;
    interpretation: string;
    contribution: string;
    evidences: string[];
  };
  onChange: (field: string, value: any) => void;
  onRemove: () => void;
}

export const MethodCard: React.FC<MethodCardProps> = ({
  method,
  values,
  onChange,
  onRemove,
}) => {
  const cat = CATEGORIES[method.categoria];

  const handleFakeFileAttach = () => {
    const fileName = prompt(
      "Digite o nome do arquivo de evidência (Ex: foto_posto.png, relatorio.pdf):"
    );
    if (fileName) {
      onChange("evidences", [...values.evidences, fileName]);
    }
  };

  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm p-4 mb-4 border-l-4 border-l-indigo-500 transition-all">
      {/* Topo do Card */}
      <div className="flex items-start justify-between border-b border-slate-100 pb-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">
              {method.sigla}
            </span>
            <h4 className="text-xs font-bold text-slate-700">{method.nome}</h4>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase block mt-1">
            {cat.icon} Categoria: {cat.label}
          </span>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
          title="Remover método"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Resultados e Classificações */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 text-xs">
        <div>
          <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
            Resultado
          </label>
          <input
            type="text"
            value={values.result}
            onChange={(e) => onChange("result", e.target.value)}
            placeholder="Ex: Score 6 ou 15 kgf"
            className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded p-1.5 font-semibold text-slate-800"
          />
        </div>
        <div>
          <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
            Classificação
          </label>
          <input
            type="text"
            value={values.classification}
            onChange={(e) => onChange("classification", e.target.value)}
            placeholder="Ex: Risco Moderado"
            className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded p-1.5 font-semibold text-indigo-600"
          />
        </div>
      </div>

      {/* Textareas de Interpretação e Contribuição */}
      <div className="space-y-3 text-xs mb-3">
        <div>
          <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
            Interpretação
          </label>
          <textarea
            rows={2}
            value={values.interpretation}
            onChange={(e) => onChange("interpretation", e.target.value)}
            placeholder="Interpretação técnica do resultado obtido..."
            className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded p-1.5 text-slate-800"
          />
        </div>
        <div>
          <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
            Como este método contribuiu para a análise?
          </label>
          <textarea
            rows={2}
            value={values.contribution}
            onChange={(e) => onChange("contribution", e.target.value)}
            placeholder="Justificativa do uso profissional..."
            className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded p-1.5 text-slate-800"
          />
        </div>
      </div>

      {/* Botão de Anexar Evidência */}
      <div className="bg-slate-50/50 rounded p-2 border border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <span className="text-[9px] font-bold text-slate-400 uppercase">
            Anexar Evidência:
          </span>
          {values.evidences.length === 0 ? (
            <span className="text-[10px] text-slate-400 italic">
              Nenhum arquivo anexado
            </span>
          ) : (
            <div className="flex flex-wrap gap-1">
              {values.evidences.map((file, i) => (
                <span
                  key={i}
                  className="bg-white px-1.5 py-0.5 rounded text-[10px] border border-slate-200 text-slate-600 flex items-center gap-1"
                >
                  <Paperclip className="w-2.5 h-2.5 text-slate-400" /> {file}
                </span>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={handleFakeFileAttach}
          className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 px-2 py-1 rounded text-[10px] font-semibold flex items-center gap-1 transition-all"
        >
          <Paperclip className="w-3 h-3" /> 📎 Botão
        </button>
      </div>
    </div>
  );
};
