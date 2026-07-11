import React from "react";
import { X, ImageIcon, Info } from "lucide-react";
import {
  NioshEntry,
  ProfileKey,
  LOAD_CONSTANTS,
  calculateNiosh,
  getNioshClassification,
} from "./nioshEngine";

interface NioshMethodProps {
  data: NioshEntry;
  onChange: <K extends keyof NioshEntry>(
    field: K,
    value: NioshEntry[K]
  ) => void;
}

export const NioshMethod: React.FC<NioshMethodProps> = ({ data, onChange }) => {
  const calc = calculateNiosh(data);
  const selectedResult = calc.resultados.find((r) => r.key === data.perfil)!;
  const classification = getNioshClassification(selectedResult.li);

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
      <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wide">
            Equação NIOSH
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Levantamento Manual de Cargas (ISO 11228-1 / NIOSH revisada)
          </p>
        </div>
        <div
          className={`px-4 py-2 rounded-lg text-center font-black ${classification.color}`}
        >
          <div className="text-[9px] uppercase tracking-wide opacity-90">
            Índice de Levantamento
          </div>
          <div className="text-2xl leading-none">
            {selectedResult.li.toFixed(2)}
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
                  alt="Levantamento analisado"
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
                  Clique para anexar a foto do levantamento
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
                placeholder="Ex: Carga manual - cabeçote - usinagem"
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

        {/* VARIÁVEIS DA EQUAÇÃO */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
          <h4 className="text-xs font-black uppercase text-blue-800 border-b border-slate-200 pb-2">
            Variáveis do Levantamento
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Distância Horizontal das Mãos ao Corpo — H (cm)
              </label>
              <input
                type="number"
                value={data.horizontal}
                onChange={(e) => onChange("horizontal", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white"
              />
              <span className="text-[10px] text-slate-400">
                Multiplicador Horizontal (HM): {calc.HM.toFixed(2)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Altura das Mãos ao Início do Levantamento — V (cm)
              </label>
              <input
                type="number"
                value={data.verticalOrigem}
                onChange={(e) =>
                  onChange("verticalOrigem", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white"
              />
              <span className="text-[10px] text-slate-400">
                Multiplicador Vertical (VM): {calc.VM.toFixed(2)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Deslocamento Vertical entre Início e Fim — D (cm)
              </label>
              <input
                type="number"
                value={data.deslocamentoVertical}
                onChange={(e) =>
                  onChange("deslocamentoVertical", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white"
              />
              <span className="text-[10px] text-slate-400">
                Multiplicador de Deslocamento (DM): {calc.DM.toFixed(2)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Ângulo de Assimetria — A (graus)
              </label>
              <input
                type="number"
                value={data.assimetria}
                onChange={(e) => onChange("assimetria", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white"
              />
              <span className="text-[10px] text-slate-400">
                Multiplicador de Assimetria (AM): {calc.AM.toFixed(2)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Qualidade da Pega
              </label>
              <select
                value={data.coupling}
                onChange={(e) => onChange("coupling", e.target.value)}
                className="w-full border border-slate-200 rounded p-2 bg-white"
              >
                <option value="boa">Boa</option>
                <option value="suficiente">Suficiente</option>
                <option value="fraca">Fraca</option>
              </select>
              <span className="text-[10px] text-slate-400">
                Multiplicador de Pega (CM): {calc.CM.toFixed(2)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Frequência de Levantamentos (por minuto)
              </label>
              <input
                type="number"
                step={0.1}
                value={data.frequencia}
                onChange={(e) => onChange("frequencia", Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-2 bg-white"
              />
              <span className="text-[10px] text-slate-400">
                Multiplicador de Frequência (FM): {calc.FM.toFixed(2)}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Duração do Levantamento
              </label>
              <select
                value={data.duracao}
                onChange={(e) => onChange("duracao", e.target.value as any)}
                className="w-full border border-slate-200 rounded p-2 bg-white"
              >
                <option value="ate1h">Até 1 hora</option>
                <option value="entre1e2h">Entre 1 e 2 horas</option>
                <option value="entre2e8h">Entre 2 e 8 horas</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Peso Efetivamente Levantado (kg)
              </label>
              <input
                type="number"
                value={data.pesoLevantado}
                onChange={(e) =>
                  onChange("pesoLevantado", Number(e.target.value))
                }
                className="w-full border border-slate-200 rounded p-2 bg-white font-bold"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-[11px] font-bold text-slate-600 pt-1">
            <input
              type="checkbox"
              checked={data.doisOperadores}
              onChange={(e) => onChange("doisOperadores", e.target.checked)}
              className="h-3.5 w-3.5 rounded text-blue-800"
            />
            Levantamento realizado por 2 operadores (PM: {calc.PM.toFixed(2)})
          </label>
          <p className="text-[10px] text-slate-400 italic -mt-2">
            * Fator de redução para levantamento em dupla — valor de referência
            prático (0,85); confirme com seu procedimento interno se precisar de
            exatidão absoluta nesse ponto específico.
          </p>
        </div>

        {/* PERFIL DO TRABALHADOR E RESULTADOS */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
            Perfil do Trabalhador Avaliado
          </label>
          <select
            value={data.perfil}
            onChange={(e) => onChange("perfil", e.target.value as ProfileKey)}
            className="w-full border border-slate-200 rounded p-2 bg-white text-xs mb-3"
          >
            {(Object.keys(LOAD_CONSTANTS) as ProfileKey[]).map((key) => (
              <option key={key} value={key}>
                {LOAD_CONSTANTS[key].label} (LC: {LOAD_CONSTANTS[key].lc}kg)
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {calc.resultados.map((r) => {
              const rClass = getNioshClassification(r.li);
              const isSelected = r.key === data.perfil;
              return (
                <div
                  key={r.key}
                  className={`rounded-lg p-3 text-center border-2 transition-all ${
                    isSelected
                      ? "border-blue-800"
                      : "border-transparent opacity-70"
                  } ${rClass.color}`}
                >
                  <span className="text-[9px] uppercase font-bold block opacity-90 leading-tight">
                    {r.label}
                  </span>
                  <span className="text-lg font-black block">
                    {r.li.toFixed(2)}
                  </span>
                  <span className="text-[9px] block opacity-90">
                    RWL: {r.rwl.toFixed(1)}kg
                  </span>
                </div>
              );
            })}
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
