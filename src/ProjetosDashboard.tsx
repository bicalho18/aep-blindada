import React, { useMemo, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  Edit3,
  Trash2,
  ArrowRight,
  ArrowLeft,
  X,
  Building2,
  LogOut,
} from "lucide-react";
import {
  Projeto,
  createEmptyProjeto,
  STATUS_PROJETO_OPTIONS,
  getStatusProjetoColor,
} from "./Projetotypes";
import { Empresa } from "./Empresatypes";

// ==========================================================================
// TELA DE PROJETOS — DENTRO DE UMA EMPRESA
// Etapa 3 da arquitetura multi-tenant.
// ==========================================================================

interface ProjetosDashboardProps {
  empresa: Empresa;
  projetos: Projeto[]; // já filtrados para esta empresa
  onAddProjeto: (projeto: Projeto) => void;
  onUpdateProjeto: (projeto: Projeto) => void;
  onDeleteProjeto: (id: string) => void;
  onOpenProjeto: (projeto: Projeto) => void;
  onVoltarEmpresas: () => void;
  onSair: () => void;
}

export const ProjetosDashboard: React.FC<ProjetosDashboardProps> = ({
  empresa,
  projetos,
  onAddProjeto,
  onUpdateProjeto,
  onDeleteProjeto,
  onOpenProjeto,
  onVoltarEmpresas,
  onSair,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProjeto, setEditingProjeto] = useState<Projeto | null>(null);
  const [form, setForm] = useState<Projeto>(createEmptyProjeto(empresa.id));

  const filteredProjetos = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return projetos.filter(
      (p) =>
        p.nome.toLowerCase().includes(q) ||
        p.responsavel.toLowerCase().includes(q) ||
        p.consultor.toLowerCase().includes(q)
    );
  }, [projetos, searchQuery]);

  const handleOpenNewModal = () => {
    setEditingProjeto(null);
    setForm(createEmptyProjeto(empresa.id));
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (projeto: Projeto) => {
    setEditingProjeto(projeto);
    setForm(projeto);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const projetoData: Projeto = {
      ...form,
      nome: form.nome || "Projeto sem nome",
      atualizadoEm: new Date().toISOString(),
    };

    if (editingProjeto) {
      onUpdateProjeto(projetoData);
    } else {
      onAddProjeto(projetoData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (projeto: Projeto) => {
    const confirmado = window.confirm(
      `Excluir o projeto "${projeto.nome}"? Esta ação não pode ser desfeita.`
    );
    if (confirmado) {
      onDeleteProjeto(projeto.id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER — BREADCRUMB DA EMPRESA */}
      <header className="sticky top-0 z-30 bg-[#081D34] border-b border-white/5 shadow-lg shadow-slate-900/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              {empresa.logoUrl ? (
                <img
                  src={empresa.logoUrl}
                  alt={empresa.nomeFantasia}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-4 h-4 text-slate-400" />
              )}
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">
                {empresa.nomeFantasia || empresa.razaoSocial}
              </span>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                Projetos de Ergonomia
              </p>
            </div>
            <button
              onClick={onVoltarEmpresas}
              className="ml-2 text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1"
              title="Voltar aos Clientes"
            >
              <ArrowLeft className="w-3 h-3" /> Clientes
            </button>
          </div>
          <button
            onClick={onSair}
            className="text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1.5"
            title="Sair"
          >
            <LogOut className="w-3.5 h-3.5" /> Sair
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* AÇÕES: BUSCA + NOVO PROJETO */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por nome do projeto, responsável ou consultor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40 focus:border-[#1E63FF] transition-shadow duration-150"
            />
          </div>
          <button
            onClick={handleOpenNewModal}
            className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-center transition-all duration-150 shadow-sm shadow-blue-600/20 hover:shadow-md hover:shadow-blue-600/25"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Novo Projeto
          </button>
        </div>

        {/* GRID DE CARDS DE PROJETOS */}
        {filteredProjetos.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400">
            <FolderKanban className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <h3 className="text-sm font-bold text-slate-700">
              {projetos.length === 0
                ? "Nenhum projeto cadastrado para esta empresa ainda."
                : "Nenhum projeto encontrado para essa busca."}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Clique em "Novo Projeto" para começar a estruturar o trabalho de
              ergonomia aqui.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjetos.map((projeto) => (
              <div
                key={projeto.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:shadow-slate-900/5 transition-all duration-200 flex flex-col hover:-translate-y-0.5"
              >
                <div className="p-4 flex items-start justify-between gap-2 border-b border-slate-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1E63FF] flex items-center justify-center shrink-0">
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 truncate">
                        {projeto.nome}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate">
                        Consultor: {projeto.consultor || "—"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${getStatusProjetoColor(
                      projeto.status
                    )}`}
                  >
                    {projeto.status}
                  </span>
                </div>

                <div className="p-4 grid grid-cols-2 gap-2 text-center text-[10px]">
                  <div className="bg-slate-50 rounded p-2">
                    <span className="font-black text-slate-800 text-sm block">
                      {projeto.qtdPrevistaAEP}
                    </span>
                    <span className="text-slate-400 uppercase font-bold">
                      AEP Previstas
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded p-2">
                    <span className="font-black text-slate-800 text-sm block">
                      {projeto.qtdPrevistaAET}
                    </span>
                    <span className="text-slate-400 uppercase font-bold">
                      AET Previstas
                    </span>
                  </div>
                </div>

                <div className="px-4 pb-3 text-[11px] text-slate-500 space-y-0.5">
                  <p>
                    <span className="font-semibold text-slate-600">
                      Responsável:
                    </span>{" "}
                    {projeto.responsavel || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-600">Prazo:</span>{" "}
                    {projeto.prazo
                      ? new Date(projeto.prazo).toLocaleDateString("pt-BR")
                      : "—"}
                  </p>
                </div>

                <div className="mt-auto border-t border-slate-100 flex divide-x divide-slate-100 text-xs">
                  <button
                    onClick={() => handleOpenEditModal(projeto)}
                    className="flex-1 py-2.5 text-slate-500 hover:bg-slate-50 flex items-center justify-center gap-1.5 font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => handleDelete(projeto)}
                    className="flex-1 py-2.5 text-red-500 hover:bg-red-50 flex items-center justify-center gap-1.5 font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Excluir
                  </button>
                  <button
                    onClick={() => onOpenProjeto(projeto)}
                    className="flex-1 py-2.5 text-[#1E63FF] hover:bg-blue-50 flex items-center justify-center gap-1.5 font-bold transition-colors duration-150"
                  >
                    Abrir <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* MODAL DE CADASTRO / EDIÇÃO DE PROJETO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {editingProjeto ? "Editar Projeto" : "Novo Projeto"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Nome do Projeto *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.nome}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                    className="w-full border rounded p-1.5"
                    placeholder="Ex: Projeto Ergonomia 2026"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Data de Início
                  </label>
                  <input
                    type="date"
                    value={form.data}
                    onChange={(e) => setForm({ ...form, data: e.target.value })}
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Prazo de Conclusão
                  </label>
                  <input
                    type="date"
                    value={form.prazo}
                    onChange={(e) =>
                      setForm({ ...form, prazo: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Responsável
                  </label>
                  <input
                    type="text"
                    value={form.responsavel}
                    onChange={(e) =>
                      setForm({ ...form, responsavel: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Consultor
                  </label>
                  <input
                    type="text"
                    value={form.consultor}
                    onChange={(e) =>
                      setForm({ ...form, consultor: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Qtd. Prevista de AEP
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.qtdPrevistaAEP}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        qtdPrevistaAEP: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Qtd. Prevista de AET
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.qtdPrevistaAET}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        qtdPrevistaAET: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded p-1.5"
                  />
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
                        status: e.target.value as Projeto["status"],
                      })
                    }
                    className="w-full border rounded p-1.5 bg-white"
                  >
                    {STATUS_PROJETO_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Objetivos
                </label>
                <textarea
                  rows={2}
                  value={form.objetivos}
                  onChange={(e) =>
                    setForm({ ...form, objetivos: e.target.value })
                  }
                  className="w-full border rounded p-1.5 resize-none"
                  placeholder="Ex: Mapear e mitigar riscos ergonômicos em todos os setores produtivos."
                />
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Escopo
                </label>
                <textarea
                  rows={2}
                  value={form.escopo}
                  onChange={(e) => setForm({ ...form, escopo: e.target.value })}
                  className="w-full border rounded p-1.5 resize-none"
                  placeholder="Ex: Unidades fabris de Itaúna e Contagem, turnos 1 e 2."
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
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] text-white rounded-lg font-bold transition-colors duration-150 shadow-sm shadow-blue-600/20"
                >
                  Salvar Projeto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjetosDashboard;
