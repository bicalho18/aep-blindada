import React from "react";
import { X, ImageIcon, Info } from "lucide-react";
import {
  NasaTlxEntry,
  FACTORS,
  FactorKey,
  PAIRS,
  calculateNasaTlx,
  getNasaTlxClassification,
} from "./nasaTlxEngine";

interface NasaTlxMethodProps {
  data: NasaTlxEntry;
  onChange: <K extends keyof NasaTlxEntry>(
    field: K,
    value: NasaTlxEntry[K]
  ) => void;
}

export const NasaTlxMethod: React.FC<NasaTlxMethodProps> = ({
  data,
  onChange,
}) => {
  const calc = calculateNasaTlx(data);
  const classification = getNasaTlxClassification(calc.finalScore);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange("photo", reader.result as string);
    reader.readAsDataURL(file);
  };

  const updateMagnitude = (key: FactorKey, value: number) => {
    onChange("magnitudes", { ...data.magnitudes, [key]: value });
  };

  const updateComparison = (pairId: string, winner: FactorKey) => {
    onChange("comparisons", { ...data.comparisons, [pairId]: winner });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* CABEÇALHO */}
      <div className="bg-[#081D34] text-white px-5 py-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wide">
            NASA-TLX
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Task Load Index — Avaliação de Carga Mental de Trabalho
          </p>
        </div>
        <div
          className={`px-4 py-2 rounded-lg text-center font-black ${classification.color}`}
        >
          <div className="text-[9px] uppercase tracking-wide opacity-90">
            Resultado (0-100)
          </div>
          <div className="text-2xl leading-none">
            {calc.finalScore.toFixed(1)}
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
                  Atividade / Linha / UTE
                </label>
                <input
                  type="text"
                  value={data.operacao}
                  onChange={(e) => onChange("operacao", e.target.value)}
                  placeholder="Ex: Linha de montagem 2"
                  className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Função
                </label>
                <input
                  type="text"
                  value={data.funcao}
                  onChange={(e) => onChange("funcao", e.target.value)}
                  placeholder="Ex: Operador de linha"
                  className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Avaliador
                </label>
                <input
                  type="text"
                  value={data.avaliador}
                  onChange={(e) => onChange("avaliador", e.target.value)}
                  placeholder="Nome do avaliador"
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

        {/* PASSO 1: MAGNITUDE DE CADA FATOR */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
          <h4 className="text-xs font-black uppercase text-[#1E63FF] border-b border-slate-200 pb-2">
            1. Magnitude de Cada Fator (1 = muito baixo, 20 = muito alto)
          </h4>
          <div className="space-y-3">
            {(Object.keys(FACTORS) as FactorKey[]).map((key) => (
              <div key={key}>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    {FACTORS[key]}
                  </label>
                  <span className="text-xs font-black text-[#1E63FF] bg-blue-50 px-2 rounded">
                    {data.magnitudes[key]}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={data.magnitudes[key]}
                  onChange={(e) => updateMagnitude(key, Number(e.target.value))}
                  className="w-full accent-[#1E63FF]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* PASSO 2: COMPARAÇÃO DE ESCALAS (PONDERAÇÃO) */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-black uppercase text-[#1E63FF] border-b border-slate-200 pb-2">
            2. Comparação de Escalas — Escolha em cada par a exigência que
            predominou no trabalho
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {PAIRS.map((pair, idx) => {
              const winner = data.comparisons[pair.id];
              return (
                <div
                  key={pair.id}
                  className="bg-white border border-slate-200 rounded-lg p-2 flex items-center gap-2 text-[11px]"
                >
                  <span className="text-slate-400 font-bold w-5 shrink-0">
                    {idx + 1}.
                  </span>
                  <button
                    type="button"
                    onClick={() => updateComparison(pair.id, pair.a)}
                    className={`flex-1 py-1.5 px-2 rounded font-semibold transition-all ${
                      winner === pair.a
                        ? "bg-[#1E63FF] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {FACTORS[pair.a]}
                  </button>
                  <span className="text-slate-300 font-bold">×</span>
                  <button
                    type="button"
                    onClick={() => updateComparison(pair.id, pair.b)}
                    className={`flex-1 py-1.5 px-2 rounded font-semibold transition-all ${
                      winner === pair.b
                        ? "bg-[#1E63FF] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {FACTORS[pair.b]}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* RESUMO DOS PESOS */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          {(Object.keys(FACTORS) as FactorKey[]).map((key) => (
            <div
              key={key}
              className="bg-[#081D34] text-white rounded-lg p-2 text-center"
            >
              <span className="text-[8px] uppercase text-slate-400 font-bold block leading-tight">
                {FACTORS[key]}
              </span>
              <span className="text-sm font-black block">
                {data.magnitudes[key]} × {calc.weights[key]}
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
