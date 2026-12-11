import React, { useState } from "react";
import { MethodLibrary } from "./MethodLibrary";
import { MethodCard } from "./MethodCard";
import { TechnicalSummary } from "./TechnicalSummary";
import { RulaMethod } from "./RulaMethod";
import { NioshMethod } from "./NioshMethod";
import { NasaTlxMethod } from "./NasaTlxMethod";
import { MooreGargMethod } from "./MooreGargMethod";
import { RodgersMethod } from "./RodgersMethod";
import { NHO11Method } from "./NHO11Method";
import { RulaEntry } from "./rulaEngine";
import { NioshEntry } from "./nioshEngine";
import { NasaTlxEntry } from "./nasaTlxEngine";
import { MooreGargEntry } from "./mooreGargEngine";
import { RodgersEntry } from "./rodgersEngine";
import { NHO11Entry } from "./nho11Engine";
import { ergoMethods } from "./methodData";
import { Layers, Plus, ChevronDown, ChevronUp, Trash2 } from "lucide-react";

// ==========================================================================
// CARD RECOLHÍVEL — usado para cada instância de RULA / NIOSH
// ==========================================================================
const CollapsibleTool = ({
  children,
  onRemove,
  title,
  badge,
}: {
  children: React.ReactNode;
  onRemove: () => void;
  title: string;
  badge?: string;
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  return (
    <div className="border-2 border-[#1E63FF] rounded-xl bg-white shadow-sm mb-4 overflow-hidden">
      <div className="flex justify-between items-center p-3 border-b bg-slate-50">
        <button
          type="button"
          onClick={() => setIsMinimized(!isMinimized)}
          className="text-sm font-bold text-slate-700 flex items-center gap-2"
        >
          {isMinimized ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronUp className="w-4 h-4" />
          )}
          {title}
          {badge && (
            <span className="text-[10px] font-black bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full normal-case">
              {badge}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition-colors"
          title="Excluir esta avaliação"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      {!isMinimized && <div className="p-4">{children}</div>}
    </div>
  );
};

// ==========================================================================
// HUB PRINCIPAL DA ABA "ANÁLISE DE FERRAMENTAS"
// ==========================================================================
interface AnaliseFerramentasHubProps {
  rulaEntries: RulaEntry[];
  addRula: () => void;
  updateRula: <K extends keyof RulaEntry>(
    id: string,
    field: K,
    value: RulaEntry[K]
  ) => void;
  removeRula: (id: string) => void;

  nioshEntries: NioshEntry[];
  addNiosh: () => void;
  updateNiosh: <K extends keyof NioshEntry>(
    id: string,
    field: K,
    value: NioshEntry[K]
  ) => void;
  removeNiosh: (id: string) => void;

  nasaTlxEntries: NasaTlxEntry[];
  addNasaTlx: () => void;
  updateNasaTlx: <K extends keyof NasaTlxEntry>(
    id: string,
    field: K,
    value: NasaTlxEntry[K]
  ) => void;
  removeNasaTlx: (id: string) => void;

  mooreGargEntries: MooreGargEntry[];
  addMooreGarg: () => void;
  updateMooreGarg: <K extends keyof MooreGargEntry>(
    id: string,
    field: K,
    value: MooreGargEntry[K]
  ) => void;
  removeMooreGarg: (id: string) => void;

  rodgersEntries: RodgersEntry[];
  addRodgers: () => void;
  updateRodgers: <K extends keyof RodgersEntry>(
    id: string,
    field: K,
    value: RodgersEntry[K]
  ) => void;
  removeRodgers: (id: string) => void;

  nho11Entries: NHO11Entry[];
  addNHO11: () => void;
  updateNHO11: <K extends keyof NHO11Entry>(
    id: string,
    field: K,
    value: NHO11Entry[K]
  ) => void;
  removeNHO11: (id: string) => void;
}

export const AnaliseFerramentasHub: React.FC<AnaliseFerramentasHubProps> = ({
  rulaEntries,
  addRula,
  updateRula,
  removeRula,
  nioshEntries,
  addNiosh,
  updateNiosh,
  removeNiosh,
  nasaTlxEntries,
  addNasaTlx,
  updateNasaTlx,
  removeNasaTlx,
  mooreGargEntries,
  addMooreGarg,
  updateMooreGarg,
  removeMooreGarg,
  rodgersEntries,
  addRodgers,
  updateRodgers,
  removeRodgers,
  nho11Entries,
  addNHO11,
  updateNHO11,
  removeNHO11,
}) => {
  // Métodos genéricos (checklist simples), continuam funcionando como antes
  const [selectedMethodIds, setSelectedMethodIds] = useState<string[]>([]);
  const [methodsPayload, setMethodsPayload] = useState<
    Record<
      string,
      {
        result: string;
        classification: string;
        interpretation: string;
        contribution: string;
        evidences: string[];
      }
    >
  >({});

  const [technicalSummary, setTechnicalSummary] = useState("");
  const [influenceState, setInfluenceState] = useState({
    checkedOptions: [] as string[],
    otherText: "",
  });
  const [generalEvidences, setGeneralEvidences] = useState<string[]>([]);

  const handleToggleMethod = (id: string) => {
    if (selectedMethodIds.includes(id)) {
      setSelectedMethodIds((prev) => prev.filter((mId) => mId !== id));
      setMethodsPayload((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    } else {
      setSelectedMethodIds((prev) => [...prev, id]);
      setMethodsPayload((prev) => ({
        ...prev,
        [id]: {
          result: "",
          classification: "",
          interpretation: "",
          contribution: "",
          evidences: [],
        },
      }));
    }
  };

  const handleUpdateMethodPayload = (id: string, field: string, value: any) => {
    setMethodsPayload((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  return (
    <div className="space-y-6 text-left w-full animate-fadeIn">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wide">
          <Layers className="w-4 h-4 text-[#1E63FF]" /> Métodos Complementares
          Utilizados na Avaliação
        </h2>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          As metodologias abaixo foram utilizadas como ferramentas auxiliares
          para complementar o julgamento técnico da análise ergonômica. Cada
          avaliação criada fica salva e é incluída automaticamente no relatório
          final ("Visualizar Laudo").
        </p>
      </div>

      {/* ===================== CALCULADORAS RULA ===================== */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-black uppercase text-slate-800">
            Avaliações RULA
          </h3>
          <button
            type="button"
            onClick={addRula}
            className="flex items-center gap-2 bg-[#1E63FF] text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-[#1650cc] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Avaliação RULA
          </button>
        </div>

        {rulaEntries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/30 mt-3">
            Nenhuma avaliação RULA adicionada ainda.
          </p>
        ) : (
          <div className="mt-4">
            {rulaEntries.map((entry, idx) => (
              <CollapsibleTool
                key={entry.id}
                title="Método RULA"
                badge={entry.operacao || `Avaliação ${idx + 1}`}
                onRemove={() => removeRula(entry.id)}
              >
                <RulaMethod
                  data={entry}
                  onChange={(field, value) =>
                    updateRula(entry.id, field, value)
                  }
                />
              </CollapsibleTool>
            ))}
          </div>
        )}
      </div>

      {/* ===================== CALCULADORAS NIOSH ===================== */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-black uppercase text-slate-800">
            Avaliações NIOSH
          </h3>
          <button
            type="button"
            onClick={addNiosh}
            className="flex items-center gap-2 bg-[#1E63FF] text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-[#1650cc] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Avaliação NIOSH
          </button>
        </div>

        {nioshEntries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/30 mt-3">
            Nenhuma avaliação NIOSH adicionada ainda.
          </p>
        ) : (
          <div className="mt-4">
            {nioshEntries.map((entry, idx) => (
              <CollapsibleTool
                key={entry.id}
                title="Equação NIOSH"
                badge={entry.operacao || `Avaliação ${idx + 1}`}
                onRemove={() => removeNiosh(entry.id)}
              >
                <NioshMethod
                  data={entry}
                  onChange={(field, value) =>
                    updateNiosh(entry.id, field, value)
                  }
                />
              </CollapsibleTool>
            ))}
          </div>
        )}
      </div>

      {/* ===================== CALCULADORAS NASA-TLX ===================== */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-black uppercase text-slate-800">
            Avaliações NASA-TLX
          </h3>
          <button
            type="button"
            onClick={addNasaTlx}
            className="flex items-center gap-2 bg-[#1E63FF] text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-[#1650cc] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Avaliação NASA-TLX
          </button>
        </div>

        {nasaTlxEntries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/30 mt-3">
            Nenhuma avaliação NASA-TLX adicionada ainda.
          </p>
        ) : (
          <div className="mt-4">
            {nasaTlxEntries.map((entry, idx) => (
              <CollapsibleTool
                key={entry.id}
                title="NASA-TLX"
                badge={entry.operacao || `Avaliação ${idx + 1}`}
                onRemove={() => removeNasaTlx(entry.id)}
              >
                <NasaTlxMethod
                  data={entry}
                  onChange={(field, value) =>
                    updateNasaTlx(entry.id, field, value)
                  }
                />
              </CollapsibleTool>
            ))}
          </div>
        )}
      </div>

      {/* ===================== CALCULADORAS MOORE & GARG ===================== */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-black uppercase text-slate-800">
            Avaliações Moore &amp; Garg (Índice de Esforço)
          </h3>
          <button
            type="button"
            onClick={addMooreGarg}
            className="flex items-center gap-2 bg-[#1E63FF] text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-[#1650cc] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Avaliação Moore &amp;
            Garg
          </button>
        </div>

        {mooreGargEntries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/30 mt-3">
            Nenhuma avaliação Moore &amp; Garg adicionada ainda.
          </p>
        ) : (
          <div className="mt-4">
            {mooreGargEntries.map((entry, idx) => (
              <CollapsibleTool
                key={entry.id}
                title="Moore & Garg"
                badge={entry.operacao || `Avaliação ${idx + 1}`}
                onRemove={() => removeMooreGarg(entry.id)}
              >
                <MooreGargMethod
                  data={entry}
                  onChange={(field, value) =>
                    updateMooreGarg(entry.id, field, value)
                  }
                />
              </CollapsibleTool>
            ))}
          </div>
        )}
      </div>

      {/* ===================== CALCULADORAS SUZANNE RODGERS ===================== */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-black uppercase text-slate-800">
            Avaliações Suzanne Rodgers (Fadiga Muscular)
          </h3>
          <button
            type="button"
            onClick={addRodgers}
            className="flex items-center gap-2 bg-[#1E63FF] text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-[#1650cc] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Avaliação Rodgers
          </button>
        </div>

        {rodgersEntries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/30 mt-3">
            Nenhuma avaliação Rodgers adicionada ainda.
          </p>
        ) : (
          <div className="mt-4">
            {rodgersEntries.map((entry, idx) => (
              <CollapsibleTool
                key={entry.id}
                title="Suzanne Rodgers"
                badge={entry.atividade || `Avaliação ${idx + 1}`}
                onRemove={() => removeRodgers(entry.id)}
              >
                <RodgersMethod
                  data={entry}
                  onChange={(field, value) =>
                    updateRodgers(entry.id, field, value)
                  }
                />
              </CollapsibleTool>
            ))}
          </div>
        )}
      </div>

      {/* ===================== CALCULADORAS NHO 11 (ILUMINAMENTO) ===================== */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-black uppercase text-slate-800">
            Avaliações NHO 11 (Iluminamento — Fundacentro)
          </h3>
          <button
            type="button"
            onClick={addNHO11}
            className="flex items-center gap-2 bg-[#1E63FF] text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-[#1650cc] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Avaliação NHO 11
          </button>
        </div>

        {nho11Entries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/30 mt-3">
            Nenhuma avaliação NHO 11 adicionada ainda.
          </p>
        ) : (
          <div className="mt-4">
            {nho11Entries.map((entry, idx) => (
              <CollapsibleTool
                key={entry.id}
                title="NHO 11 — Iluminamento"
                badge={entry.operacao || `Avaliação ${idx + 1}`}
                onRemove={() => removeNHO11(entry.id)}
              >
                <NHO11Method
                  data={entry}
                  onChange={(field, value) =>
                    updateNHO11(entry.id, field, value)
                  }
                />
              </CollapsibleTool>
            ))}
          </div>
        )}
      </div>

      {/* ===================== BIBLIOTECA DE MÉTODOS GENÉRICOS ===================== */}
      <MethodLibrary
        selectedIds={selectedMethodIds}
        onToggleMethod={handleToggleMethod}
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Painel de Métodos Aplicados
          </span>
          <span className="text-[11px] bg-blue-50 text-[#1E63FF] font-bold px-2 py-0.5 rounded-full border border-blue-100">
            Métodos Selecionados: {selectedMethodIds.length}
          </span>
        </div>

        {selectedMethodIds.length === 0 ? (
          <div className="bg-white border border-slate-200 border-dashed rounded-xl p-8 text-center text-slate-400">
            <span className="text-2xl block mb-2">📋</span>
            <h4 className="text-xs font-bold text-slate-700">
              Nenhuma metodologia selecionada.
            </h4>
            <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-1">
              Selecione uma ou mais metodologias utilizadas durante sua
              avaliação na biblioteca acima.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {selectedMethodIds.map((id) => {
              const methodConfig = ergoMethods.find((m) => m.id === id);
              if (!methodConfig) return null;
              return (
                <MethodCard
                  key={id}
                  method={methodConfig}
                  values={
                    methodsPayload[id] || {
                      result: "",
                      classification: "",
                      interpretation: "",
                      contribution: "",
                      evidences: [],
                    }
                  }
                  onChange={(field, val) =>
                    handleUpdateMethodPayload(id, field, val)
                  }
                  onRemove={() => handleToggleMethod(id)}
                />
              );
            })}
          </div>
        )}
      </div>

      <TechnicalSummary
        summary={technicalSummary}
        onSummaryChange={setTechnicalSummary}
        influence={influenceState}
        onInfluenceChange={(f: string, v: any) =>
          setInfluenceState((p) => ({ ...p, [f]: v }))
        }
        generalEvidences={generalEvidences}
        onAddEvidence={(name: string) =>
          setGeneralEvidences((p) => [...p, name])
        }
      />
    </div>
  );
};
