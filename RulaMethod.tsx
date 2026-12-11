import React from "react";
import { X, ImageIcon, Info } from "lucide-react";
import { RulaEntry, calculateRula, getRulaClassification } from "./rulaEngine";

interface RulaMethodProps {
  data: RulaEntry;
  onChange: <K extends keyof RulaEntry>(field: K, value: RulaEntry[K]) => void;
}

export const RulaMethod: React.FC<RulaMethodProps> = ({ data, onChange }) => {
  const calc = calculateRula(data);
  const classification = getRulaClassification(calc.finalScore);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange("photo", reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* CABEÇALHO COM PONTUAÇÃO */}
      <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wide">
            Método RULA
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Rapid Upper Limb Assessment — Avaliação Rápida de Membros Superiores
          </p>
        </div>
        <div
          className={`px-4 py-2 rounded-lg text-center font-black ${classification.color}`}
        >
          <div className="text-[9px] uppercase tracking-wide opacity-90">
            Pontuação Final
          </div>
          <div className="text-2xl leading-none">{calc.finalScore}</div>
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
                  alt="Postura analisada"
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
              <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-blue-800 hover:bg-blue-50 transition-all">
                <ImageIcon className="w-8 h-8 text-slate-300 mb-2" />
                <span className="text-xs font-bold text-slate-500">
                  Clique para anexar a foto da postura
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
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Identificação da Operação / Posto Avaliado
              </label>
              <input
                type="text"
                value={data.operacao}
                onChange={(e) => onChange("operacao", e.target.value)}
                placeholder="Ex: Fixação da descarga"
                className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-blue-700 focus:outline-none"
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
                className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-blue-700 focus:outline-none"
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

        {/* GRUPO A E GRUPO B LADO A LADO */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* ===================== GRUPO A ===================== */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase text-blue-800 border-b border-slate-200 pb-2">
              Grupo A — Membros Superiores
            </h4>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Passo 1 — Posição do Braço
              </label>
              <select
                value={data.upperArmBase}
                onChange={(e) =>
                  onChange("upperArmBase", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={1}>1 — De 20° extensão até 20° flexão</option>
                <option value={2}>
                  2 — Mais de 20° extensão ou 20-45° flexão
                </option>
                <option value={3}>3 — De 45° a 90° flexão</option>
                <option value={4}>4 — Mais de 90° flexão</option>
              </select>
              <div className="flex flex-wrap gap-3 mt-2 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.shoulderRaised}
                    onChange={(e) =>
                      onChange("shoulderRaised", e.target.checked)
                    }
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Ombro elevado (+1)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.armAbducted}
                    onChange={(e) => onChange("armAbducted", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Braço abduzido (+1)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.armSupported}
                    onChange={(e) => onChange("armSupported", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Braço apoiado (-1)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Passo 2 — Posição do Antebraço
              </label>
              <select
                value={data.forearmBase}
                onChange={(e) =>
                  onChange("forearmBase", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={1}>1 — De 60° a 100° flexão</option>
                <option value={2}>2 — Menos de 60° ou mais de 100°</option>
              </select>
              <div className="flex flex-wrap gap-3 mt-2 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.crossMidline}
                    onChange={(e) => onChange("crossMidline", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Cruza a linha média do corpo (+1)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.outToSide}
                    onChange={(e) => onChange("outToSide", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Trabalha para fora do corpo (+1)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Passo 3 — Posição do Punho
              </label>
              <select
                value={data.wristPosition}
                onChange={(e) =>
                  onChange("wristPosition", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={1}>1 — Posição neutra (0°)</option>
                <option value={2}>2 — Flexão/extensão leve (até 15°)</option>
                <option value={3}>
                  3 — Flexão/extensão acentuada (mais de 15°)
                </option>
                <option value={4}>4 — Desvio extremo</option>
              </select>
              <div className="flex flex-wrap gap-3 mt-2 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.wristNearEnd}
                    onChange={(e) => onChange("wristNearEnd", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Próximo do máximo (+1)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Passo 4 — Torção (Desvio) do Punho
              </label>
              <select
                value={data.wristTwist}
                onChange={(e) => onChange("wristTwist", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={1}>1 — Desvio discreto (faixa neutra)</option>
                <option value={2}>
                  2 — Desvio acentuado (próximo ao limite)
                </option>
              </select>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-slate-600 mb-2">
                <input
                  type="checkbox"
                  checked={data.muscleUseA}
                  onChange={(e) => onChange("muscleUseA", e.target.checked)}
                  className="h-3.5 w-3.5 rounded text-blue-800"
                />
                Postura estática (+1min) ou repetitiva (+4x/min) — +1
              </label>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Força e Carga
              </label>
              <select
                value={data.forceLoadA}
                onChange={(e) => onChange("forceLoadA", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={0}>Menor que 2kg intermitente (0)</option>
                <option value={1}>Entre 2 e 10kg intermitente (+1)</option>
                <option value={2}>
                  Entre 2 e 10kg estático/repetitivo (+2)
                </option>
                <option value={3}>Maior que 10kg ou com choque (+3)</option>
              </select>
            </div>
          </div>

          {/* ===================== GRUPO B ===================== */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase text-blue-800 border-b border-slate-200 pb-2">
              Grupo B — Pescoço, Tronco e Pernas
            </h4>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Passo 9 — Posição do Pescoço
              </label>
              <select
                value={data.neckBase}
                onChange={(e) => onChange("neckBase", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={1}>1 — De 0° a 10° flexão</option>
                <option value={2}>2 — De 10° a 20° flexão</option>
                <option value={3}>3 — Mais de 20° flexão</option>
                <option value={4}>4 — Em extensão</option>
              </select>
              <div className="flex flex-wrap gap-3 mt-2 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.neckTwisted}
                    onChange={(e) => onChange("neckTwisted", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Pescoço torcido (+1)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.neckSideBent}
                    onChange={(e) => onChange("neckSideBent", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Pescoço lateralizado (+1)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Passo 10 — Posição do Tronco
              </label>
              <select
                value={data.trunkBase}
                onChange={(e) => onChange("trunkBase", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={1}>
                  1 — Sentado, tronco bem apoiado (ereto)
                </option>
                <option value={2}>2 — De 0° a 20° flexão</option>
                <option value={3}>3 — De 20° a 60° flexão</option>
                <option value={4}>4 — Mais de 60° flexão</option>
              </select>
              <div className="flex flex-wrap gap-3 mt-2 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.trunkTwisted}
                    onChange={(e) => onChange("trunkTwisted", e.target.checked)}
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Tronco torcido (+1)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.trunkSideBent}
                    onChange={(e) =>
                      onChange("trunkSideBent", e.target.checked)
                    }
                    className="h-3.5 w-3.5 rounded text-blue-800"
                  />
                  Tronco lateralizado (+2)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Passo 11 — Posição das Pernas
              </label>
              <select
                value={data.legs}
                onChange={(e) => onChange("legs", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={1}>
                  1 — Pernas e pés apoiados, peso bem distribuído
                </option>
                <option value={2}>
                  2 — Pernas/pés não apoiados, peso mal distribuído
                </option>
              </select>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-slate-600 mb-2">
                <input
                  type="checkbox"
                  checked={data.muscleUseB}
                  onChange={(e) => onChange("muscleUseB", e.target.checked)}
                  className="h-3.5 w-3.5 rounded text-blue-800"
                />
                Postura estática (+1min) ou repetitiva (+4x/min) — +1
              </label>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Força e Carga
              </label>
              <select
                value={data.forceLoadB}
                onChange={(e) => onChange("forceLoadB", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
              >
                <option value={0}>Menor que 2kg intermitente (0)</option>
                <option value={1}>Entre 2 e 10kg intermitente (+1)</option>
                <option value={2}>
                  Entre 2 e 10kg estático/repetitivo (+2)
                </option>
                <option value={3}>Maior que 10kg ou com choque (+3)</option>
              </select>
            </div>
          </div>
        </div>

        {/* RESUMO DOS SCORES INTERMEDIÁRIOS */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-900 text-white rounded-lg p-3 text-center">
            <span className="text-[9px] uppercase text-slate-400 font-bold block">
              Score Tabela A
            </span>
            <span className="text-xl font-black">{calc.scoreA}</span>
          </div>
          <div className="bg-slate-900 text-white rounded-lg p-3 text-center">
            <span className="text-[9px] uppercase text-slate-400 font-bold block">
              Score Tabela B
            </span>
            <span className="text-xl font-black">{calc.scoreB}</span>
          </div>
          <div className={`rounded-lg p-3 text-center ${classification.color}`}>
            <span className="text-[9px] uppercase font-bold block opacity-90">
              Resultado Final (Tabela C)
            </span>
            <span className="text-xl font-black">{calc.finalScore}</span>
          </div>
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
              className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-blue-700 focus:outline-none resize-none"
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
              className="w-full border border-slate-200 rounded p-2 bg-slate-50 focus:ring-2 focus:ring-blue-700 focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
