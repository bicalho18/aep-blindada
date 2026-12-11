import React, { useMemo, useState } from "react";
import { Briefcase, Plus, Search, Edit3, Trash2, X, Users } from "lucide-react";
import {
  Cargo,
  createEmptyCargo,
  STATUS_CARGO_OPTIONS,
  getStatusCargoColor,
} from "./Cargotypes";

// ==========================================================================
// ABA DE CARGOS — dentro do workspace de um Projeto.
// Etapa 7 da arquitetura multi-tenant.
// ==========================================================================

interface CargosPanelProps {
  cargos: Cargo[]; // já filtrados para o projeto atual
  onAddCargo: (cargo: Cargo) => void;
  onUpdateCargo: (cargo: Cargo) => void;
  onDeleteCargo: (id: string) => void;
}

export const CargosPanel: React.FC<CargosPanelProps> = ({
  cargos,
  onAddCargo,
  onUpdateCargo,
  onDeleteCargo,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCargo, setEditingCargo] = useState<Cargo | null>(null);
  const [form, setForm] = useState<Cargo>(createEmptyCargo(""));

  const filteredCargos = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return cargos.filter(
      (c) =>
        c.nome.toLowerCase().includes(q) || c.setor.toLowerCase().includes(q)
    );
  }, [cargos, searchQuery]);

  const totalTrabalhadores = useMemo(
    () => cargos.reduce((sum, c) => sum + (c.quantidadeTrabalhadores || 0), 0),
    [cargos]
  );

  const handleOpenNewModal = () => {
    setEditingCargo(null);
    setForm(createEmptyCargo(""));
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cargo: Cargo) => {
    setEditingCargo(cargo);
    setForm(cargo);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cargoData: Cargo = {
      ...form,
      nome: form.nome || "Cargo sem nome",
      atualizadoEm: new Date().toISOString(),
    };

    if (editingCargo) {
      onUpdateCargo(cargoData);
    } else {
      onAddCargo(cargoData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (cargo: Cargo) => {
    const confirmado = window.confirm(
      `Excluir o cargo "${cargo.nome}"? Esta ação não pode ser desfeita.`
    );
    if (confirmado) onDeleteCargo(cargo.id);
  };

  return (
    <div className="space-y-6">
      {/* RESUMO RÁPIDO */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="bg-blue-50 text-[#1E63FF] p-2.5 rounded-lg">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 block">
              {cargos.length}
            </span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">
              Cargos Cadastrados
            </span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 block">
              {totalTrabalhadores}
            </span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">
              Trabalhadores Expostos (total)
            </span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="bg-green-50 text-green-700 p-2.5 rounded-lg">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 block">
              {cargos.filter((c) => c.status === "Avaliado").length} /{" "}
              {cargos.length}
            </span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">
              Cargos Avaliados
            </span>
          </div>
        </div>
      </div>

      {/* AÇÕES */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Pesquisar por nome do cargo ou setor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40"
          />
        </div>
        <button
          onClick={handleOpenNewModal}
          className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-center transition-colors"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Cadastrar Cargo
        </button>
      </div>

      {/* LISTA DE CARGOS */}
      {filteredCargos.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400">
          <Briefcase className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <h3 className="text-sm font-bold text-slate-700">
            {cargos.length === 0
              ? "Nenhum cargo cadastrado neste projeto ainda."
              : "Nenhum cargo encontrado para essa busca."}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Cadastre os cargos antes de iniciar as AEPs — isso organiza o escopo
            do projeto.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCargos.map((cargo) => (
            <div
              key={cargo.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-lg hover:shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="p-4 flex items-start justify-between gap-2 border-b border-slate-100">
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-slate-900 truncate">
                    {cargo.nome}
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate">
                    {cargo.setor || "Setor não informado"}
                  </p>
                </div>
                <span
                  className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${getStatusCargoColor(
                    cargo.status
                  )}`}
                >
                  {cargo.status}
                </span>
              </div>

              <div className="p-4 text-[11px] text-slate-600 space-y-1.5 flex-1">
                <p>
                  <span className="font-semibold text-slate-500">
                    Trabalhadores expostos:
                  </span>{" "}
                  {cargo.quantidadeTrabalhadores}
                </p>
                {cargo.descricaoTarefa && (
                  <p className="line-clamp-3">
                    <span className="font-semibold text-slate-500">
                      Tarefa:
                    </span>{" "}
                    {cargo.descricaoTarefa}
                  </p>
                )}
              </div>

              <div className="mt-auto border-t border-slate-100 flex divide-x divide-slate-100 text-xs">
                <button
                  onClick={() => handleOpenEditModal(cargo)}
                  className="flex-1 py-2.5 text-slate-500 hover:bg-slate-50 flex items-center justify-center gap-1.5 font-semibold"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => handleDelete(cargo)}
                  className="flex-1 py-2.5 text-red-500 hover:bg-red-50 flex items-center justify-center gap-1.5 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE CADASTRO / EDIÇÃO DE CARGO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {editingCargo ? "Editar Cargo" : "Cadastrar Novo Cargo"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Nome do Cargo *
                </label>
                <input
                  required
                  type="text"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full border rounded p-1.5"
                  placeholder="Ex: Operador de Triagem Primária"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Setor
                  </label>
                  <input
                    type="text"
                    value={form.setor}
                    onChange={(e) =>
                      setForm({ ...form, setor: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Trabalhadores Expostos
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.quantidadeTrabalhadores}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        quantidadeTrabalhadores: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as Cargo["status"],
                    })
                  }
                  className="w-full border rounded p-1.5 bg-white"
                >
                  {STATUS_CARGO_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Descrição da Tarefa
                </label>
                <textarea
                  rows={3}
                  value={form.descricaoTarefa}
                  onChange={(e) =>
                    setForm({ ...form, descricaoTarefa: e.target.value })
                  }
                  className="w-full border rounded p-1.5 resize-none"
                  placeholder="O que o trabalhador faz nesse cargo, no dia a dia..."
                />
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Observações
                </label>
                <textarea
                  rows={2}
                  value={form.observacoes}
                  onChange={(e) =>
                    setForm({ ...form, observacoes: e.target.value })
                  }
                  className="w-full border rounded p-1.5 resize-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#1E63FF] text-white rounded-lg font-bold"
                >
                  Salvar Cargo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CargosPanel;
