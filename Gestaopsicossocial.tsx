import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabaseClient";
import {
  BarChart3,
  Megaphone,
  CheckSquare,
  BookOpen,
  Settings,
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  ShieldCheck,
  Building2,
  Sparkles,
  Plus,
  X,
  Check,
  QrCode,
  Copy,
} from "lucide-react";
import {
  UnidadeOrganizacional,
  Participante,
  Campanha,
  PlanoAcaoPsicossocial,
  StatusCampanha,
  Questionario,
  AcaoPsicossocial,
  createEmptyCampanha,
  createEmptyUnidade,
  STATUS_CAMPANHA_OPTIONS,
} from "./Gestaopsicossocialtypes";
import {
  QUESTIONARIOS_DISPONIVEIS,
  QUESTIONARIO_COPSOQ_MEDIA_PT,
  BIBLIOTECA_ACOES,
  calcularStatusEfetivoAcao,
} from "./Gestaopsicossocialdata";
import {
  calcularEscoresPorDominioMediaPT,
  type EscoreDominio,
} from "./copsoqCalculo";
import { Empresa } from "./Empresatypes";

// ==========================================================================
// GESTÃO PSICOSSOCIAL — REFORMULAÇÃO ESTRATÉGICA (MVP)
// Nova arquitetura de navegação (8 seções conectadas, em vez de 10 abas
// soltas), seguindo a análise de produto: Central de Inteligência →
// Empresa & Pessoas → Campanhas & Aplicação → Resultados & Diagnóstico →
// Plano de Ação Inteligente → Conformidade & Auditoria NR-01 (NOVA) →
// Biblioteca & Conhecimento → Relatórios → Configurações.
//
// Implementado neste MVP:
//  - Criação real de Campanhas (antes só existia a listagem, sem forma de
//    criar uma) já escolhendo o instrumento (Curta BR / Média PT / Simpl.
//    / HSE-MSIT) dentro do próprio fluxo — "Campanhas & Questionários"
//    unificados.
//  - Geração automática de Plano de Ação a partir da Biblioteca, cruzando
//    os domínios do questionário da campanha (motor de regras simples,
//    sem IA generativa ainda — isso é V2 no roadmap).
//  - Nova aba de Conformidade & Auditoria NR-01: checklist objetivo do que
//    falta para a empresa comprovar conformidade com a Portaria 1.419/2024.
//  - Criação real de Unidade Organizacional (antes não existia UI para
//    isso — a lista vinha de um seed fixo, UNIDADES_INICIAIS, que ficava
//    aparecendo em todo projeto novo). Agora começa vazio e o cadastro
//    pode puxar os dados já existentes da Empresa como ponto de partida.
//  - CORREÇÃO METODOLÓGICA (COPSOQ II — Versão Média): o cálculo de escore
//    para este instrumento específico agora segue o método oficial do
//    manual (Silva C. et al., 2013) — média bruta por SUBESCALA (não mais
//    um "quanto maior sempre pior" genérico), com apenas os itens 42 e 45
//    invertidos, e classificação pelos tercis oficiais (2,33 e 3,66 numa
//    escala 1-5, equivalentes a 33,25 e 66,5 na escala 0-100 usada nesta
//    tela). Os demais instrumentos (Curta BR, HSE-MSIT, Simplificado)
//    continuam com o método anterior — não foram auditados nesta correção.
// ==========================================================================

export interface GestaoPsicossocialProps {
  projetoId: string;
  empresa: Empresa;
  unidades: UnidadeOrganizacional[];
  setUnidades: (u: UnidadeOrganizacional[]) => void;
  participantes: Participante[];
  setParticipantes: (p: Participante[]) => void;
  campanhas: Campanha[];
  setCampanhas: (c: Campanha[]) => void;
  planos: PlanoAcaoPsicossocial[];
  setPlanos: (p: PlanoAcaoPsicossocial[]) => void;
}

type SecaoGestaoPsicossocial =
  | "inteligencia"
  | "empresa"
  | "campanhas"
  | "resultados"
  | "planos"
  | "conformidade"
  | "biblioteca"
  | "relatorios"
  | "configuracoes";

// ==========================================================================
// CÁLCULO DE ESCORE POR DOMÍNIO
// Escala de saída: 0 a 100, onde MAIOR = MAIS RISCO (mesma convenção usada
// em classificarNivelRisco), para manter o heatmap e os cards existentes
// funcionando sem qualquer mudança de interface. O tipo EscoreDominio e o
// método oficial COPSOQ (por subescala/tercis) agora vêm de copsoqCalculo.ts
// — compartilhado com a integração de achados psicossociais na AEP.
// ==========================================================================

// ---- Método GENÉRICO (preservado — usado por Curta BR, HSE-MSIT, Simplificado) ----
const classificarRisco = (
  escore: number
): "verde" | "amarela" | "laranja" | "vermelho" => {
  if (escore <= 25) return "verde";
  if (escore <= 50) return "amarela";
  if (escore <= 75) return "laranja";
  return "vermelho";
};

const CORES_RISCO: Record<string, string> = {
  verde: "#18C29C",
  amarela: "#eab308",
  laranja: "#f97316",
  vermelho: "#ef4444",
};

function calcularEscoresPorDominioGenerico(
  respostasBrutas: Record<string, number>[],
  questionario: Questionario
): EscoreDominio[] {
  return questionario.dominios.map((dominio) => {
    const perguntasDoDominio = questionario.perguntas.filter(
      (p) => p.dominioId === dominio.id
    );
    let soma = 0;
    let contagem = 0;
    for (const resposta of respostasBrutas) {
      for (const pergunta of perguntasDoDominio) {
        const valor = resposta[pergunta.id];
        if (typeof valor === "number") {
          const valorAjustado = pergunta.invertida ? 6 - valor : valor;
          soma += valorAjustado;
          contagem++;
        }
      }
    }
    const media = contagem > 0 ? soma / contagem : 0;
    const escore = contagem > 0 ? Math.round(((media - 1) / 4) * 100) : 0;
    return {
      dominioId: dominio.id,
      dominioNome: dominio.nome,
      cor: dominio.cor,
      escore,
      nivelRisco: classificarRisco(escore),
      totalRespostas: contagem,
    };
  });
}

// ---- Despachante: escolhe o método certo conforme o instrumento ----
function calcularEscoresPorDominio(
  respostasBrutas: Record<string, number>[],
  questionario: Questionario
): EscoreDominio[] {
  if (questionario.id === QUESTIONARIO_COPSOQ_MEDIA_PT.id) {
    return calcularEscoresPorDominioMediaPT(respostasBrutas, questionario);
  }
  return calcularEscoresPorDominioGenerico(respostasBrutas, questionario);
}

export const GestaoPsicossocial: React.FC<GestaoPsicossocialProps> = ({
  projetoId,
  empresa,
  unidades,
  setUnidades,
  participantes,
  setParticipantes,
  campanhas,
  setCampanhas,
  planos,
  setPlanos,
}) => {
  const [secao, setSecao] = useState<SecaoGestaoPsicossocial>("inteligencia");

  const unidadeSelecionada = unidades[0];

  // ========== SINCRONIZAÇÃO DA TABELA-PONTE (correção de segurança) ==========
  // "campanhas_registro" existe só pra permitir que a política de leitura de
  // "respostas_psicossociais" saiba a quem cada campanha pertence (campanha
  // → projeto → empresa → ergonomista), já que a Campanha "de verdade" vive
  // dentro do blob JSON de projeto_dados, não numa tabela relacional. Isso
  // roda sempre que a lista de campanhas muda, e também preenche sozinho
  // (retroativamente) campanhas criadas antes desta correção existir.
  useEffect(() => {
    if (!projetoId || campanhas.length === 0) return;
    const sincronizar = async () => {
      const linhas = campanhas.map((c) => ({
        id: c.id,
        projeto_id: projetoId,
      }));
      const { error } = await supabase
        .from("campanhas_registro")
        .upsert(linhas, { onConflict: "id" });
      if (error) {
        console.error("Erro ao sincronizar campanhas_registro:", error.message);
      }
    };
    sincronizar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projetoId, campanhas.map((c) => c.id).join(",")]);

  // ========== RESPOSTAS REAIS DO PORTAL DO COLABORADOR ==========
  // Busca todas as respostas já enviadas (tabela "respostas_psicossociais")
  // para as campanhas existentes. Usado tanto na Central de Inteligência
  // (score + heatmap) quanto em Resultados & Diagnóstico (taxa real de
  // participação — antes sempre mostrava 0%, porque o campo antigo
  // participantesRespondentes nunca é preenchido no fluxo anônimo).
  const [respostasPorCampanha, setRespostasPorCampanha] = useState<
    Record<string, Record<string, number>[]>
  >({});
  const [carregandoRespostas, setCarregandoRespostas] = useState(false);

  useEffect(() => {
    const idsCampanhas = campanhas.map((c) => c.id);
    if (idsCampanhas.length === 0) {
      setRespostasPorCampanha({});
      return;
    }
    let cancelado = false;
    setCarregandoRespostas(true);
    const carregar = async () => {
      const { data, error } = await supabase
        .from("respostas_psicossociais")
        .select("campanha_id, respostas")
        .in("campanha_id", idsCampanhas);
      if (cancelado) return;
      setCarregandoRespostas(false);
      if (error) {
        console.error(
          "Erro ao carregar respostas psicossociais:",
          error.message
        );
        return;
      }
      const agrupado: Record<string, Record<string, number>[]> = {};
      for (const linha of data || []) {
        const cId = (linha as any).campanha_id as string;
        const resp = (linha as any).respostas as Record<string, number>;
        if (!agrupado[cId]) agrupado[cId] = [];
        agrupado[cId].push(resp);
      }
      setRespostasPorCampanha(agrupado);
    };
    carregar();
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campanhas.map((c) => c.id).join(",")]);

  const OPCOES_MENU: {
    id: SecaoGestaoPsicossocial;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "inteligencia",
      label: "Central de Inteligência",
      icon: <BarChart3 size={16} />,
    },
    {
      id: "empresa",
      label: "Empresa & Pessoas",
      icon: <Building2 size={16} />,
    },
    {
      id: "campanhas",
      label: "Campanhas & Aplicação",
      icon: <Megaphone size={16} />,
    },
    {
      id: "resultados",
      label: "Resultados & Diagnóstico",
      icon: <AlertCircle size={16} />,
    },
    {
      id: "planos",
      label: "Plano de Ação Inteligente",
      icon: <CheckSquare size={16} />,
    },
    {
      id: "conformidade",
      label: "Conformidade NR-01",
      icon: <ShieldCheck size={16} />,
    },
    {
      id: "biblioteca",
      label: "Biblioteca & Conhecimento",
      icon: <BookOpen size={16} />,
    },
    {
      id: "relatorios",
      label: "Relatórios",
      icon: <ClipboardList size={16} />,
    },
    {
      id: "configuracoes",
      label: "Configurações",
      icon: <Settings size={16} />,
    },
  ];

  // ========== INDICADORES DA CENTRAL DE INTELIGÊNCIA ==========
  const acoesTodas = useMemo(() => planos.flatMap((p) => p.acoes), [planos]);
  const acoesAtrasadas = useMemo(
    () => acoesTodas.filter((a) => calcularStatusEfetivoAcao(a) === "atrasado"),
    [acoesTodas]
  );
  const acoesAtivas = acoesTodas.filter((a) => a.status !== "concluido");

  const totalConvidados = campanhas.reduce(
    (soma, c) => soma + c.participantesConvidados.length,
    0
  );
  // Contagem REAL de respondentes, vinda das respostas anônimas recebidas
  // pelo Portal do Colaborador (o campo antigo participantesRespondentes
  // não é usado no fluxo anônimo, por isso não pode mais ser a fonte aqui).
  const totalRespondentes = campanhas.reduce(
    (soma, c) => soma + (respostasPorCampanha[c.id]?.length || 0),
    0
  );
  const taxaParticipacaoGeral =
    totalConvidados > 0
      ? Math.round((totalRespondentes / totalConvidados) * 100)
      : 0;

  const campanhasSemPlano = campanhas.filter(
    (c) => !planos.some((p) => p.campanhaId === c.id)
  );

  // ========== SCORE PSICOSSOCIAL ÚNICO + HEATMAP (dado real) ==========
  // Uma linha do heatmap por Campanha (não por Setor — o Portal é anônimo
  // por desenho, então não sabemos o setor de quem respondeu).
  const linhasHeatmap = useMemo(() => {
    return campanhas
      .map((c) => {
        const respostas = respostasPorCampanha[c.id] || [];
        const questionario = QUESTIONARIOS_DISPONIVEIS.find(
          (q) => q.id === c.questionarioId
        );
        if (respostas.length === 0 || !questionario) return null;
        return {
          campanha: c,
          totalRespondentes: respostas.length,
          escores: calcularEscoresPorDominio(respostas, questionario),
        };
      })
      .filter((l): l is NonNullable<typeof l> => l !== null);
  }, [campanhas, respostasPorCampanha]);

  const scoreGeral = useMemo(() => {
    const todosEscores = linhasHeatmap.flatMap((l) =>
      l.escores.map((e) => e.escore)
    );
    if (todosEscores.length === 0) return null;
    const media = Math.round(
      todosEscores.reduce((s, v) => s + v, 0) / todosEscores.length
    );
    return { escore: media, nivel: classificarRisco(media) };
  }, [linhasHeatmap]);

  return (
    <div className="max-w-7xl">
      {/* ========== CABEÇALHO ========== */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-900">
          Gestão Psicossocial
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          {unidadeSelecionada ? `${unidadeSelecionada.nome} · ` : ""}
          Conformidade com NR-01 e Portaria MTE 1.419/2024
        </p>
      </div>

      {/* ========== SUB-NAVEGAÇÃO HORIZONTAL DO MÓDULO ========== */}
      <div className="flex gap-1 mb-6 overflow-x-auto border-b border-slate-200 pb-px">
        {OPCOES_MENU.map((opcao) => (
          <button
            key={opcao.id}
            onClick={() => setSecao(opcao.id)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap rounded-t-lg border-b-2 transition-colors duration-150 ${
              secao === opcao.id
                ? "border-[#1E63FF] text-[#1E63FF]"
                : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200"
            }`}
          >
            {opcao.icon}
            {opcao.label}
          </button>
        ))}
      </div>

      {/* ========== CONTEÚDO ========== */}
      <div>
        {/* ========== CENTRAL DE INTELIGÊNCIA ========== */}
        {secao === "inteligencia" && (
          <section className="space-y-6">
            <div className="bg-[#081D34] text-white rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-white">
                  A fase punitiva da Portaria MTE 1.419/2024 já está em vigor
                  desde 26/05/2026.
                </strong>{" "}
                Empresas sem o mapeamento de riscos psicossociais no PGR estão
                sujeitas a autuação via NR-28. Use a aba{" "}
                <button
                  onClick={() => setSecao("conformidade")}
                  className="underline font-semibold hover:text-emerald-300"
                >
                  Conformidade NR-01
                </button>{" "}
                para ver o que falta.
              </p>
            </div>

            {/* Score Psicossocial Único da Empresa */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4">
                Score Psicossocial da Empresa
              </h3>
              {scoreGeral === null ? (
                <p className="text-xs text-slate-400 italic">
                  {carregandoRespostas
                    ? "Calculando..."
                    : "Ainda sem respostas suficientes para calcular um score. Assim que o Portal do Colaborador começar a receber respostas, o score aparece aqui automaticamente."}
                </p>
              ) : (
                <div className="flex items-center gap-5">
                  <div className="relative w-24 h-24 shrink-0">
                    <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="3"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        stroke={CORES_RISCO[scoreGeral.nivel]}
                        strokeWidth="3"
                        strokeDasharray={`${scoreGeral.escore * 0.974} 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-slate-900">
                      {scoreGeral.escore}
                    </span>
                  </div>
                  <div>
                    <p
                      className="text-sm font-bold uppercase tracking-wide"
                      style={{ color: CORES_RISCO[scoreGeral.nivel] }}
                    >
                      Risco {scoreGeral.nivel}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Calculado a partir de {totalRespondentes} resposta(s)
                      reais recebidas em {linhasHeatmap.length} campanha(s).
                      Escala 0–100, onde maior = mais risco.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <DashCard
                titulo="Campanhas"
                valor={campanhas.length}
                subtitulo={`${
                  campanhas.filter((c) => c.status === "ativa").length
                } ativa(s)`}
                cor="bg-blue-50"
              />
              <DashCard
                titulo="Participantes"
                valor={participantes.length}
                subtitulo="registrados"
                cor="bg-green-50"
              />
              <DashCard
                titulo="Taxa de Participação"
                valor={`${taxaParticipacaoGeral}%`}
                subtitulo={`${totalRespondentes} / ${totalConvidados} convidados`}
                cor="bg-amber-50"
              />
              <DashCard
                titulo="Ações Atrasadas"
                valor={acoesAtrasadas.length}
                subtitulo={`${acoesAtivas.length} ativa(s) no total`}
                cor={acoesAtrasadas.length > 0 ? "bg-red-50" : "bg-emerald-50"}
              />
            </div>

            {/* Heatmap de Risco — por Campanha × Domínio (dado real) */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-1">
                Heatmap de Risco por Campanha
              </h3>
              <p className="text-[11px] text-slate-400 mb-4">
                Uma linha por campanha (o Portal é anônimo, então não há
                granularidade por setor). Cores calculadas a partir das
                respostas reais recebidas.
              </p>
              {linhasHeatmap.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4 text-center">
                  Nenhuma resposta recebida ainda.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] border-collapse">
                    <thead>
                      <tr>
                        <th className="text-left font-bold text-slate-500 uppercase text-[10px] pb-2 pr-3">
                          Campanha
                        </th>
                        {linhasHeatmap[0].escores.map((e) => (
                          <th
                            key={e.dominioId}
                            className="text-center font-bold text-slate-500 uppercase text-[9px] pb-2 px-1 max-w-[90px]"
                          >
                            {e.dominioNome}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {linhasHeatmap.map((linha) => (
                        <tr
                          key={linha.campanha.id}
                          className="border-t border-slate-50"
                        >
                          <td className="py-2 pr-3 font-semibold text-slate-800 whitespace-nowrap">
                            {linha.campanha.nome}
                            <span className="block text-[9px] text-slate-400 font-normal">
                              {linha.totalRespondentes} resposta(s)
                            </span>
                          </td>
                          {linha.escores.map((e) => (
                            <td
                              key={e.dominioId}
                              className="px-1 py-2 text-center"
                            >
                              <div
                                className="w-full h-8 rounded flex items-center justify-center text-white font-bold text-[11px]"
                                style={{
                                  backgroundColor:
                                    e.totalRespostas > 0
                                      ? CORES_RISCO[e.nivelRisco]
                                      : "#e2e8f0",
                                  color:
                                    e.totalRespostas > 0 ? "white" : "#94a3b8",
                                }}
                                title={`${e.dominioNome}: ${e.escore}/100`}
                              >
                                {e.totalRespostas > 0 ? e.escore : "—"}
                              </div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Alertas inteligentes (baseados em regras, sem IA generativa nesta etapa) */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Alertas
              </h3>
              <div className="space-y-2">
                {campanhasSemPlano.length > 0 && (
                  <AlertaLinha
                    tipo="warning"
                    texto={`${campanhasSemPlano.length} campanha(s) ainda sem plano de ação gerado.`}
                    onClick={() => setSecao("planos")}
                  />
                )}
                {acoesAtrasadas.length > 0 && (
                  <AlertaLinha
                    tipo="error"
                    texto={`${acoesAtrasadas.length} ação(ões) de plano estão atrasadas.`}
                    onClick={() => setSecao("planos")}
                  />
                )}
                {campanhas.length === 0 && (
                  <AlertaLinha
                    tipo="info"
                    texto="Nenhuma campanha criada ainda — comece pela aba Campanhas & Aplicação."
                    onClick={() => setSecao("campanhas")}
                  />
                )}
                {linhasHeatmap.some((l) =>
                  l.escores.some((e) => e.nivelRisco === "vermelho")
                ) && (
                  <AlertaLinha
                    tipo="error"
                    texto="Há domínio(s) em nível de risco vermelho em pelo menos uma campanha."
                    onClick={() => setSecao("resultados")}
                  />
                )}
                {campanhasSemPlano.length === 0 &&
                  acoesAtrasadas.length === 0 &&
                  campanhas.length > 0 && (
                    <p className="text-xs text-slate-400 italic">
                      Nenhum alerta no momento. Tudo em dia.
                    </p>
                  )}
              </div>
            </div>
          </section>
        )}

        {/* ========== EMPRESA & PESSOAS (Estrutura + Participantes) ========== */}
        {secao === "empresa" && (
          <SecaoEmpresaPessoas
            empresa={empresa}
            unidades={unidades}
            setUnidades={setUnidades}
            participantes={participantes}
          />
        )}

        {/* ========== CAMPANHAS & APLICAÇÃO (Campanhas + Questionários) ========== */}
        {secao === "campanhas" && (
          <SecaoCampanhas
            campanhas={campanhas}
            setCampanhas={setCampanhas}
            unidades={unidades}
            participantes={participantes}
          />
        )}

        {/* ========== RESULTADOS & DIAGNÓSTICO ========== */}
        {secao === "resultados" && (
          <section>
            <h2 className="text-lg font-bold text-slate-800 mb-1">
              Resultados & Diagnóstico
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Taxa de participação e escore por domínio, calculados a partir das
              respostas reais recebidas pelo Portal do Colaborador. A
              interpretação automática do COPSOQ (texto de laudo gerado por IA)
              e o benchmark entre empresas são V2 no roadmap.
            </p>
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              {campanhas.length === 0 ? (
                <p className="text-slate-600 text-center py-8">
                  Nenhuma campanha criada ainda.
                </p>
              ) : (
                <div className="space-y-5">
                  {campanhas.map((c) => {
                    const totalRespondentesCampanha =
                      respostasPorCampanha[c.id]?.length || 0;
                    const taxa =
                      c.participantesConvidados.length > 0
                        ? Math.round(
                            (totalRespondentesCampanha /
                              c.participantesConvidados.length) *
                              100
                          )
                        : 0;
                    const linha = linhasHeatmap.find(
                      (l) => l.campanha.id === c.id
                    );
                    return (
                      <div
                        key={c.id}
                        className="border border-slate-200 rounded-lg p-4"
                      >
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-sm font-semibold text-slate-900">
                            {c.nome || "Campanha sem nome"}
                          </span>
                          <span className="text-xs font-bold text-slate-600">
                            {taxa}% de participação
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-1.5">
                          <div
                            className="h-1.5 bg-gradient-to-r from-[#1E63FF] to-[#18C29C] rounded-full"
                            style={{ width: `${taxa}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-slate-400 mb-3">
                          {totalRespondentesCampanha} de{" "}
                          {c.participantesConvidados.length} convidados
                          responderam
                        </p>

                        {linha ? (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {linha.escores.map((e) => (
                              <div
                                key={e.dominioId}
                                className="rounded-lg p-2 text-center"
                                style={{
                                  backgroundColor: `${
                                    CORES_RISCO[e.nivelRisco]
                                  }15`,
                                }}
                              >
                                <p className="text-[9px] font-bold text-slate-500 uppercase leading-tight mb-1">
                                  {e.dominioNome}
                                </p>
                                <p
                                  className="text-sm font-bold"
                                  style={{ color: CORES_RISCO[e.nivelRisco] }}
                                >
                                  {e.escore}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">
                            Aguardando respostas para calcular escore por
                            domínio.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ========== PLANO DE AÇÃO INTELIGENTE ========== */}
        {secao === "planos" && (
          <SecaoPlanosDeAcao
            campanhas={campanhas}
            planos={planos}
            setPlanos={setPlanos}
          />
        )}

        {/* ========== CONFORMIDADE & AUDITORIA NR-01 (NOVA) ========== */}
        {secao === "conformidade" && (
          <SecaoConformidade
            unidades={unidades}
            participantes={participantes}
            campanhas={campanhas}
            planos={planos}
          />
        )}

        {/* ========== BIBLIOTECA & CONHECIMENTO ========== */}
        {secao === "biblioteca" && (
          <section>
            <h2 className="text-lg font-bold text-slate-800 mb-4">
              Biblioteca de Ações Recomendadas
            </h2>
            <div className="space-y-4">
              {BIBLIOTECA_ACOES.map((acao) => (
                <div
                  key={acao.id}
                  className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm"
                >
                  <h3 className="font-semibold text-slate-900 mb-2">
                    {acao.titulo}
                  </h3>
                  <p className="text-sm text-slate-600 mb-3">
                    {acao.descricao}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                      {acao.tipoIntervencao.toUpperCase()}
                    </span>
                    <span className="text-xs bg-blue-100 text-[#1E63FF] px-2 py-1 rounded">
                      Esforço: {acao.esforcoImplementacao}
                    </span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      Efetividade: {acao.efetividadeEstimada}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ========== SEÇÕES "EM BREVE" ========== */}
        {(secao === "relatorios" || secao === "configuracoes") && (
          <section>
            <h2 className="text-lg font-bold text-slate-800 mb-4 capitalize">
              {OPCOES_MENU.find((o) => o.id === secao)?.label}
            </h2>
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-8 text-center">
              <AlertCircle size={48} className="mx-auto text-[#1E63FF] mb-4" />
              <p className="text-blue-900 font-semibold mb-2">Em Breve</p>
              <p className="text-blue-700 text-sm">
                Esta seção está em desenvolvimento. Aguarde atualizações.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

// ==========================================================================
// COMPONENTES AUXILIARES
// ==========================================================================

interface DashCardProps {
  titulo: string;
  valor: string | number;
  subtitulo: string;
  cor: string;
}

const DashCard: React.FC<DashCardProps> = ({
  titulo,
  valor,
  subtitulo,
  cor,
}) => (
  <div className={`${cor} rounded-xl border border-slate-200 p-4 shadow-sm`}>
    <p className="text-sm font-medium text-slate-700">{titulo}</p>
    <p className="text-3xl font-bold text-slate-900 mt-2">{valor}</p>
    <p className="text-xs text-slate-600 mt-1">{subtitulo}</p>
  </div>
);

const AlertaLinha: React.FC<{
  tipo: "info" | "warning" | "error";
  texto: string;
  onClick?: () => void;
}> = ({ tipo, texto, onClick }) => {
  const estilos = {
    info: "bg-blue-50 text-blue-800 border-blue-100",
    warning: "bg-amber-50 text-amber-800 border-amber-100",
    error: "bg-red-50 text-red-800 border-red-100",
  }[tipo];
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-between gap-2 hover:opacity-80 transition-opacity ${estilos}`}
    >
      <span>{texto}</span>
      <span className="text-[10px] font-bold uppercase shrink-0">Ver →</span>
    </button>
  );
};

// ==========================================================================
// SEÇÃO: EMPRESA & PESSOAS (Estrutura Organizacional + Participantes)
// ==========================================================================
const SecaoEmpresaPessoas: React.FC<{
  empresa: Empresa;
  unidades: UnidadeOrganizacional[];
  setUnidades: (u: UnidadeOrganizacional[]) => void;
  participantes: Participante[];
}> = ({ empresa, unidades, setUnidades, participantes }) => {
  const [aba, setAba] = useState<"estrutura" | "participantes">("estrutura");
  const [modalAberto, setModalAberto] = useState(false);
  const [unidadeEditando, setUnidadeEditando] =
    useState<UnidadeOrganizacional | null>(null);
  const [form, setForm] = useState<UnidadeOrganizacional>(() =>
    createEmptyUnidade()
  );

  const handleAbrirNovaUnidade = () => {
    setUnidadeEditando(null);
    setForm(createEmptyUnidade());
    setModalAberto(true);
  };

  const handleAbrirEdicao = (unidade: UnidadeOrganizacional) => {
    setUnidadeEditando(unidade);
    setForm(unidade);
    setModalAberto(true);
  };

  // Preenche o formulário com os dados já cadastrados na Empresa (Etapa 2
  // do sistema), em vez de deixar o usuário digitar tudo de novo — e em vez
  // de aparecer dado fixo/fake como acontecia antes.
  const handleUsarDadosDaEmpresa = () => {
    setForm((prev) => ({
      ...prev,
      nome: prev.nome || empresa.nomeFantasia || empresa.razaoSocial || "",
      localizacao:
        prev.localizacao ||
        [empresa.cidade, empresa.estado].filter(Boolean).join(" - "),
      responsavel: prev.responsavel || empresa.responsavel || "",
      email: prev.email || empresa.email || "",
      telefone: prev.telefone || empresa.telefone || "",
    }));
  };

  const handleSalvarUnidade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return;
    if (unidadeEditando) {
      setUnidades(unidades.map((u) => (u.id === form.id ? form : u)));
    } else {
      setUnidades([form, ...unidades]);
    }
    setModalAberto(false);
  };

  const handleExcluirUnidade = (unidade: UnidadeOrganizacional) => {
    const confirmado = window.confirm(
      `Excluir a unidade "${unidade.nome}"? Esta ação não pode ser desfeita.`
    );
    if (confirmado) {
      setUnidades(unidades.filter((u) => u.id !== unidade.id));
    }
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-lg font-bold text-slate-800">Empresa & Pessoas</h2>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setAba("estrutura")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${
                aba === "estrutura"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Estrutura Organizacional
            </button>
            <button
              onClick={() => setAba("participantes")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${
                aba === "participantes"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Participantes
            </button>
          </div>
          {aba === "estrutura" && (
            <button
              onClick={handleAbrirNovaUnidade}
              className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150 shadow-sm shadow-blue-600/20"
            >
              <Plus className="w-3.5 h-3.5" /> Nova Unidade
            </button>
          )}
        </div>
      </div>

      {aba === "estrutura" ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          {unidades.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-600 text-sm mb-1">
                Nenhuma unidade organizacional cadastrada ainda.
              </p>
              <p className="text-slate-400 text-xs">
                Clique em "Nova Unidade" para começar — você pode puxar os dados
                já cadastrados em {empresa.nomeFantasia || empresa.razaoSocial}.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {unidades.map((unidade) => (
                <div
                  key={unidade.id}
                  className="border border-slate-200 rounded-lg p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {unidade.nome}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      {unidade.localizacao}
                    </p>
                    <div className="flex gap-4 mt-3 text-xs text-slate-600 flex-wrap">
                      <span>👤 {unidade.responsavel || "—"}</span>
                      <span>👥 {unidade.totalTrabalhadores} trabalhadores</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleAbrirEdicao(unidade)}
                      className="p-1.5 text-slate-400 hover:text-[#1E63FF] hover:bg-blue-50 rounded transition-colors duration-150"
                      title="Editar"
                    >
                      <ChevronDown className="w-4 h-4 rotate-[135deg]" />
                    </button>
                    <button
                      onClick={() => handleExcluirUnidade(unidade)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors duration-150"
                      title="Excluir"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          {participantes.length === 0 ? (
            <p className="text-slate-600 text-center py-8">
              Nenhum participante cadastrado. Estruture a organização primeiro.
            </p>
          ) : (
            <div className="space-y-2">
              {participantes.map((part) => (
                <div
                  key={part.id}
                  className="border border-slate-200 rounded-lg p-3 flex justify-between items-center hover:bg-slate-50"
                >
                  <div>
                    <p className="font-medium text-slate-900">{part.nome}</p>
                    <p className="text-xs text-slate-600">{part.email}</p>
                  </div>
                  <span className="text-xs bg-blue-100 text-[#1E63FF] px-2 py-1 rounded">
                    {part.ativo ? "Ativo" : "Inativo"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL — NOVA/EDITAR UNIDADE ORGANIZACIONAL */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {unidadeEditando
                  ? "Editar Unidade"
                  : "Nova Unidade Organizacional"}
              </h3>
              <button
                onClick={() => setModalAberto(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSalvarUnidade}
              className="p-6 space-y-4 text-xs"
            >
              {!unidadeEditando && (
                <button
                  type="button"
                  onClick={handleUsarDadosDaEmpresa}
                  className="w-full flex items-center justify-center gap-2 border border-dashed border-[#1E63FF]/40 text-[#1E63FF] rounded-lg py-2.5 font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors duration-150"
                >
                  <Building2 className="w-3.5 h-3.5" /> Usar dados de{" "}
                  {empresa.nomeFantasia || empresa.razaoSocial}
                </button>
              )}

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Nome da Unidade *
                </label>
                <input
                  required
                  type="text"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full border rounded p-1.5 focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40 focus:border-[#1E63FF]"
                  placeholder="Ex: Matriz — São Paulo"
                />
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Localização
                </label>
                <input
                  type="text"
                  value={form.localizacao}
                  onChange={(e) =>
                    setForm({ ...form, localizacao: e.target.value })
                  }
                  className="w-full border rounded p-1.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    Total de Trabalhadores
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.totalTrabalhadores}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        totalTrabalhadores: Number(e.target.value),
                      })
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
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="px-4 py-2 bg-slate-200 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] text-white rounded-lg font-bold transition-colors duration-150"
                >
                  {unidadeEditando ? "Salvar Alterações" : "Criar Unidade"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

// ==========================================================================
// SEÇÃO: CAMPANHAS & APLICAÇÃO (Campanhas + Questionários unificados)
// ==========================================================================
const SecaoCampanhas: React.FC<{
  campanhas: Campanha[];
  setCampanhas: (c: Campanha[]) => void;
  unidades: UnidadeOrganizacional[];
  participantes: Participante[];
}> = ({ campanhas, setCampanhas, unidades, participantes }) => {
  const [aba, setAba] = useState<"campanhas" | "questionarios">("campanhas");
  const [modalAberto, setModalAberto] = useState(false);
  const [campanhaParaConvidar, setCampanhaParaConvidar] =
    useState<Campanha | null>(null);
  const [linkCopiado, setLinkCopiado] = useState(false);
  const [form, setForm] = useState(() =>
    createEmptyCampanha(unidades[0]?.id || "")
  );
  const [convidadosSelecionados, setConvidadosSelecionados] = useState<
    Set<string>
  >(new Set());

  const gerarLinkPortal = (campanha: Campanha) => {
    const origem = typeof window !== "undefined" ? window.location.origin : "";
    const params = new URLSearchParams({
      portal: "copsoq",
      campanha: campanha.id,
      questionario: campanha.questionarioId,
      nome: encodeURIComponent(campanha.nome),
    });
    return `${origem}/?${params.toString()}`;
  };

  const handleCopiarLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setLinkCopiado(true);
      setTimeout(() => setLinkCopiado(false), 2000);
    } catch {
      // Clipboard pode falhar em contextos não seguros — sem problema,
      // o link continua visível pra copiar manualmente.
    }
  };

  const handleAbrirNovaCampanha = () => {
    setForm(createEmptyCampanha(unidades[0]?.id || ""));
    setConvidadosSelecionados(new Set());
    setModalAberto(true);
  };

  const handleSalvarCampanha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim() || !form.questionarioId) return;
    const novaCampanha: Campanha = {
      ...form,
      participantesConvidados: Array.from(convidadosSelecionados),
    };
    setCampanhas([novaCampanha, ...campanhas]);
    setModalAberto(false);
  };

  const toggleConvidado = (id: string) => {
    setConvidadosSelecionados((prev) => {
      const novo = new Set(prev);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  };

  const nomeQuestionario = (id: string) =>
    QUESTIONARIOS_DISPONIVEIS.find((q) => q.id === id)?.nome ||
    "Instrumento não selecionado";

  return (
    <section>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-lg font-bold text-slate-800">
          Campanhas & Aplicação
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setAba("campanhas")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${
                aba === "campanhas"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Minhas Campanhas
            </button>
            <button
              onClick={() => setAba("questionarios")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${
                aba === "questionarios"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Instrumentos Disponíveis
            </button>
          </div>
          {aba === "campanhas" && (
            <button
              onClick={handleAbrirNovaCampanha}
              className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150 shadow-sm shadow-blue-600/20"
            >
              <Plus className="w-3.5 h-3.5" /> Nova Campanha
            </button>
          )}
        </div>
      </div>

      {aba === "campanhas" ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          {campanhas.length === 0 ? (
            <p className="text-slate-600 text-center py-8">
              Nenhuma campanha criada ainda. Clique em "Nova Campanha" para
              iniciar.
            </p>
          ) : (
            <div className="space-y-4">
              {campanhas.map((campanha) => (
                <div
                  key={campanha.id}
                  className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors duration-150"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900">
                        {campanha.nome}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        {campanha.descricao}
                      </p>
                      <p className="text-xs text-[#1E63FF] font-semibold mt-1.5">
                        {nomeQuestionario(campanha.questionarioId)}
                      </p>
                      <div className="flex gap-4 mt-3 text-xs text-slate-600 flex-wrap">
                        <span>
                          📅{" "}
                          {campanha.dataInicio
                            ? new Date(campanha.dataInicio).toLocaleDateString(
                                "pt-BR"
                              )
                            : "—"}
                        </span>
                        <span>
                          👥 {campanha.participantesConvidados.length}{" "}
                          convidados
                        </span>
                        <span
                          className={`px-2 py-1 rounded font-semibold ${
                            campanha.status === "ativa"
                              ? "bg-green-100 text-green-700"
                              : campanha.status === "encerrada" ||
                                campanha.status === "analisada"
                              ? "bg-slate-100 text-slate-700"
                              : "bg-blue-100 text-[#1E63FF]"
                          }`}
                        >
                          {campanha.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setCampanhaParaConvidar(campanha)}
                      className="shrink-0 bg-[#081D34] hover:bg-[#0d2847] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150"
                    >
                      <QrCode className="w-3.5 h-3.5" /> Convidar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {QUESTIONARIOS_DISPONIVEIS.map((questionario) => (
            <QuestionarioCard
              key={questionario.id}
              questionario={questionario}
            />
          ))}
        </div>
      )}

      {/* MODAL — NOVA CAMPANHA (wizard: escolhe instrumento + público-alvo) */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                Nova Campanha COPSOQ II
              </h3>
              <button
                onClick={() => setModalAberto(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSalvarCampanha}
              className="p-6 space-y-4 text-xs"
            >
              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Nome da Campanha *
                </label>
                <input
                  required
                  type="text"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full border rounded p-1.5 focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40 focus:border-[#1E63FF]"
                  placeholder="Ex: Avaliação Psicossocial 2026 — Matriz"
                />
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Descrição
                </label>
                <textarea
                  rows={2}
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                  className="w-full border rounded p-1.5 resize-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Instrumento (Questionário) *
                </label>
                <select
                  required
                  value={form.questionarioId}
                  onChange={(e) =>
                    setForm({ ...form, questionarioId: e.target.value })
                  }
                  className="w-full border rounded p-1.5 bg-white"
                >
                  <option value="">Selecione um instrumento...</option>
                  {QUESTIONARIOS_DISPONIVEIS.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.nome} ({q.versao})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Unidade
                  </label>
                  <select
                    value={form.unidadeId}
                    onChange={(e) =>
                      setForm({ ...form, unidadeId: e.target.value })
                    }
                    className="w-full border rounded p-1.5 bg-white"
                  >
                    {unidades.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.nome}
                      </option>
                    ))}
                  </select>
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
                        status: e.target.value as StatusCampanha,
                      })
                    }
                    className="w-full border rounded p-1.5 bg-white"
                  >
                    {STATUS_CAMPANHA_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Data de Início
                  </label>
                  <input
                    type="date"
                    value={form.dataInicio}
                    onChange={(e) =>
                      setForm({ ...form, dataInicio: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Data de Fim
                  </label>
                  <input
                    type="date"
                    value={form.dataFim}
                    onChange={(e) =>
                      setForm({ ...form, dataFim: e.target.value })
                    }
                    className="w-full border rounded p-1.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase block mb-1">
                  Participantes Convidados ({convidadosSelecionados.size}{" "}
                  selecionado(s))
                </label>
                {participantes.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px]">
                    Nenhum participante cadastrado ainda — cadastre em Empresa &
                    Pessoas.
                  </p>
                ) : (
                  <div className="border rounded max-h-40 overflow-y-auto divide-y">
                    {participantes.map((p) => (
                      <label
                        key={p.id}
                        className="flex items-center gap-2 p-2 hover:bg-slate-50 cursor-pointer text-[11px]"
                      >
                        <input
                          type="checkbox"
                          checked={convidadosSelecionados.has(p.id)}
                          onChange={() => toggleConvidado(p.id)}
                        />
                        {p.nome}
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="px-4 py-2 bg-slate-200 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] text-white rounded-lg font-bold transition-colors duration-150"
                >
                  Criar Campanha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL — CONVIDAR (link público + QR code, sem necessidade de login) */}
      {campanhaParaConvidar && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                Convidar Participantes
              </h3>
              <button
                onClick={() => setCampanhaParaConvidar(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-center">
              <p className="text-xs text-slate-500">
                Compartilhe este link ou QR code com os trabalhadores. A
                resposta é <strong>totalmente anônima</strong> — não é
                necessário login.
              </p>

              <div className="bg-white border border-slate-200 rounded-xl p-3 inline-block">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    gerarLinkPortal(campanhaParaConvidar)
                  )}`}
                  alt="QR Code da pesquisa"
                  className="w-40 h-40"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-left">
                <p className="text-[10px] text-slate-500 break-all font-mono">
                  {gerarLinkPortal(campanhaParaConvidar)}
                </p>
              </div>

              <button
                onClick={() =>
                  handleCopiarLink(gerarLinkPortal(campanhaParaConvidar))
                }
                className="w-full bg-[#1E63FF] hover:bg-[#1650cc] text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-colors duration-150"
              >
                {linkCopiado ? (
                  <>
                    <Check className="w-4 h-4" /> Link Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copiar Link
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

// ==========================================================================
// SEÇÃO: PLANO DE AÇÃO INTELIGENTE (geração automática a partir da Biblioteca)
// ==========================================================================
const SecaoPlanosDeAcao: React.FC<{
  campanhas: Campanha[];
  planos: PlanoAcaoPsicossocial[];
  setPlanos: (p: PlanoAcaoPsicossocial[]) => void;
}> = ({ campanhas, planos, setPlanos }) => {
  const [campanhaParaGerar, setCampanhaParaGerar] = useState<Campanha | null>(
    null
  );
  const [acoesSelecionadas, setAcoesSelecionadas] = useState<Set<string>>(
    new Set()
  );

  const abrirGeradorParaCampanha = (campanha: Campanha) => {
    const questionario = QUESTIONARIOS_DISPONIVEIS.find(
      (q) => q.id === campanha.questionarioId
    );
    const domainIds = new Set((questionario?.dominios || []).map((d) => d.id));
    const candidatas = BIBLIOTECA_ACOES.filter((a) =>
      a.dominiosAplicaveis.some((d) => domainIds.has(d))
    );
    setAcoesSelecionadas(new Set(candidatas.map((a) => a.id)));
    setCampanhaParaGerar(campanha);
  };

  const questionarioDaCampanhaAtual = campanhaParaGerar
    ? QUESTIONARIOS_DISPONIVEIS.find(
        (q) => q.id === campanhaParaGerar.questionarioId
      )
    : undefined;

  const domainIdsCampanhaAtual = new Set(
    (questionarioDaCampanhaAtual?.dominios || []).map((d) => d.id)
  );

  const acoesCandidatas = BIBLIOTECA_ACOES.filter((a) =>
    a.dominiosAplicaveis.some((d) => domainIdsCampanhaAtual.has(d))
  );

  const toggleAcao = (id: string) => {
    setAcoesSelecionadas((prev) => {
      const novo = new Set(prev);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  };

  const confirmarGeracao = () => {
    if (!campanhaParaGerar || !questionarioDaCampanhaAtual) return;
    const planoId = crypto.randomUUID();
    const agora = new Date().toISOString();

    const novasAcoes: AcaoPsicossocial[] = acoesCandidatas
      .filter((a) => acoesSelecionadas.has(a.id))
      .map((acaoBib) => {
        const dominio =
          questionarioDaCampanhaAtual.dominios.find((d) =>
            acaoBib.dominiosAplicaveis.includes(d.id)
          ) || questionarioDaCampanhaAtual.dominios[0];
        return {
          id: crypto.randomUUID(),
          planejamentoId: planoId,
          dominioId: dominio?.id || "",
          dominioNome: dominio?.nome || "",
          titulo: acaoBib.titulo,
          descricao: acaoBib.descricao,
          responsavel: "",
          prazo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 10),
          status: "pendente" as const,
          prioridade: "media" as const,
          dataUltimaAtualizacao: agora,
          historico: [
            {
              id: crypto.randomUUID(),
              data: agora,
              tipo: "criacao" as const,
              usuario: "Sistema",
              descricao:
                "Ação sugerida automaticamente a partir da Biblioteca de Ações Recomendadas.",
            },
          ],
        };
      });

    const novoPlano: PlanoAcaoPsicossocial = {
      id: planoId,
      campanhaId: campanhaParaGerar.id,
      unidadeId: campanhaParaGerar.unidadeId,
      dataGeracao: agora,
      nomeResponsavel: "",
      acoes: novasAcoes,
      statusGeral: "planejamento",
    };

    setPlanos([novoPlano, ...planos]);
    setCampanhaParaGerar(null);
  };

  return (
    <section>
      <h2 className="text-lg font-bold text-slate-800 mb-1">
        Plano de Ação Inteligente
      </h2>
      <p className="text-xs text-slate-400 mb-4">
        Gere sugestões de ação automaticamente a partir da Biblioteca, cruzando
        os domínios do instrumento usado em cada campanha.
      </p>

      {/* Campanhas ainda sem plano — CTA de geração */}
      {campanhas.filter((c) => !planos.some((p) => p.campanhaId === c.id))
        .length > 0 && (
        <div className="mb-6 space-y-2">
          {campanhas
            .filter((c) => !planos.some((p) => p.campanhaId === c.id))
            .map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-lg p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {c.nome}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Ainda sem plano de ação gerado
                  </p>
                </div>
                <button
                  onClick={() => abrirGeradorParaCampanha(c)}
                  className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Gerar Plano
                </button>
              </div>
            ))}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        {planos.length === 0 ? (
          <p className="text-slate-600 text-center py-8">
            Nenhum plano de ação criado. Crie uma campanha e gere um plano.
          </p>
        ) : (
          <div className="space-y-4">
            {planos.map((plano) => {
              const campanhaDoPlano = campanhas.find(
                (c) => c.id === plano.campanhaId
              );
              const atrasadas = plano.acoes.filter(
                (a) => calcularStatusEfetivoAcao(a) === "atrasado"
              ).length;
              return (
                <div
                  key={plano.id}
                  className="border border-slate-200 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-slate-900">
                      {campanhaDoPlano?.nome || `Plano ${plano.id.slice(0, 8)}`}
                    </h3>
                    <span
                      className={`text-xs px-2 py-1 rounded font-semibold ${
                        plano.statusGeral === "concluido"
                          ? "bg-green-100 text-green-700"
                          : plano.statusGeral === "em_andamento"
                          ? "bg-blue-100 text-[#1E63FF]"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {plano.statusGeral.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mb-2">
                    {plano.acoes.length} ação(ões)
                    {plano.nomeResponsavel &&
                      ` · Responsável: ${plano.nomeResponsavel}`}
                  </p>
                  {atrasadas > 0 && (
                    <p className="text-xs text-red-600 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> {atrasadas}{" "}
                      ação(ões) atrasada(s)
                    </p>
                  )}
                  <ul className="mt-3 space-y-1.5">
                    {plano.acoes.map((acao) => {
                      const statusEfetivo = calcularStatusEfetivoAcao(acao);
                      return (
                        <li
                          key={acao.id}
                          className="flex items-center justify-between text-[11px] border-t border-slate-50 pt-1.5"
                        >
                          <span className="text-slate-700">
                            {acao.titulo}
                            <span className="text-slate-400">
                              {" "}
                              — {acao.dominioNome}
                            </span>
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded font-semibold shrink-0 ${
                              statusEfetivo === "concluido"
                                ? "bg-green-100 text-green-700"
                                : statusEfetivo === "atrasado"
                                ? "bg-red-100 text-red-700"
                                : statusEfetivo === "em_andamento"
                                ? "bg-blue-100 text-[#1E63FF]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {statusEfetivo}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL — GERAR PLANO AUTOMÁTICO */}
      {campanhaParaGerar && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" /> Gerar Plano
                  de Ação
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {campanhaParaGerar.nome}
                </p>
              </div>
              <button
                onClick={() => setCampanhaParaGerar(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-xs">
              <p className="text-slate-500">
                Ações da Biblioteca aplicáveis aos domínios de{" "}
                <strong>{questionarioDaCampanhaAtual?.nome}</strong>. Desmarque
                as que não fazem sentido para este contexto.
              </p>

              {acoesCandidatas.length === 0 ? (
                <p className="text-slate-400 italic py-4 text-center">
                  Nenhuma ação da Biblioteca corresponde aos domínios deste
                  instrumento ainda.
                </p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {acoesCandidatas.map((acao) => (
                    <label
                      key={acao.id}
                      className="flex items-start gap-2.5 border border-slate-200 rounded-lg p-3 cursor-pointer hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={acoesSelecionadas.has(acao.id)}
                        onChange={() => toggleAcao(acao.id)}
                      />
                      <div>
                        <p className="font-semibold text-slate-900">
                          {acao.titulo}
                        </p>
                        <p className="text-slate-500 text-[11px] mt-0.5">
                          {acao.descricao}
                        </p>
                        <div className="flex gap-1.5 mt-1.5">
                          <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">
                            Esforço: {acao.esforcoImplementacao}
                          </span>
                          <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                            Efetividade: {acao.efetividadeEstimada}
                          </span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setCampanhaParaGerar(null)}
                  className="px-4 py-2 bg-slate-200 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmarGeracao}
                  disabled={acoesSelecionadas.size === 0}
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors duration-150"
                >
                  Criar Plano com {acoesSelecionadas.size} Ação(ões)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

// ==========================================================================
// SEÇÃO: CONFORMIDADE & AUDITORIA NR-01 (NOVA)
// ==========================================================================
const SecaoConformidade: React.FC<{
  unidades: UnidadeOrganizacional[];
  participantes: Participante[];
  campanhas: Campanha[];
  planos: PlanoAcaoPsicossocial[];
}> = ({ unidades, participantes, campanhas, planos }) => {
  const acoesAtrasadas = planos
    .flatMap((p) => p.acoes)
    .some((a) => calcularStatusEfetivoAcao(a) === "atrasado");

  const itens = [
    {
      label: "Estrutura organizacional cadastrada",
      ok: unidades.length > 0,
      detalhe: `${unidades.length} unidade(s) cadastrada(s)`,
    },
    {
      label: "Participantes cadastrados",
      ok: participantes.length > 0,
      detalhe: `${participantes.length} participante(s)`,
    },
    {
      label: "Ao menos uma campanha de avaliação criada",
      ok: campanhas.length > 0,
      detalhe: `${campanhas.length} campanha(s)`,
    },
    {
      label: "Ao menos uma campanha concluída ou analisada",
      ok: campanhas.some(
        (c) => c.status === "encerrada" || c.status === "analisada"
      ),
      detalhe: `${
        campanhas.filter(
          (c) => c.status === "encerrada" || c.status === "analisada"
        ).length
      } concluída(s)`,
    },
    {
      label: "Plano de ação psicossocial existente",
      ok: planos.length > 0,
      detalhe: `${planos.length} plano(s)`,
    },
    {
      label: "Nenhuma ação de plano está atrasada",
      ok: !acoesAtrasadas,
      detalhe: acoesAtrasadas
        ? "Existem ações atrasadas — ver aba Plano de Ação"
        : "Em dia",
    },
  ];

  const percentual = Math.round(
    (itens.filter((i) => i.ok).length / itens.length) * 100
  );

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-1">
          Conformidade & Auditoria NR-01
        </h2>
        <p className="text-xs text-slate-400">
          Checklist objetivo do que a Portaria MTE 1.419/2024 exige para
          defensabilidade em fiscalização — a fase punitiva já está em vigor
          desde 26/05/2026.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-4 mb-5">
          <div className="relative w-16 h-16 shrink-0">
            <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="3"
              />
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke={
                  percentual === 100
                    ? "#18C29C"
                    : percentual >= 50
                    ? "#f59e0b"
                    : "#ef4444"
                }
                strokeWidth="3"
                strokeDasharray={`${percentual * 0.974} 100`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-900">
              {percentual}%
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {percentual === 100
                ? "Conformidade completa nos itens mapeados"
                : "Conformidade parcial — itens pendentes abaixo"}
            </p>
            <p className="text-xs text-slate-500">
              {itens.filter((i) => i.ok).length} de {itens.length} itens
              atendidos
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {itens.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-3 p-3 rounded-lg border ${
                item.ok
                  ? "bg-emerald-50 border-emerald-100"
                  : "bg-red-50 border-red-100"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  item.ok
                    ? "bg-emerald-500 text-white"
                    : "bg-red-400 text-white"
                }`}
              >
                {item.ok ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <X className="w-3 h-3" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-slate-800">
                  {item.label}
                </p>
                <p className="text-[11px] text-slate-500">{item.detalhe}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-[11px] text-slate-500 leading-relaxed">
        <strong className="text-slate-700">Nota técnica:</strong> este checklist
        cobre os itens estruturais mínimos rastreáveis pelo sistema. Ele não
        substitui a análise de um profissional habilitado sobre a adequação
        metodológica do PGR à Portaria MTE 1.419/2024. O dossiê de auditoria
        completo (com timeline detalhado e certificado exportável) está no
        roadmap de próximas versões.
      </div>
    </section>
  );
};

// ==========================================================================
// CARD DE QUESTIONÁRIO — expansível, mostra domínios/dimensões de cada versão
// do COPSOQ II disponível na plataforma (Curta BR, Média PT, Simplificada).
// ==========================================================================
interface QuestionarioCardProps {
  questionario: Questionario;
}

const QuestionarioCard: React.FC<QuestionarioCardProps> = ({
  questionario,
}) => {
  const [aberto, setAberto] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <button
        onClick={() => setAberto(!aberto)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors duration-150"
      >
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 text-[#1E63FF] p-2 rounded-lg shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {questionario.nome}
            </h3>
            <p className="text-xs text-slate-500">{questionario.versao}</p>
          </div>
        </div>
        {aberto ? (
          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>

      {aberto && (
        <div className="px-5 pb-5 space-y-4 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-600">{questionario.descricao}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {questionario.dominios.map((dominio) => {
              const perguntasDoDominio = questionario.perguntas.filter(
                (p) => p.dominioId === dominio.id
              );
              const dimensoes = Array.from(
                new Set(
                  perguntasDoDominio.map((p) => p.dimensaoNome).filter(Boolean)
                )
              );
              return (
                <div
                  key={dominio.id}
                  className="border-l-4 p-3 rounded bg-slate-50"
                  style={{ borderColor: dominio.cor || "#3b82f6" }}
                >
                  <h4 className="font-semibold text-slate-900 text-sm">
                    {dominio.nome}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {dominio.descricao}
                  </p>
                  {dimensoes.length > 0 && (
                    <p className="text-[10px] text-slate-400 mt-1.5">
                      {dimensoes.join(" · ")}
                    </p>
                  )}
                  <span className="text-[10px] text-slate-400 font-semibold block mt-1">
                    {perguntasDoDominio.length} item(ns)
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100">
            <span>{questionario.perguntas.length} itens no total</span>
            {questionario.fonte && (
              <span className="italic text-right max-w-md">
                {questionario.fonte}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GestaoPsicossocial;
