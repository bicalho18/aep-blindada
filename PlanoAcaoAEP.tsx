import React, { useMemo, useState } from "react";
import {
  Plus,
  Sparkles,
  X,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
} from "lucide-react";
import type { AEPEntry } from "./App";
import { AEPConcluida } from "./AEPConcluidatypes";
import { MACRO_AREAS } from "./Macroareas";
import {
  AcaoAEP,
  StatusAcaoAEP,
  PrioridadeAcaoAEP,
  PRIORIDADE_ACAO_AEP_OPTIONS,
  STATUS_ACAO_AEP_OPTIONS,
  createEmptyAcaoAEP,
  calcularStatusEfetivoAcaoAEP,
} from "./PlanoAcaotypes";
import {
  NivelRisco,
  ORDEM_NIVEIS_RISCO,
  PRIORIDADE_POR_NIVEL,
  getRiskColor,
  migrarNivelAntigo,
} from "./matrizRiscoAEP";

// ==========================================================================
// PLANO DE AÇÃO DA AEP — por projeto, separado do Plano de Ação Psicossocial
// (que já existe em Gestão Psicossocial). Ações nascem de duas formas:
// sugeridas automaticamente a partir dos Perigos que exigem plano de ação
// (Alto, Muito Alto e Crítico) das AEPs concluídas, ou criadas manualmente. Também alimenta a seção "Plano de
// Ação Corporativo" do Laudo da Empresa (ver LaudoEmpresa.tsx).
// ==========================================================================

interface PlanoAcaoAEPProps {
  projetoId: string;
  aepsConcluidas: AEPConcluida[];
  acoes: AcaoAEP[];
  setAcoes: (acoes: AcaoAEP[]) => void;
  onVisualizarAEP: (aepId: string) => void;
}

const PRIORIDADE_LABEL: Record<PrioridadeAcaoAEP, string> = {
  critica: "Crítica",
  alta: "Alta",
  media: "Média",
  baixa: "Baixa",
};

const PRIORIDADE_COLOR: Record<PrioridadeAcaoAEP, string> = {
  critica: "bg-red-100 text-red-700",
  alta: "bg-orange-100 text-orange-700",
  media: "bg-amber-100 text-amber-700",
  baixa: "bg-slate-100 text-slate-600",
};

const STATUS_LABEL: Record<StatusAcaoAEP, string> = {
  pendente: "Pendente",
  em_andamento: "Em Andamento",
  concluido: "Concluído",
  atrasado: "Atrasado",
};

const STATUS_COLOR: Record<StatusAcaoAEP, string> = {
  pendente: "bg-slate-100 text-slate-600",
  em_andamento: "bg-blue-100 text-[#1E63FF]",
  concluido: "bg-emerald-100 text-emerald-700",
  atrasado: "bg-red-100 text-red-700",
};

// Nível de risco → prioridade inicial da ação. Segue o encaminhamento da
// matriz de 5 níveis:
//   Crítico    → ação imediata            → "Crítica"
//   Muito Alto → plano de ação prioritário → "Alta"
//   Alto       → plano com prazo definido  → "Média"
//   Médio/Baixo não geram ação corretiva em regra (só registro de manutenção
//   das medidas existentes); se alguém criar ação para eles, entra "Baixa".
// É só o ponto de partida: o ergonomista ajusta na própria ação.
const RISCO_PARA_PRIORIDADE: Record<NivelRisco, PrioridadeAcaoAEP> = {
  Crítico: "critica",
  "Muito Alto": "alta",
  Alto: "media",
  Médio: "baixa",
  Baixo: "baixa",
};

// Níveis que exigem plano de ação — a fonte da regra é a própria matriz.
const NIVEIS_QUE_EXIGEM_ACAO = ORDEM_NIVEIS_RISCO.filter(
  (n) => PRIORIDADE_POR_NIVEL[n].exigePlanoAcao
);

export const PlanoAcaoAEP: React.FC<PlanoAcaoAEPProps> = ({
  projetoId,
  aepsConcluidas,
  acoes,
  setAcoes,
  onVisualizarAEP,
}) => {
  const [modalGerarAberto, setModalGerarAberto] = useState(false);
  const [modalManualAberto, setModalManualAberto] = useState(false);
  const [acaoExpandidaId, setAcaoExpandidaId] = useState<string | null>(null);
  const [filtroStatus, setFiltroStatus] = useState<"todos" | StatusAcaoAEP>(
    "todos"
  );
  const [busca, setBusca] = useState("");
  const [filtroPrioridade, setFiltroPrioridade] = useState<
    "todas" | PrioridadeAcaoAEP
  >("todas");
  const [filtroArea, setFiltroArea] = useState<"todas" | string>("todas");
  const [novoComentario, setNovoComentario] = useState("");

  // ========== SUGESTÕES A PARTIR DOS PERIGOS (Alto ou acima, sem ação vinculada) ==========
  // riskLevel normalizado: perigos antigos gravados como "Moderado" viram
  // "Médio", e o resto do componente só lida com os 5 níveis novos.
  const todosPerigos = useMemo(
    () =>
      aepsConcluidas.flatMap((a) =>
        a.entries.map((p: AEPEntry) => ({
          ...p,
          nivel: migrarNivelAntigo(p.riskLevel as string),
        }))
      ),
    [aepsConcluidas]
  );

  // Mapa perigoId -> AEPConcluida.id, pra linkar cada ação de volta à AEP
  // de origem (botão "Ver AEP" na lista).
  const aepIdPorPerigoId = useMemo(() => {
    const mapa = new Map<string, string>();
    aepsConcluidas.forEach((a) => {
      a.entries.forEach((p) => mapa.set(p.id, a.id));
    });
    return mapa;
  }, [aepsConcluidas]);

  const perigosSemAcao = useMemo(() => {
    const idsComAcao = new Set(acoes.map((a) => a.perigoId).filter(Boolean));
    return (
      todosPerigos
        .filter(
          (p) => NIVEIS_QUE_EXIGEM_ACAO.includes(p.nivel) && !idsComAcao.has(p.id)
        )
        // Mais grave primeiro; no mesmo nível, mais trabalhadores expostos
        // primeiro — o número de expostos é critério para AUMENTAR a
        // prioridade (NR-1, subitem 1.5.5.2.1.1).
        .sort(
          (a, b) =>
            ORDEM_NIVEIS_RISCO.indexOf(b.nivel) -
              ORDEM_NIVEIS_RISCO.indexOf(a.nivel) ||
            (b.exposedCount || 0) - (a.exposedCount || 0)
        )
    );
  }, [todosPerigos, acoes]);

  const [selecionadosGerar, setSelecionadosGerar] = useState<Set<string>>(
    new Set()
  );

  const handleAbrirGerar = () => {
    setSelecionadosGerar(new Set(perigosSemAcao.map((p) => p.id)));
    setModalGerarAberto(true);
  };

  const toggleSelecionadoGerar = (id: string) => {
    setSelecionadosGerar((prev) => {
      const novo = new Set(prev);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  };

  const handleConfirmarGeracao = () => {
    const novasAcoes = perigosSemAcao
      .filter((p) => selecionadosGerar.has(p.id))
      .map((p) =>
        createEmptyAcaoAEP(projetoId, {
          problema: p.perigoCodigo ? `${p.perigoCodigo} — ${p.hazard}` : p.hazard,
          macroAreaId: p.macroAreaId,
          perigoId: p.id,
          prioridade: RISCO_PARA_PRIORIDADE[p.nivel],
        })
      );
    setAcoes([...novasAcoes, ...acoes]);
    setModalGerarAberto(false);
  };

  // ========== CRIAÇÃO MANUAL ==========
  const [formProblema, setFormProblema] = useState("");
  const [formAcao, setFormAcao] = useState("");
  const [formResponsavel, setFormResponsavel] = useState("");
  const [formPrioridade, setFormPrioridade] =
    useState<PrioridadeAcaoAEP>("media");
  const [formPrazo, setFormPrazo] = useState(() =>
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );

  const handleAbrirManual = () => {
    setFormProblema("");
    setFormAcao("");
    setFormResponsavel("");
    setFormPrioridade("media");
    setFormPrazo(
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    );
    setModalManualAberto(true);
  };

  const handleSalvarManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProblema.trim() || !formAcao.trim()) return;
    const nova = createEmptyAcaoAEP(projetoId, {
      problema: formProblema,
      prioridade: formPrioridade,
    });
    nova.acao = formAcao;
    nova.responsavel = formResponsavel;
    nova.prazo = formPrazo;
    setAcoes([nova, ...acoes]);
    setModalManualAberto(false);
  };

  // ========== ATUALIZAÇÃO DE AÇÕES EXISTENTES ==========
  const atualizarAcao = (
    id: string,
    campos: Partial<AcaoAEP>,
    comentario?: string,
    tipoEvento: "status_mudanca" | "comentario" = "comentario"
  ) => {
    setAcoes(
      acoes.map((a) => {
        if (a.id !== id) return a;
        const agora = new Date().toISOString();
        const historico = comentario
          ? [
              ...a.historico,
              {
                id: crypto.randomUUID(),
                data: agora,
                tipo: tipoEvento,
                usuario: "Você",
                descricao: comentario,
              },
            ]
          : a.historico;
        return { ...a, ...campos, atualizadoEm: agora, historico };
      })
    );
  };

  const handleMudarStatus = (acao: AcaoAEP, novoStatus: StatusAcaoAEP) => {
    atualizarAcao(
      acao.id,
      { status: novoStatus },
      `Status alterado para "${STATUS_LABEL[novoStatus]}".`,
      "status_mudanca"
    );
  };

  const handleAdicionarComentario = (acaoId: string) => {
    if (!novoComentario.trim()) return;
    atualizarAcao(acaoId, {}, novoComentario, "comentario");
    setNovoComentario("");
  };

  // ========== LISTAGEM E FILTROS ==========
  const acoesComStatusEfetivo = useMemo(
    () =>
      acoes.map((a) => ({
        ...a,
        statusEfetivo: calcularStatusEfetivoAcaoAEP(a),
        origemAepId: a.perigoId ? aepIdPorPerigoId.get(a.perigoId) : undefined,
      })),
    [acoes, aepIdPorPerigoId]
  );

  const acoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return acoesComStatusEfetivo
      .filter(
        (a) => filtroStatus === "todos" || a.statusEfetivo === filtroStatus
      )
      .filter(
        (a) => filtroPrioridade === "todas" || a.prioridade === filtroPrioridade
      )
      .filter((a) => filtroArea === "todas" || a.macroAreaId === filtroArea)
      .filter(
        (a) =>
          !termo ||
          a.problema.toLowerCase().includes(termo) ||
          a.acao.toLowerCase().includes(termo) ||
          a.responsavel.toLowerCase().includes(termo)
      )
      .sort((a, b) => (a.prazo || "").localeCompare(b.prazo || ""));
  }, [
    acoesComStatusEfetivo,
    filtroStatus,
    filtroPrioridade,
    filtroArea,
    busca,
  ]);

  const contagem = useMemo(() => {
    const base: Record<string, number> = {
      pendente: 0,
      em_andamento: 0,
      concluido: 0,
      atrasado: 0,
    };
    acoesComStatusEfetivo.forEach((a) => {
      base[a.statusEfetivo] = (base[a.statusEfetivo] || 0) + 1;
    });
    return base;
  }, [acoesComStatusEfetivo]);

  return (
    <div className="max-w-6xl space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Plano de Ação</h1>
          <p className="text-sm text-slate-500">
            Ações de controle para os riscos identificados nas AEPs concluídas
            deste projeto.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleAbrirGerar}
            disabled={perigosSemAcao.length === 0}
            title={
              perigosSemAcao.length === 0
                ? "Nenhum perigo de nível Alto ou superior sem ação vinculada"
                : undefined
            }
            className="bg-white border border-[#1E63FF] text-[#1E63FF] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150"
          >
            <Sparkles className="w-3.5 h-3.5" /> Gerar Sugestões (
            {perigosSemAcao.length})
          </button>
          <button
            onClick={handleAbrirManual}
            className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150"
          >
            <Plus className="w-3.5 h-3.5" /> Nova Ação
          </button>
        </div>
      </div>

      {/* CARDS DE RESUMO / FILTRO POR STATUS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            {
              id: "todos",
              label: "Todas",
              valor: acoes.length,
              cor: "text-slate-800",
            },
            {
              id: "pendente",
              label: "Pendentes",
              valor: contagem.pendente,
              cor: "text-slate-600",
            },
            {
              id: "em_andamento",
              label: "Em Andamento",
              valor: contagem.em_andamento,
              cor: "text-[#1E63FF]",
            },
            {
              id: "atrasado",
              label: "Atrasadas",
              valor: contagem.atrasado,
              cor: "text-red-600",
            },
          ] as const
        ).map((card) => (
          <button
            key={card.id}
            onClick={() => setFiltroStatus(card.id as any)}
            className={`bg-white border rounded-xl p-3 text-left transition-all duration-150 ${
              filtroStatus === card.id
                ? "border-[#1E63FF] ring-1 ring-[#1E63FF]/30"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className={`text-xl font-black block ${card.cor}`}>
              {card.valor}
            </span>
            <span className="text-[10px] font-bold uppercase text-slate-400">
              {card.label}
            </span>
          </button>
        ))}
      </div>

      {/* BARRA DE BUSCA E FILTROS FINOS (prioridade / área) */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por problema, ação ou responsável..."
            className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40"
          />
        </div>
        <select
          value={filtroPrioridade}
          onChange={(e) => setFiltroPrioridade(e.target.value as any)}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs"
        >
          <option value="todas">Todas as prioridades</option>
          {PRIORIDADE_ACAO_AEP_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {PRIORIDADE_LABEL[p]}
            </option>
          ))}
        </select>
        <select
          value={filtroArea}
          onChange={(e) => setFiltroArea(e.target.value)}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs"
        >
          <option value="todas">Todas as áreas</option>
          {Object.values(MACRO_AREAS).map((area) => (
            <option key={area.id} value={area.id}>
              {area.title}
            </option>
          ))}
        </select>
      </div>

      {/* LISTA DE AÇÕES — LINHAS COMPACTAS (uma por ação, expande ao clicar) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
        {acoesFiltradas.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-600 font-semibold">
              {acoes.length === 0
                ? "Nenhuma ação criada ainda."
                : "Nenhuma ação nesse filtro."}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Use "Gerar Sugestões" para partir dos riscos já identificados, ou
              crie uma ação manualmente.
            </p>
          </div>
        ) : (
          <>
            {/* cabeçalho da "tabela" (só telas maiores) */}
            <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-50 text-[9px] font-bold uppercase text-slate-400">
              <span className="w-20 shrink-0">Prioridade</span>
              <span className="flex-1">Problema</span>
              <span className="w-32 shrink-0">Responsável</span>
              <span className="w-20 shrink-0">Prazo</span>
              <span className="w-24 shrink-0">Status</span>
              <span className="w-16 shrink-0"></span>
              <span className="w-4 shrink-0"></span>
            </div>
            {acoesFiltradas.map((acao) => {
              const expandida = acaoExpandidaId === acao.id;
              const area = acao.macroAreaId
                ? MACRO_AREAS[acao.macroAreaId as keyof typeof MACRO_AREAS]
                : undefined;
              return (
                <div key={acao.id}>
                  <button
                    onClick={() =>
                      setAcaoExpandidaId(expandida ? null : acao.id)
                    }
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50/60 transition-colors duration-150"
                  >
                    <span
                      className={`w-20 shrink-0 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full text-center ${
                        PRIORIDADE_COLOR[acao.prioridade]
                      }`}
                    >
                      {PRIORIDADE_LABEL[acao.prioridade]}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs font-semibold text-slate-900 truncate">
                        {acao.problema}
                      </span>
                      {area && (
                        <span className="text-[9px] text-slate-400">
                          {area.title}
                        </span>
                      )}
                    </span>
                    <span className="w-32 shrink-0 text-[10px] text-slate-500 truncate">
                      {acao.responsavel || "—"}
                    </span>
                    <span className="w-20 shrink-0 text-[10px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 shrink-0" />
                      {acao.prazo
                        ? new Date(acao.prazo).toLocaleDateString("pt-BR")
                        : "—"}
                    </span>
                    <span
                      className={`w-24 shrink-0 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full text-center flex items-center justify-center gap-1 ${
                        STATUS_COLOR[acao.statusEfetivo]
                      }`}
                    >
                      {acao.statusEfetivo === "concluido" && (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      {acao.statusEfetivo === "atrasado" && (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                      {STATUS_LABEL[acao.statusEfetivo]}
                    </span>
                    <span className="w-16 shrink-0 text-right">
                      {acao.origemAepId && (
                        <span
                          role="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onVisualizarAEP(acao.origemAepId!);
                          }}
                          className="text-[9px] font-bold text-[#1E63FF] hover:text-[#1650cc] underline"
                        >
                          Ver AEP
                        </span>
                      )}
                    </span>
                    {expandida ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {expandida && (
                    <div className="border-t border-slate-100 p-4 space-y-3 bg-slate-50/40">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="font-bold text-slate-500 uppercase block mb-1">
                            Ação a ser tomada
                          </label>
                          <textarea
                            value={acao.acao}
                            onChange={(e) =>
                              atualizarAcao(acao.id, { acao: e.target.value })
                            }
                            rows={2}
                            className="w-full border border-slate-200 rounded p-2 bg-white resize-none"
                            placeholder="Ex: Instalar bancada com regulagem de altura..."
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-slate-500 uppercase block mb-1">
                              Responsável
                            </label>
                            <input
                              type="text"
                              value={acao.responsavel}
                              onChange={(e) =>
                                atualizarAcao(acao.id, {
                                  responsavel: e.target.value,
                                })
                              }
                              className="w-full border border-slate-200 rounded p-2 bg-white"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-500 uppercase block mb-1">
                              Prazo
                            </label>
                            <input
                              type="date"
                              value={acao.prazo}
                              onChange={(e) =>
                                atualizarAcao(acao.id, {
                                  prazo: e.target.value,
                                })
                              }
                              className="w-full border border-slate-200 rounded p-2 bg-white"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-500 uppercase block mb-1">
                              Prioridade
                            </label>
                            <select
                              value={acao.prioridade}
                              onChange={(e) =>
                                atualizarAcao(acao.id, {
                                  prioridade: e.target
                                    .value as PrioridadeAcaoAEP,
                                })
                              }
                              className="w-full border border-slate-200 rounded p-2 bg-white"
                            >
                              {PRIORIDADE_ACAO_AEP_OPTIONS.map((p) => (
                                <option key={p} value={p}>
                                  {PRIORIDADE_LABEL[p]}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="font-bold text-slate-500 uppercase block mb-1">
                              Status
                            </label>
                            <select
                              value={acao.status}
                              onChange={(e) =>
                                handleMudarStatus(
                                  acao,
                                  e.target.value as StatusAcaoAEP
                                )
                              }
                              className="w-full border border-slate-200 rounded p-2 bg-white"
                            >
                              {STATUS_ACAO_AEP_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {STATUS_LABEL[s]}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* HISTÓRICO */}
                      <div className="pt-2 border-t border-slate-200">
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                          Histórico
                        </p>
                        <ul className="space-y-1 max-h-32 overflow-y-auto text-[11px]">
                          {acao.historico
                            .slice()
                            .reverse()
                            .map((ev) => (
                              <li key={ev.id} className="text-slate-600">
                                <span className="text-slate-400">
                                  {new Date(ev.data).toLocaleDateString(
                                    "pt-BR"
                                  )}
                                  :
                                </span>{" "}
                                {ev.descricao}
                              </li>
                            ))}
                        </ul>
                        <div className="flex items-center gap-2 mt-2">
                          <input
                            type="text"
                            value={
                              acaoExpandidaId === acao.id ? novoComentario : ""
                            }
                            onChange={(e) => setNovoComentario(e.target.value)}
                            placeholder="Adicionar comentário..."
                            className="flex-1 border border-slate-200 rounded p-1.5 text-[11px] bg-white"
                          />
                          <button
                            onClick={() => handleAdicionarComentario(acao.id)}
                            className="text-[10px] font-bold text-[#1E63FF] hover:text-[#1650cc] uppercase shrink-0"
                          >
                            Adicionar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* MODAL — GERAR SUGESTÕES A PARTIR DOS PERIGOS */}
      {modalGerarAberto && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" /> Gerar Ações
                  a partir dos Perigos
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Perigos de nível Alto, Muito Alto ou Crítico, ainda sem ação
                  vinculada — do mais grave para o menos grave.
                </p>
              </div>
              <button
                onClick={() => setModalGerarAberto(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-xs">
              {perigosSemAcao.length === 0 ? (
                <p className="text-slate-400 italic text-center py-8">
                  Nenhum perigo de nível Alto ou superior sem ação vinculada no
                  momento.
                </p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    O número de trabalhadores expostos é critério para aumentar
                    a prioridade (NR-1, subitem 1.5.5.2.1.1): no mesmo nível,
                    quem tem mais expostos aparece antes. A prioridade inicial
                    pode ser ajustada em cada ação depois de criada.
                  </p>
                  {perigosSemAcao.map((p) => (
                    <label
                      key={p.id}
                      className="flex items-start gap-2.5 border border-slate-200 rounded-lg p-3 cursor-pointer hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={selecionadosGerar.has(p.id)}
                        onChange={() => toggleSelecionadoGerar(p.id)}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900">
                            {p.perigoCodigo && (
                              <span className="text-[#1E63FF]">
                                {p.perigoCodigo} —{" "}
                              </span>
                            )}
                            {p.hazard}
                          </span>
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${getRiskColor(
                              p.nivel
                            )}`}
                          >
                            {p.nivel}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5">
                          {MACRO_AREAS[p.macroAreaId]?.title}
                          {p.exposedCount
                            ? ` · ${p.exposedCount} trabalhador(es) exposto(s)`
                            : ""}
                          {" · prioridade inicial: "}
                          {PRIORIDADE_LABEL[RISCO_PARA_PRIORIDADE[p.nivel]]}
                        </p>
                        <p className="text-slate-400 text-[10px] mt-0.5 italic">
                          {PRIORIDADE_POR_NIVEL[p.nivel].encaminhamento}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setModalGerarAberto(false)}
                  className="px-4 py-2 bg-slate-200 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmarGeracao}
                  disabled={selecionadosGerar.size === 0}
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors duration-150"
                >
                  Criar {selecionadosGerar.size} Ação(ões)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL — NOVA AÇÃO MANUAL */}
      {modalManualAberto && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                Nova Ação
              </h3>
              <button
                onClick={() => setModalManualAberto(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSalvarManual}
              className="p-6 space-y-4 text-xs"
            >
              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Problema / Risco *
                </label>
                <textarea
                  required
                  value={formProblema}
                  onChange={(e) => setFormProblema(e.target.value)}
                  rows={2}
                  className="w-full border rounded p-1.5 resize-none"
                  placeholder="Ex: Postura inadequada no posto de embalagem"
                />
              </div>
              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Ação a ser tomada *
                </label>
                <textarea
                  required
                  value={formAcao}
                  onChange={(e) => setFormAcao(e.target.value)}
                  rows={2}
                  className="w-full border rounded p-1.5 resize-none"
                  placeholder="Ex: Instalar bancada com regulagem de altura"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Responsável
                  </label>
                  <input
                    type="text"
                    value={formResponsavel}
                    onChange={(e) => setFormResponsavel(e.target.value)}
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Prioridade
                  </label>
                  <select
                    value={formPrioridade}
                    onChange={(e) =>
                      setFormPrioridade(e.target.value as PrioridadeAcaoAEP)
                    }
                    className="w-full border rounded p-1.5 bg-white"
                  >
                    {PRIORIDADE_ACAO_AEP_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {PRIORIDADE_LABEL[p]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Prazo
                  </label>
                  <input
                    type="date"
                    value={formPrazo}
                    onChange={(e) => setFormPrazo(e.target.value)}
                    className="w-full border rounded p-1.5"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setModalManualAberto(false)}
                  className="px-4 py-2 bg-slate-200 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] text-white rounded-lg font-bold transition-colors duration-150"
                >
                  Criar Ação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanoAcaoAEP;