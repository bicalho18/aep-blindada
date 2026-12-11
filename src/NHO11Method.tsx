import React, { useMemo, useState } from "react";
import { X, ImageIcon, Info, Lightbulb } from "lucide-react";
import {
  NHO11Entry,
  MODELOS_MEDICAO,
  ModeloMedicaoId,
  getModeloInfo,
  createEmptyPontosMedidos,
  calcularNHO11,
  CATEGORIAS_NHO11,
  getCategoriaDoItem,
  getItemNHO11ById,
  CLASSIFICACAO_LABELS,
} from "./nho11Engine";

interface NHO11MethodProps {
  data: NHO11Entry;
  onChange: <K extends keyof NHO11Entry>(
    field: K,
    value: NHO11Entry[K]
  ) => void;
}

export const NHO11Method: React.FC<NHO11MethodProps> = ({ data, onChange }) => {
  const [buscaItem, setBuscaItem] = useState("");

  const resultado = useMemo(() => calcularNHO11(data), [data]);
  const modeloInfo = getModeloInfo(data.modeloMedicao);
  const categoriaAtual = getCategoriaDoItem(data.itemId);
  const itemAtual = getItemNHO11ById(data.itemId);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange("photo", reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleTrocarModelo = (novoModeloId: ModeloMedicaoId) => {
    const novoModeloInfo = getModeloInfo(novoModeloId);
    onChange("modeloMedicao", novoModeloId);
    onChange("pontos", createEmptyPontosMedidos(novoModeloInfo));
  };

  const handleTrocarCategoria = (numeroCategoria: number) => {
    const cat = CATEGORIAS_NHO11.find((c) => c.numero === numeroCategoria);
    onChange("categoriaId", numeroCategoria);
    onChange("itemId", cat?.itens[0]?.id ?? "");
  };

  const updatePonto = (
    grupo: "r" | "q" | "t" | "p",
    index: number,
    valor: number
  ) => {
    const novoGrupo = [...data.pontos[grupo]];
    novoGrupo[index] = valor;
    onChange("pontos", { ...data.pontos, [grupo]: novoGrupo });
  };

  const itensFiltrados = useMemo(() => {
    const cat = CATEGORIAS_NHO11.find((c) => c.numero === data.categoriaId);
    if (!cat) return [];
    if (!buscaItem.trim()) return cat.itens;
    const q = buscaItem.toLowerCase();
    return cat.itens.filter((i) => i.nome.toLowerCase().includes(q));
  }, [data.categoriaId, buscaItem]);

  const PontoInput: React.FC<{
    label: string;
    grupo: "r" | "q" | "t" | "p";
    index: number;
  }> = ({ label, grupo, index }) => (
    <div>
      <label className="text-[9px] font-bold text-slate-500 block mb-0.5">
        {label}
      </label>
      <input
        type="number"
        value={data.pontos[grupo][index] ?? 0}
        onChange={(e) => updatePonto(grupo, index, Number(e.target.value))}
        className="w-full border border-slate-200 rounded px-2 py-1 text-xs"
        placeholder="lux"
      />
    </div>
  );

  const corLux = CLASSIFICACAO_LABELS[resultado.classificacaoLux];
  const corIrc = CLASSIFICACAO_LABELS[resultado.classificacaoIrc];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* CABEÇALHO COM CLASSIFICAÇÃO */}
      <div className="bg-[#081D34] text-white px-5 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wide flex items-center gap-2">
            <Lightbulb className="w-4 h-4" /> Método NHO 11 (Fundacentro)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Avaliação dos Níveis de Iluminamento em Ambientes Internos de
            Trabalho — NR-17 (17.5.3.3)
          </p>
        </div>
        <div
          className={`px-4 py-2 rounded-lg text-center font-black ${corLux.color}`}
        >
          <div className="text-[9px] uppercase tracking-wide opacity-90">
            Iluminância Média (I)
          </div>
          <div className="text-2xl leading-none">
            {resultado.iluminanciaMedia.toFixed(0)} lux
          </div>
          <div className="text-[9px] uppercase tracking-wide mt-0.5">
            {corLux.label}
          </div>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* FOTO + IDENTIFICAÇÃO */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            {data.photo ? (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 h-40">
                <img
                  src={data.photo}
                  alt="Ambiente avaliado"
                  className="w-full h-full object-cover object-top"
                />
                <button
                  type="button"
                  onClick={() => onChange("photo", undefined as any)}
                  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-full transition-all"
                  title="Remover foto"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label className="h-40 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-[#1E63FF] hover:bg-slate-50 transition-colors">
                <ImageIcon className="w-6 h-6 text-slate-300" />
                <span className="text-[10px] text-slate-400 font-semibold">
                  Anexar foto do ambiente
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
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                Operação/Posto Avaliado
              </label>
              <input
                value={data.operacao}
                onChange={(e) => onChange("operacao", e.target.value)}
                placeholder="Ex: Bancada de inspeção visual — Linha 3"
                className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                Avaliador
              </label>
              <input
                value={data.avaliador}
                onChange={(e) => onChange("avaliador", e.target.value)}
                className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                Data da Análise
              </label>
              <input
                type="date"
                value={data.dataAnalise}
                onChange={(e) => onChange("dataAnalise", e.target.value)}
                className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SELEÇÃO DE CATEGORIA E ITEM (Quadro 1) */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
          <span className="text-[10px] font-black uppercase text-slate-600">
            Quadro 1 — Tipo de Ambiente, Tarefa ou Atividade
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-500 block mb-1">
                Categoria
              </label>
              <select
                value={data.categoriaId}
                onChange={(e) => handleTrocarCategoria(Number(e.target.value))}
                className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs bg-white"
              >
                {CATEGORIAS_NHO11.map((c) => (
                  <option key={c.numero} value={c.numero}>
                    {c.titulo}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-500 block mb-1">
                Buscar item dentro da categoria
              </label>
              <input
                value={buscaItem}
                onChange={(e) => setBuscaItem(e.target.value)}
                placeholder="Digite para filtrar..."
                className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
              />
            </div>
          </div>

          <select
            value={data.itemId}
            onChange={(e) => onChange("itemId", e.target.value)}
            className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs bg-white"
            size={Math.min(6, Math.max(3, itensFiltrados.length))}
          >
            {itensFiltrados.map((it) => (
              <option key={it.id} value={it.id}>
                {it.subgrupo ? `[${it.subgrupo}] ` : ""}
                {it.nome}{" "}
                {it.eLux !== undefined
                  ? `— E ≥ ${it.eLux} lux`
                  : "— ver observação"}
                {it.ircRa !== undefined ? `, IRC/Ra ≥ ${it.ircRa}` : ""}
              </option>
            ))}
          </select>

          {itemAtual && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-[11px] flex flex-wrap gap-x-6 gap-y-1">
              <span>
                <strong className="text-blue-900">Item selecionado:</strong>{" "}
                {itemAtual.nome}
              </span>
              <span>
                <strong className="text-blue-900">E mínimo:</strong>{" "}
                {itemAtual.eLux !== undefined
                  ? `${itemAtual.eLux} lux`
                  : "ver observação"}
              </span>
              {itemAtual.ircRa !== undefined && (
                <span>
                  <strong className="text-blue-900">IRC/Ra mínimo:</strong>{" "}
                  {itemAtual.ircRa}
                </span>
              )}
              {itemAtual.observacoes && (
                <span className="w-full italic text-blue-800">
                  {itemAtual.observacoes}
                </span>
              )}
            </div>
          )}
        </div>

        {/* MODELO DE MEDIÇÃO */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase block">
            Modelo de Medição (conforme a disposição das luminárias no ambiente)
          </label>
          <select
            value={data.modeloMedicao}
            onChange={(e) =>
              handleTrocarModelo(Number(e.target.value) as ModeloMedicaoId)
            }
            className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs bg-white"
          >
            {MODELOS_MEDICAO.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-slate-500 italic bg-slate-50 border border-slate-200 rounded p-2 flex gap-1.5">
            <Info className="w-3 h-3 shrink-0 mt-0.5" /> {modeloInfo.descricao}
          </p>
        </div>

        {/* PONTOS MEDIDOS (dinâmico conforme o modelo) */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
          <span className="text-[10px] font-black uppercase text-slate-600">
            Pontos Medidos (leitura do luxímetro, em lux)
          </span>

          {modeloInfo.numR > 0 && (
            <div>
              <label className="text-[9px] font-bold text-amber-700 block mb-1">
                R — Área Central ({modeloInfo.numR} pontos)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {Array.from({ length: modeloInfo.numR }).map((_, i) => (
                  <PontoInput key={i} label={`r${i + 1}`} grupo="r" index={i} />
                ))}
              </div>
            </div>
          )}

          {modeloInfo.numQ > 0 && (
            <div>
              <label className="text-[9px] font-bold text-blue-700 block mb-1">
                Q — Lados Opostos ({modeloInfo.numQ} pontos)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {Array.from({ length: modeloInfo.numQ }).map((_, i) => (
                  <PontoInput key={i} label={`q${i + 1}`} grupo="q" index={i} />
                ))}
              </div>
            </div>
          )}

          {modeloInfo.numT > 0 && (
            <div>
              <label className="text-[9px] font-bold text-emerald-700 block mb-1">
                T — Lados Opostos, Sentido Transversal ({modeloInfo.numT}{" "}
                pontos)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {Array.from({ length: modeloInfo.numT }).map((_, i) => (
                  <PontoInput key={i} label={`t${i + 1}`} grupo="t" index={i} />
                ))}
              </div>
            </div>
          )}

          {modeloInfo.numP > 0 && (
            <div>
              <label className="text-[9px] font-bold text-rose-700 block mb-1">
                P — Dois Cantos Opostos ({modeloInfo.numP} pontos)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {Array.from({ length: modeloInfo.numP }).map((_, i) => (
                  <PontoInput key={i} label={`p${i + 1}`} grupo="p" index={i} />
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200">
            {modeloInfo.usaNM && (
              <>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-0.5">
                    N — Luminárias por fila
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={data.pontos.n}
                    onChange={(e) =>
                      onChange("pontos", {
                        ...data.pontos,
                        n: Number(e.target.value),
                      })
                    }
                    className="w-full border border-slate-200 rounded px-2 py-1 text-xs"
                  />
                </div>
                {(data.modeloMedicao === 1 || data.modeloMedicao === 4) && (
                  <div>
                    <label className="text-[9px] font-bold text-slate-500 block mb-0.5">
                      M — Número de filas
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={data.pontos.m}
                      onChange={(e) =>
                        onChange("pontos", {
                          ...data.pontos,
                          m: Number(e.target.value),
                        })
                      }
                      className="w-full border border-slate-200 rounded px-2 py-1 text-xs"
                    />
                  </div>
                )}
              </>
            )}
            {modeloInfo.usaLW && (
              <>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-0.5">
                    L — Comprimento (m)
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    value={data.pontos.l}
                    onChange={(e) =>
                      onChange("pontos", {
                        ...data.pontos,
                        l: Number(e.target.value),
                      })
                    }
                    className="w-full border border-slate-200 rounded px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-500 block mb-0.5">
                    W — Largura (m)
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    value={data.pontos.w}
                    onChange={(e) =>
                      onChange("pontos", {
                        ...data.pontos,
                        w: Number(e.target.value),
                      })
                    }
                    className="w-full border border-slate-200 rounded px-2 py-1 text-xs"
                  />
                </div>
              </>
            )}
            <div>
              <label className="text-[9px] font-bold text-slate-500 block mb-0.5">
                IRC/Ra Medido (opcional)
              </label>
              <input
                type="number"
                value={data.ircMedido ?? ""}
                onChange={(e) =>
                  onChange(
                    "ircMedido",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="w-full border border-slate-200 rounded px-2 py-1 text-xs"
                placeholder="Ex: 80"
              />
            </div>
          </div>
        </div>

        {/* RESULTADO */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className={`rounded-lg p-3 ${corLux.color}`}>
            <span className="text-[9px] uppercase font-bold opacity-90 block">
              Iluminância (Lux)
            </span>
            <span className="text-lg font-black block">
              {resultado.iluminanciaMedia.toFixed(0)} /{" "}
              {resultado.eLuxExigido ?? "—"} lux
            </span>
            <span className="text-[10px] block">
              {resultado.percentualAtendimento !== undefined
                ? `${resultado.percentualAtendimento}% do mínimo exigido`
                : "Sem referência numérica — ver observação do item"}
            </span>
          </div>
          <div className={`rounded-lg p-3 ${corIrc.color}`}>
            <span className="text-[9px] uppercase font-bold opacity-90 block">
              Índice de Reprodução de Cor (IRC/Ra)
            </span>
            <span className="text-lg font-black block">
              {data.ircMedido ?? "—"} / {itemAtual?.ircRa ?? "—"}
            </span>
            <span className="text-[10px] block">{corIrc.label}</span>
          </div>
        </div>

        {/* INTERPRETAÇÃO E RECOMENDAÇÃO */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] font-bold text-slate-500 block mb-1">
              Interpretação Técnica
            </label>
            <textarea
              value={data.interpretation}
              onChange={(e) => onChange("interpretation", e.target.value)}
              rows={2}
              className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs resize-none focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
              placeholder="Ex: Iluminância medida abaixo do mínimo exigido para tarefa de inspeção visual detalhada..."
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-500 block mb-1">
              Recomendação
            </label>
            <textarea
              value={data.recommendation}
              onChange={(e) => onChange("recommendation", e.target.value)}
              rows={2}
              className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs resize-none focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none"
              placeholder="Ex: Complementar com iluminação localizada na tarefa..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NHO11Method;
