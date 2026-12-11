import React, { useState } from "react";
import { ergoMethods, CATEGORIES, Method } from "./methodData";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

interface MethodLibraryProps {
  selectedIds: string[];
  onToggleMethod: (id: string) => void;
}

export const MethodLibrary: React.FC<MethodLibraryProps> = ({
  selectedIds,
  onToggleMethod,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(
    {}
  );

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  // Filtra os métodos dinamicamente pela barra de pesquisa
  const filteredMethods = ergoMethods.filter(
    (m) =>
      m.sigla.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.descricao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Agrupa por categoria
  const grouped: Record<string, Method[]> = {};
  filteredMethods.forEach((m) => {
    if (!grouped[m.categoria]) grouped[m.categoria] = [];
    grouped[m.categoria].push(m);
  });

  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm p-4 mb-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Biblioteca de Métodos
          </h3>
          <p className="text-[11px] text-slate-400">
            Selecione as metodologias utilizadas para fundamentar sua análise.
          </p>
        </div>
        <span className="text-[11px] font-semibold bg-blue-50 text-blue-800 px-2 py-1 rounded border border-blue-100">
          Métodos Selecionados: {selectedIds.length}
        </span>
      </div>

      {/* 🔍 Barra de Pesquisa */}
      <div className="relative mb-4">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          placeholder="Pesquisar metodologia..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-700 rounded p-2 pl-9 text-xs text-slate-800 placeholder-slate-400 transition-all"
        />
      </div>

      {/* 📌 Accordions por Categoria */}
      <div className="space-y-2">
        {Object.entries(CATEGORIES).map(([catKey, catValue]) => {
          const methodsInCat = grouped[catKey] || [];
          if (methodsInCat.length === 0 && searchTerm !== "") return null;

          const isOpen = !!openCategories[catKey];

          return (
            <div
              key={catKey}
              className="border border-slate-100 rounded overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleCategory(catKey)}
                className="w-full bg-slate-50 hover:bg-slate-100 px-3 py-2.5 flex items-center justify-between transition-colors text-left"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span>{catValue.icon}</span>
                  <span>{catValue.label}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    ({methodsInCat.length})
                  </span>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {isOpen && (
                <div className="p-3 bg-white grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-slate-100 transition-all duration-200">
                  {methodsInCat.map((method) => {
                    const isChecked = selectedIds.includes(method.id);
                    return (
                      <label
                        key={method.id}
                        className={`flex items-start gap-3 p-2 rounded border cursor-pointer select-none transition-all ${
                          isChecked
                            ? "border-blue-200 bg-blue-50/40 shadow-inner"
                            : "border-slate-100 hover:border-slate-200 bg-slate-50/20"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleMethod(method.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded text-blue-800 border-slate-300 focus:ring-blue-700"
                        />
                        <div className="text-left">
                          <span className="text-xs font-bold text-slate-800 block">
                            {method.sigla}
                          </span>
                          <span className="text-[10px] text-slate-500 block leading-tight mt-0.5">
                            {method.descricao}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
