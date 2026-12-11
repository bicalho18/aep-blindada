import React, { useMemo, useState } from "react";
import {
  Building2,
  Plus,
  Search,
  Edit3,
  Trash2,
  ArrowRight,
  X,
  ImageIcon,
  ClipboardList,
  FileText,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import {
  Empresa,
  createEmptyEmpresa,
  STATUS_EMPRESA_OPTIONS,
  getStatusEmpresaColor,
} from "./Empresatypes";
import { LOGO_FUNDO_ESCURO } from "./brandAssets";

// ==========================================================================
// DASHBOARD PRINCIPAL — GESTÃO DE CLIENTES (EMPRESAS) DO ERGONOMISTA
// Etapa 2 da arquitetura multi-tenant.
// ==========================================================================

interface EmpresasDashboardProps {
  empresas: Empresa[];
  ergonomistaNome: string;
  plano: "starter" | "professional" | "enterprise";
  isAdmin: boolean;
  onAddEmpresa: (empresa: Empresa) => void;
  onUpdateEmpresa: (empresa: Empresa) => void;
  onDeleteEmpresa: (id: string) => void;
  onOpenEmpresa: (empresa: Empresa) => void;
  onSair: () => void;
  onAbrirPainelAdmin: () => void;
}

const LIMITES_POR_PLANO: Record<string, number> = {
  starter: 5,
  professional: Infinity,
  enterprise: Infinity,
};

export const EmpresasDashboard: React.FC<EmpresasDashboardProps> = ({
  empresas,
  ergonomistaNome,
  plano,
  isAdmin,
  onAddEmpresa,
  onUpdateEmpresa,
  onDeleteEmpresa,
  onOpenEmpresa,
  onSair,
  onAbrirPainelAdmin,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmpresa, setEditingEmpresa] = useState<Empresa | null>(null);
  const [form, setForm] = useState<Empresa>(createEmptyEmpresa());

  const limiteEmpresas = isAdmin ? Infinity : LIMITES_POR_PLANO[plano] ?? 5;
  const atingiuLimite = empresas.length >= limiteEmpresas;

  const filteredEmpresas = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return empresas.filter(
      (emp) =>
        emp.nomeFantasia.toLowerCase().includes(q) ||
        emp.razaoSocial.toLowerCase().includes(q) ||
        emp.cidade.toLowerCase().includes(q) ||
        emp.responsavel.toLowerCase().includes(q)
    );
  }, [empresas, searchQuery]);

  const handleOpenNewModal = () => {
    if (atingiuLimite) return;
    setEditingEmpresa(null);
    setForm(createEmptyEmpresa());
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (empresa: Empresa) => {
    setEditingEmpresa(empresa);
    setForm(empresa);
    setIsModalOpen(true);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setForm((prev) => ({ ...prev, logoUrl: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const empresaData: Empresa = {
      ...form,
      nomeFantasia: form.nomeFantasia || form.razaoSocial || "Empresa sem nome",
      atualizadoEm: new Date().toISOString(),
    };

    if (editingEmpresa) {
      onUpdateEmpresa(empresaData);
    } else {
      onAddEmpresa(empresaData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (empresa: Empresa) => {
    const confirmado = window.confirm(
      `Excluir "${
        empresa.nomeFantasia || empresa.razaoSocial
      }"? Esta ação não pode ser desfeita.`
    );
    if (confirmado) {
      onDeleteEmpresa(empresa.id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER DO DASHBOARD PRINCIPAL */}
      <header className="sticky top-0 z-30 bg-[#081D34] border-b border-white/5 shadow-lg shadow-slate-900/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img
              src={LOGO_FUNDO_ESCURO}
              alt="ErgoSentry GRO"
              className="h-7 w-auto object-contain"
            />
            <span className="w-px h-6 bg-white/10 hidden sm:block" />
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider hidden sm:block">
              Dashboard Principal — Meus Clientes
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300 font-semibold hidden sm:inline">
              Olá, {ergonomistaNome}
            </span>
            <span className="text-[9px] font-bold uppercase px-2 py-1 rounded-full bg-white/10 text-emerald-300 hidden sm:inline">
              {isAdmin ? "Admin" : plano}
            </span>
            {isAdmin && (
              <button
                onClick={onAbrirPainelAdmin}
                className="text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1.5"
                title="Painel Admin"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Painel Admin
              </button>
            )}
            <button
              onClick={onSair}
              className="text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1.5"
              title="Sair"
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* AVISO DE LIMITE DO PLANO */}
        {!isAdmin && atingiuLimite && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">
              <strong>
                Limite de {LIMITES_POR_PLANO[plano]} empresas do plano {plano}{" "}
                atingido.
              </strong>{" "}
              Faça upgrade para o plano Professional ou Enterprise para
              cadastrar empresas ilimitadas.
            </p>
          </div>
        )}

        {/* AÇÕES: BUSCA + NOVA EMPRESA */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por nome, cidade ou responsável..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40 focus:border-[#1E63FF] transition-shadow duration-150"
            />
          </div>
          <button
            onClick={handleOpenNewModal}
            disabled={atingiuLimite}
            title={
              atingiuLimite ? `Limite do plano ${plano} atingido` : undefined
            }
            className="bg-[#1E63FF] hover:bg-[#1650cc] disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-center transition-all duration-150 shadow-sm shadow-blue-600/20 hover:shadow-md hover:shadow-blue-600/25"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Cadastrar Empresa
          </button>
        </div>

        {/* GRID DE CARDS DE EMPRESAS */}
        {filteredEmpresas.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400">
            <Building2 className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <h3 className="text-sm font-bold text-slate-700">
              {empresas.length === 0
                ? "Nenhuma empresa cadastrada ainda."
                : "Nenhuma empresa encontrada para essa busca."}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Clique em "Cadastrar Empresa" para começar a atender seu primeiro
              cliente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEmpresas.map((empresa) => (
              <div
                key={empresa.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:shadow-slate-900/5 transition-all duration-200 flex flex-col hover:-translate-y-0.5"
              >
                <div className="p-4 flex items-start gap-3 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 p-1.5">
                    {empresa.logoUrl ? (
                      <img
                        src={empresa.logoUrl}
                        alt={empresa.nomeFantasia}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Building2 className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-slate-900 truncate">
                      {empresa.nomeFantasia || empresa.razaoSocial}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">
                      {empresa.cidade}
                      {empresa.cidade && empresa.estado ? " - " : ""}
                      {empresa.estado}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      Resp.: {empresa.responsavel || "—"}
                    </p>
                  </div>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${getStatusEmpresaColor(
                      empresa.status
                    )}`}
                  >
                    {empresa.status}
                  </span>
                </div>

                <div className="p-4 grid grid-cols-2 gap-2 text-center text-[10px]">
                  <div className="bg-slate-50 rounded p-2">
                    <span className="font-black text-slate-800 text-sm block">
                      {empresa.quantidadeAEP}
                    </span>
                    <span className="text-slate-400 uppercase font-bold">
                      AEP
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded p-2">
                    <span className="font-black text-slate-800 text-sm block">
                      {empresa.quantidadeAET}
                    </span>
                    <span className="text-slate-400 uppercase font-bold">
                      AET
                    </span>
                  </div>
                </div>

                <div className="px-4 pb-2">
                  <div className="flex justify-between text-[9px] text-slate-400 font-bold uppercase mb-1">
                    <span>Progresso</span>
                    <span>{empresa.progresso}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div
                      className="bg-gradient-to-r from-[#1E63FF] to-[#18C29C] h-1.5 rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, empresa.progresso)
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="px-4 pb-3 text-[9px] text-slate-400">
                  Atualizado em{" "}
                  {new Date(empresa.atualizadoEm).toLocaleDateString("pt-BR")}
                </div>

                <div className="mt-auto border-t border-slate-100 flex divide-x divide-slate-100 text-xs">
                  <button
                    onClick={() => handleOpenEditModal(empresa)}
                    className="flex-1 py-2.5 text-slate-500 hover:bg-slate-50 flex items-center justify-center gap-1.5 font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => handleDelete(empresa)}
                    className="flex-1 py-2.5 text-red-500 hover:bg-red-50 flex items-center justify-center gap-1.5 font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Excluir
                  </button>
                  <button
                    onClick={() => onOpenEmpresa(empresa)}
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

      {/* MODAL DE CADASTRO / EDIÇÃO DE EMPRESA */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {editingEmpresa ? "Editar Empresa" : "Cadastrar Nova Empresa"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-3 flex flex-col items-center gap-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase self-start">
                    Logo
                  </label>
                  {form.logoUrl ? (
                    <div className="w-20 h-20 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center p-2">
                      <img
                        src={form.logoUrl}
                        alt="Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <label className="w-20 h-20 rounded-lg border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:bg-slate-50">
                      <ImageIcon className="w-6 h-6 text-slate-300" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                  {form.logoUrl && (
                    <label className="text-[10px] text-[#1E63FF] font-bold cursor-pointer hover:text-[#1650cc] transition-colors duration-150">
                      Trocar
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Razão Social *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.razaoSocial}
                      onChange={(e) =>
                        setForm({ ...form, razaoSocial: e.target.value })
                      }
                      className="w-full border rounded p-1.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Nome Fantasia
                    </label>
                    <input
                      type="text"
                      value={form.nomeFantasia}
                      onChange={(e) =>
                        setForm({ ...form, nomeFantasia: e.target.value })
                      }
                      className="w-full border rounded p-1.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      CNPJ
                    </label>
                    <input
                      type="text"
                      value={form.cnpj}
                      onChange={(e) =>
                        setForm({ ...form, cnpj: e.target.value })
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
                          status: e.target.value as Empresa["status"],
                        })
                      }
                      className="w-full border rounded p-1.5 bg-white"
                    >
                      {STATUS_EMPRESA_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Endereço
                  </label>
                  <input
                    type="text"
                    value={form.endereco}
                    onChange={(e) =>
                      setForm({ ...form, endereco: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={form.cidade}
                    onChange={(e) =>
                      setForm({ ...form, cidade: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Estado
                  </label>
                  <input
                    type="text"
                    value={form.estado}
                    onChange={(e) =>
                      setForm({ ...form, estado: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                    placeholder="Ex: MG"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Telefone
                  </label>
                  <input
                    type="text"
                    value={form.telefone}
                    onChange={(e) =>
                      setForm({ ...form, telefone: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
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
                    Cargo do Responsável
                  </label>
                  <input
                    type="text"
                    value={form.cargoResponsavel}
                    onChange={(e) =>
                      setForm({ ...form, cargoResponsavel: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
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
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] text-white rounded-lg font-bold transition-colors duration-150 shadow-sm shadow-blue-600/20"
                >
                  Salvar Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmpresasDashboard;
