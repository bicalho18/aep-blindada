import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ShieldCheck,
  Loader2,
  LogOut,
  Clock,
  CheckCircle2,
  Ban,
  Crown,
  Users,
  Search,
  Sparkles,
} from "lucide-react";
import { supabase } from "./supabaseClient";
import { LOGO_FUNDO_ESCURO } from "./brandAssets";

// ==========================================================================
// PAINEL ADMIN — visível só para usuários com role='admin' na tabela
// "profiles". Frentes de controle:
//   1. Visão geral (cards de resumo)
//   2. Cadastros Pendentes — aprova a conta já escolhendo o plano.
//   3. Clientes Ativos — busca, troca o plano, suspende, promove a admin.
//   4. Contas Suspensas — reativa.
//
// Depende das políticas de RLS criadas em sistema_planos_admin.sql +
// correção da função is_admin() (política recursiva corrigida) — sem elas,
// um usuário não-admin não consegue ler as linhas de outros perfis (e é
// assim que deve ser).
// ==========================================================================

type Plano = "starter" | "professional" | "enterprise";
type Role = "admin" | "ergonomista";
type StatusConta = "pendente_aprovacao" | "ativo" | "suspenso";

interface LinhaErgonomista {
  id: string;
  nome: string;
  email: string;
  role: Role;
  plano: Plano;
  statusConta: StatusConta;
  quantidadeEmpresas: number;
  criadoEm: string | null;
}

const PLANOS: Plano[] = ["starter", "professional", "enterprise"];

const PLANO_LABEL: Record<Plano, string> = {
  starter: "Starter",
  professional: "Professional",
  enterprise: "Enterprise",
};

const formatarData = (iso: string | null) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "—";
  }
};

interface AdminPanelProps {
  onVoltar: () => void;
  onSair: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onVoltar, onSair }) => {
  const [linhas, setLinhas] = useState<LinhaErgonomista[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [salvandoId, setSalvandoId] = useState<string | null>(null);
  const [planoEscolhidoPendente, setPlanoEscolhidoPendente] = useState<
    Record<string, Plano>
  >({});
  const [busca, setBusca] = useState("");

  useEffect(() => {
    carregarErgonomistas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const carregarErgonomistas = async () => {
    setCarregando(true);
    setErro("");

    const { data: perfis, error: erroPerfis } = await supabase
      .from("profiles")
      .select("id, nome, email, role, plano, status_conta, criado_em");

    if (erroPerfis) {
      setErro(
        "Não foi possível carregar os usuários. Confirme se o SQL de políticas do admin e de status_conta foi executado no Supabase. Detalhe: " +
          erroPerfis.message
      );
      setCarregando(false);
      return;
    }

    const linhasComContagem = await Promise.all(
      (perfis || []).map(async (perfil: any) => {
        const { count } = await supabase
          .from("empresas")
          .select("id", { count: "exact", head: true })
          .eq("ergonomista_id", perfil.id);
        return {
          id: perfil.id,
          nome: perfil.nome || "(sem nome)",
          email: perfil.email || "",
          role: (perfil.role as Role) || "ergonomista",
          plano: (perfil.plano as Plano) || "starter",
          statusConta: (perfil.status_conta as StatusConta) || "ativo",
          quantidadeEmpresas: count || 0,
          criadoEm: perfil.criado_em || null,
        };
      })
    );

    setLinhas(linhasComContagem);
    setCarregando(false);
  };

  const atualizarPerfil = async (
    id: string,
    campos: Partial<{ plano: Plano; status_conta: StatusConta; role: Role }>
  ) => {
    setSalvandoId(id);
    setLinhas((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              plano: campos.plano ?? l.plano,
              statusConta: campos.status_conta ?? l.statusConta,
              role: campos.role ?? l.role,
            }
          : l
      )
    );
    const { error } = await supabase
      .from("profiles")
      .update(campos)
      .eq("id", id);
    setSalvandoId(null);
    if (error) {
      alert("Erro ao salvar: " + error.message);
      carregarErgonomistas(); // reverte pro estado real do banco
    }
  };

  const handleAprovar = (id: string) => {
    const plano = planoEscolhidoPendente[id] || "starter";
    atualizarPerfil(id, { plano, status_conta: "ativo" });
  };

  const handleSuspender = (id: string) => {
    if (
      window.confirm(
        "Suspender esta conta? A pessoa perde o acesso imediatamente."
      )
    )
      atualizarPerfil(id, { status_conta: "suspenso" });
  };

  const handleReativar = (id: string) => {
    atualizarPerfil(id, { status_conta: "ativo" });
  };

  const handleTrocarPlano = (id: string, plano: Plano) => {
    atualizarPerfil(id, { plano });
  };

  const handleAlternarAdmin = (linha: LinhaErgonomista) => {
    const tornarAdmin = linha.role !== "admin";
    const confirmado = window.confirm(
      tornarAdmin
        ? `Tornar "${linha.nome}" administrador? Essa pessoa passa a ter acesso total ao sistema, inclusive a este Painel Admin.`
        : `Remover privilégios de administrador de "${linha.nome}"?`
    );
    if (confirmado) {
      atualizarPerfil(linha.id, {
        role: tornarAdmin ? "admin" : "ergonomista",
      });
    }
  };

  const pendentes = useMemo(
    () => linhas.filter((l) => l.statusConta === "pendente_aprovacao"),
    [linhas]
  );
  const ativos = useMemo(
    () => linhas.filter((l) => l.statusConta === "ativo"),
    [linhas]
  );
  const suspensos = useMemo(
    () => linhas.filter((l) => l.statusConta === "suspenso"),
    [linhas]
  );

  // ========== VISÃO GERAL (cards de resumo) ==========
  const contagemPorPlano = useMemo(() => {
    const base: Record<Plano, number> = {
      starter: 0,
      professional: 0,
      enterprise: 0,
    };
    linhas.forEach((l) => {
      base[l.plano] = (base[l.plano] || 0) + 1;
    });
    return base;
  }, [linhas]);

  // ========== BUSCA NA LISTA DE CLIENTES ATIVOS ==========
  const ativosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return ativos;
    return ativos.filter(
      (l) =>
        l.nome.toLowerCase().includes(termo) ||
        l.email.toLowerCase().includes(termo) ||
        l.plano.toLowerCase().includes(termo)
    );
  }, [ativos, busca]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-[#081D34] border-b border-white/5 shadow-lg shadow-slate-900/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={LOGO_FUNDO_ESCURO}
              alt="ErgoSentry GRO"
              className="h-7 w-auto object-contain"
            />
            <span className="w-px h-6 bg-white/10 hidden sm:block" />
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider hidden sm:flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Painel
              Admin
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onVoltar}
              className="text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Sistema
            </button>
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {erro && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700">
            {erro}
          </div>
        )}

        {carregando ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-[#1E63FF] animate-spin" />
          </div>
        ) : (
          <>
            {/* ========== VISÃO GERAL ========== */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-[#1E63FF]" />
                <h2 className="text-base font-bold text-slate-900">
                  Visão Geral
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#081D34] to-[#1E63FF] flex items-center justify-center mb-2.5">
                    <Users className="w-4.5 h-4.5 text-white" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 leading-none">
                    {linhas.length}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wide mt-1">
                    Total de Contas
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center mb-2.5">
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 leading-none">
                    {ativos.length}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wide mt-1">
                    Ativos
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center mb-2.5">
                    <Clock className="w-4.5 h-4.5 text-amber-500" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 leading-none">
                    {pendentes.length}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wide mt-1">
                    Pendentes
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center mb-2.5">
                    <Ban className="w-4.5 h-4.5 text-red-500" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 leading-none">
                    {suspensos.length}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wide mt-1">
                    Suspensos
                  </p>
                </div>
              </div>

              {/* Distribuição por plano */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wide mb-3">
                  Distribuição por Plano
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {PLANOS.map((p) => (
                    <div
                      key={p}
                      className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center"
                    >
                      <p className="text-lg font-black text-[#1E63FF] leading-none">
                        {contagemPorPlano[p]}
                      </p>
                      <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wide mt-1">
                        {PLANO_LABEL[p]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ========== CADASTROS PENDENTES ========== */}
            <section>
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-amber-500" />
                <h2 className="text-base font-bold text-slate-900">
                  Cadastros Pendentes
                </h2>
                {pendentes.length > 0 && (
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                    {pendentes.length}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Contas novas ficam travadas até você escolher o plano e aprovar.
              </p>

              {pendentes.length === 0 ? (
                <p className="text-xs text-slate-400 italic bg-white border border-dashed border-slate-200 rounded-xl p-4">
                  Nenhum cadastro esperando aprovação.
                </p>
              ) : (
                <div className="bg-white border border-amber-200 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100">
                  {pendentes.map((linha) => (
                    <div
                      key={linha.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">
                          {linha.nome}
                        </p>
                        <p className="text-xs text-slate-500">{linha.email}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Cadastro em {formatarData(linha.criadoEm)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={planoEscolhidoPendente[linha.id] || "starter"}
                          onChange={(e) =>
                            setPlanoEscolhidoPendente((prev) => ({
                              ...prev,
                              [linha.id]: e.target.value as Plano,
                            }))
                          }
                          className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white capitalize"
                        >
                          {PLANOS.map((p) => (
                            <option key={p} value={p} className="capitalize">
                              {PLANO_LABEL[p]}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleAprovar(linha.id)}
                          disabled={salvandoId === linha.id}
                          className="bg-[#18C29C] hover:bg-[#14a888] disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150"
                        >
                          {salvandoId === linha.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          Aprovar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ========== CLIENTES ATIVOS ========== */}
            <section>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Clientes Ativos
                  </h2>
                  <p className="text-xs text-slate-500">
                    {ativosFiltrados.length} de {ativos.length} conta(s) com
                    acesso liberado.
                  </p>
                </div>

                <div className="relative sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar por nome, e-mail ou plano..."
                    className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40"
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm mt-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="text-left font-bold text-slate-500 uppercase text-[10px] px-4 py-3">
                        Nome
                      </th>
                      <th className="text-left font-bold text-slate-500 uppercase text-[10px] px-4 py-3">
                        Papel
                      </th>
                      <th className="text-left font-bold text-slate-500 uppercase text-[10px] px-4 py-3">
                        Empresas
                      </th>
                      <th className="text-left font-bold text-slate-500 uppercase text-[10px] px-4 py-3">
                        Cadastro
                      </th>
                      <th className="text-left font-bold text-slate-500 uppercase text-[10px] px-4 py-3">
                        Plano
                      </th>
                      <th className="text-left font-bold text-slate-500 uppercase text-[10px] px-4 py-3">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ativosFiltrados.map((linha) => (
                      <tr
                        key={linha.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-800">
                            {linha.nome}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {linha.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              linha.role === "admin"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {linha.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {linha.quantidadeEmpresas}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {formatarData(linha.criadoEm)}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={linha.plano}
                            onChange={(e) =>
                              handleTrocarPlano(
                                linha.id,
                                e.target.value as Plano
                              )
                            }
                            disabled={
                              linha.role === "admin" || salvandoId === linha.id
                            }
                            className="border border-slate-200 rounded-lg px-2 py-1 text-xs bg-white capitalize disabled:opacity-50"
                          >
                            {PLANOS.map((p) => (
                              <option key={p} value={p} className="capitalize">
                                {PLANO_LABEL[p]}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleAlternarAdmin(linha)}
                              disabled={salvandoId === linha.id}
                              title={
                                linha.role === "admin"
                                  ? "Remover admin"
                                  : "Tornar admin"
                              }
                              className={`p-1.5 rounded-lg transition-colors duration-150 ${
                                linha.role === "admin"
                                  ? "text-emerald-600 hover:bg-emerald-50"
                                  : "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"
                              }`}
                            >
                              <Crown className="w-3.5 h-3.5" />
                            </button>
                            {linha.role !== "admin" && (
                              <button
                                onClick={() => handleSuspender(linha.id)}
                                disabled={salvandoId === linha.id}
                                title="Suspender conta"
                                className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase text-red-600 hover:text-white hover:bg-red-600 border border-red-200 hover:border-red-600 rounded-lg transition-colors duration-150"
                              >
                                <Ban className="w-3 h-3" />
                                Suspender
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {ativosFiltrados.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-slate-400"
                        >
                          {ativos.length === 0
                            ? "Nenhum cliente ativo ainda."
                            : "Nenhum resultado para essa busca."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ========== CONTAS SUSPENSAS ========== */}
            {suspensos.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-1">
                  <Ban className="w-4 h-4 text-red-500" />
                  <h2 className="text-base font-bold text-slate-900">
                    Contas Suspensas
                  </h2>
                  <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                    {suspensos.length}
                  </span>
                </div>
                <div className="bg-white border border-red-200 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100 mt-3">
                  {suspensos.map((linha) => (
                    <div
                      key={linha.id}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">
                          {linha.nome}
                        </p>
                        <p className="text-xs text-slate-500">{linha.email}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Cadastro em {formatarData(linha.criadoEm)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleReativar(linha.id)}
                        disabled={salvandoId === linha.id}
                        className="bg-[#1E63FF] hover:bg-[#1650cc] disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-colors duration-150"
                      >
                        Reativar
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
