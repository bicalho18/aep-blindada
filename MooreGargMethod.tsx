import React from "react";
import { X, ImageIcon, Info } from "lucide-react";
import {
  MooreGargEntry,
  IE_LABELS,
  FFE_LABELS,
  FPMP_LABELS,
  FRT_LABELS,
  FDT_LABELS,
  calculateMooreGarg,
  getMooreGargClassification,
} from "./mooreGargEngine";

interface MooreGargMethodProps {
  data: MooreGargEntry;
  onChange: <K extends keyof MooreGargEntry>(
    field: K,
    value: MooreGargEntry[K]
  ) => void;
}

export const MooreGargMethod: React.FC<MooreGargMethodProps> = ({
  data,
  onChange,
}) => {
  const calc = calculateMooreGarg(data);
  const classification = getMooreGargClassification(calc.finalScore);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange("photo", reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* CABEÇALHO */}
      <div className="bg-[#081D34] text-white px-5 py-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wide">
            Moore &amp; Garg — Índice de Esforço
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Strain Index — Risco de LER/DORT em Mãos, Punhos e Cotovelos
          </p>
        </div>
        <div
          className={`px-4 py-2 rounded-lg text-center font-black ${classification.color}`}
        >
          <div className="text-[9px] uppercase tracking-wide opacity-90">
            Índice de Esforço
          </div>
          <div className="text-2xl leading-none">
            {calc.finalScore.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* FOTO + IDENTIFICAÇÃO */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            {data.photo ? (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 h-48">
                <img
                  src={data.photo}
                  alt="Atividade analisada"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onChange("photo", null)}
                  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-full transition-all"
                  title="Remover foto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#1E63FF] hover:bg-blue-50 transition-all">
                <ImageIcon className="w-8 h-8 text-slate-300 mb-2" />
                <span className="text-xs font-bold text-slate-500">
                  Clique para anexar a foto da atividade
                </span>
                <span className="text-[10px] text-slate-400 mt-1">
                  JPG, PNG (do seu computador)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <div className="md:col-span-7 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Linha
                </label>
                <input
                  type="text"
                  value={data.linha}
                  onChange={(e) => onChange("linha", e.target.value)}
                  placeholder="Ex: Linha 3"
                  className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Data da Análise
                </label>
                <input
                  type="date"
                  value={data.dataAnalise}
                  onChange={(e) => onChange("dataAnalise", e.target.value)}
                  className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Operação
              </label>
              <input
                type="text"
                value={data.operacao}
                onChange={(e) => onChange("operacao", e.target.value)}
                placeholder="Ex: Aperto de parafusos com chave manual"
                className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
              />
            </div>
            <div
              className={`rounded-lg p-3 flex items-start gap-2 ${classification.color}`}
            >
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <span className="font-black block text-xs">
                  {classification.label}
                </span>
                <span className="text-[11px] opacity-90">
                  {classification.detail}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* VARIÁVEIS DO ÍNDICE DE ESFORÇO */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Intensidade do Esforço (FIT)
              </label>
              <select
                value={data.intensityRating}
                onChange={(e) =>
                  onChange("intensityRating", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                {IE_LABELS.map((label, idx) => (
                  <option key={idx} value={idx + 1}>
                    {idx + 1} — {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                % Duração do Esforço (FDE) — calculado automaticamente
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[9px] text-slate-400 block">
                    Tempo de ciclo total (seg)
                  </span>
                  <input
                    type="number"
                    value={data.tempoCicloTotal}
                    onChange={(e) =>
                      onChange("tempoCicloTotal", Number(e.target.value))
                    }
                    className="w-full border border-slate-200 rounded p-2 bg-white"
                  />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block">
                    Tempo de duração do esforço (seg)
                  </span>
                  <input
                    type="number"
                    value={data.tempoDuracaoEsforco}
                    onChange={(e) =>
                      onChange("tempoDuracaoEsforco", Number(e.target.value))
                    }
                    className="w-full border border-slate-200 rounded p-2 bg-white"
                  />
                </div>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                {calc.percentEsforco.toFixed(0)}% do ciclo ({calc.deLabel}) —
                Multiplicador FDE: {calc.deMult.toFixed(2)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Frequência do Esforço (FFE)
              </label>
              <select
                value={data.frequencyRating}
                onChange={(e) =>
                  onChange("frequencyRating", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                {FFE_LABELS.map((label, idx) => (
                  <option key={idx} value={idx + 1}>
                    {idx + 1} — {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Postura da Mão-Punho (FPMP)
              </label>
              <select
                value={data.postureRating}
                onChange={(e) =>
                  onChange("postureRating", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                {FPMP_LABELS.map((label, idx) => (
                  <option key={idx} value={idx + 1}>
                    {idx + 1} — {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Ritmo do Trabalho (FRT)
              </label>
              <select
                value={data.paceRating}
                onChange={(e) => onChange("paceRating", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                {FRT_LABELS.map((label, idx) => (
                  <option key={idx} value={idx + 1}>
                    {idx + 1} — {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Duração do Trabalho (FDT)
              </label>
              <select
                value={data.durationRating}
                onChange={(e) =>
                  onChange("durationRating", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                {FDT_LABELS.map((label, idx) => (
                  <option key={idx} value={idx + 1}>
                    {idx + 1} — {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* RESUMO DOS MULTIPLICADORES */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {[
            { label: "FIT", value: calc.ieMult },
            { label: "FDE", value: calc.deMult },
            { label: "FFE", value: calc.ffeMult },
            { label: "FPMP", value: calc.fpmpMult },
            { label: "FRT", value: calc.frtMult },
            { label: "FDT", value: calc.fdtMult },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#081D34] text-white rounded-lg p-2 text-center"
            >
              <span className="text-[8px] uppercase text-slate-400 font-bold block">
                {item.label}
              </span>
              <span className="text-sm font-black block">
                {item.value.toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        {/* INTERPRETAÇÃO E RECOMENDAÇÃO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Interpretação Técnica
            </label>
            <textarea
              rows={3}
              value={data.interpretation}
              onChange={(e) => onChange("interpretation", e.target.value)}
              placeholder="Interpretação profissional do resultado obtido..."
              className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none resize-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Recomendações
            </label>
            <textarea
              rows={3}
              value={data.recommendation}
              onChange={(e) => onChange("recommendation", e.target.value)}
              placeholder="Ações recomendadas com base no resultado..."
              className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
