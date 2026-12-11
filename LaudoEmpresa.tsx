import React, { useEffect, useMemo, useState } from "react";
import {
  FileBarChart,
  Printer,
  Sparkles,
  Building2,
  FolderKanban,
  AlertTriangle,
  Target,
  BookOpen,
  Users2,
  Layers,
  ShieldCheck,
  HeartPulse,
} from "lucide-react";
import { Empresa } from "./Empresatypes";
import { Projeto } from "./Projetotypes";
import { Cargo } from "./Cargotypes";
import { AEPConcluida } from "./AEPConcluidatypes";
import { LaudoEmpresaTextos } from "./LaudoEmpresatypes";
import { MACRO_AREAS, MacroAreaId } from "./Macroareas";
import { Campanha } from "./Gestaopsicossocialtypes";
import { QUESTIONARIO_COPSOQ_MEDIA_PT } from "./Gestaopsicossocialdata";
import { calcularEscoresPorDominioMediaPT } from "./copsoqCalculo";
import { supabase } from "./supabaseClient";
import {
  AcaoAEP,
  StatusAcaoAEP,
  PrioridadeAcaoAEP,
  calcularStatusEfetivoAcaoAEP,
} from "./PlanoAcaotypes";
import {
  NivelRisco,
  ORDEM_NIVEIS_RISCO,
  PRIORIDADE_POR_NIVEL,
  migrarNivelAntigo,
} from "./matrizRiscoAEP";

// ==========================================================================
// LAUDO ERGONÔMICO DA EMPRESA — documento consolidado do Projeto.
// Etapa 10 — RECONSTRUÇÃO (estrutura corporativa robusta).
//
// Não é mais só um resumo com 3 caixas de texto: agora é um documento-mãe
// de verdade, seguindo a lógica "Diagnóstico Corporativo → Inventário
// Ergonômico → AEP por cargo → Plano de ação", sem tentar repetir as 400
// AEPs individuais aqui dentro (elas continuam consultáveis à parte).
//
// DECISÕES TOMADAS COM O USUÁRIO NESTA RECONSTRUÇÃO:
// - AET foi removida deste documento (não faz parte do produto vendido
//   agora — ver gate de admin em App.tsx). Este laudo cobre só AEP +
//   Fatores Psicossociais.
// - O vínculo Cargo↔AEP é feito por CORRESPONDÊNCIA DE TEXTO (comparando
//   cargo.nome com metadata.cargoFuncao/identificacaoPosto da AEP), não por
//   um ID de verdade — decisão consciente do usuário, sabendo que isso pode
//   ficar impreciso em alguns casos. Está sinalizado na própria tela.
// ==========================================================================

// Matriz de 5 níveis (ver matrizRiscoAEP.ts). Perigos antigos com o rótulo
// "Moderado" são convertidos para "Médio" ao entrar em `todosPerigos`.
const RISCO_COLOR: Record<NivelRisco, string> = {
  Crítico: "bg-red-600",
  "Muito Alto": "bg-orange-600",
  Alto: "bg-orange-500",
  Médio: "bg-amber-500",
  Baixo: "bg-green-600",
};

// Do mais grave para o menos grave — ordem da Matriz de Priorização.
const NIVEIS_DO_MAIS_GRAVE: NivelRisco[] = [...ORDEM_NIVEIS_RISCO].reverse();

const NIVEIS_QUE_EXIGEM_ACAO: NivelRisco[] = ["Alto", "Muito Alto", "Crítico"];

const PSICO_RISCO_COLOR: Record<string, string> = {
  verde: "#18C29C",
  amarela: "#eab308",
  laranja: "#f97316",
  vermelho: "#ef4444",
};

const PRIORIDADE_LABEL: Record<PrioridadeAcaoAEP, string> = {
  critica: "Crítica",
  alta: "Alta",
  media: "Média",
  baixa: "Baixa",
};

const STATUS_ACAO_LABEL: Record<StatusAcaoAEP, string> = {
  pendente: "Pendente",
  em_andamento: "Em Andamento",
  concluido: "Concluído",
  atrasado: "Atrasado",
};

const STATUS_ACAO_COLOR: Record<StatusAcaoAEP, string> = {
  pendente: "bg-slate-100 text-slate-600",
  em_andamento: "bg-blue-100 text-[#1E63FF]",
  concluido: "bg-emerald-100 text-emerald-700",
  atrasado: "bg-red-100 text-red-700",
};

interface LaudoEmpresaProps {
  empresa: Empresa;
  projeto: Projeto;
  cargos: Cargo[];
  aepsConcluidas: AEPConcluida[];
  campanhas: Campanha[];
  acoesAEP: AcaoAEP[];
  textos: LaudoEmpresaTextos;
  onChangeTextos: (textos: LaudoEmpresaTextos) => void;
  onVisualizarAEP: (aepId: string) => void;
}

export const LaudoEmpresa: React.FC<LaudoEmpresaProps> = ({
  empresa,
  projeto,
  cargos,
  aepsConcluidas,
  campanhas,
  acoesAEP,
  textos,
  onChangeTextos,
  onVisualizarAEP,
}) => {
  // ========== PERIGOS CONSOLIDADOS (todas as AEPs concluídas) ==========
  // Cada perigo carrega junto a origem (cargo/função da AEP de onde veio),
  // pra ficar claro no Diagnóstico e na Matriz de Priorização onde aquele
  // risco foi identificado — não só "o quê", mas "em qual cargo/atividade".
  const todosPerigos = useMemo(
    () =>
      aepsConcluidas.flatMap((a) =>
        a.entries.map((p) => ({
          ...p,
          riskLevel: migrarNivelAntigo(p.riskLevel as string),
          // Código da Taxonomia (ex.: "OT-01"). Perigos antigos não têm.
          perigoCodigo:
            (p as { perigoCodigo?: string }).perigoCodigo || "",
          origemCargoFuncao:
            a.metadata.cargoFuncao ||
            a.metadata.identificacaoPosto ||
            "Cargo/função não informado",
          origemAepId: a.id,
        }))
      ),
    [aepsConcluidas]
  );

  const riscoContagem = useMemo(() => {
    const base: Record<NivelRisco, number> = {
      Crítico: 0,
      "Muito Alto": 0,
      Alto: 0,
      Médio: 0,
      Baixo: 0,
    };
    todosPerigos.forEach((p) => {
      base[p.riskLevel] = (base[p.riskLevel] || 0) + 1;
    });
    return base;
  }, [todosPerigos]);

  const principaisFatores = useMemo(() => {
    const freq = new Map<string, number>();
    todosPerigos.forEach((p) =>
      freq.set(p.hazard, (freq.get(p.hazard) || 0) + 1)
    );
    return Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [todosPerigos]);

  const recomendacoesUnicas = useMemo(() => {
    return Array.from(
      new Set(todosPerigos.map((p) => p.recommendations).filter(Boolean))
    );
  }, [todosPerigos]);

  const totalPerigos = todosPerigos.length;
  const maxRisco = Math.max(1, ...Object.values(riscoContagem));

  // ========== DIAGNÓSTICO POR CATEGORIA (macroárea NR-17) ==========
  const diagnosticoPorMacroArea = useMemo(() => {
    return Object.values(MACRO_AREAS).map((area) => {
      const perigosDaArea = todosPerigos.filter(
        (p) => p.macroAreaId === area.id
      );
      const criticosOuAltos = perigosDaArea.filter(
        (p) => NIVEIS_QUE_EXIGEM_ACAO.includes(p.riskLevel)
      ).length;
      return {
        area,
        total: perigosDaArea.length,
        criticosOuAltos,
        principais: perigosDaArea.slice(0, 3),
      };
    });
  }, [todosPerigos]);

  // ========== MATRIZ DE PRIORIZAÇÃO (5 níveis) ==========
  const matrizPriorizacao = useMemo(() => {
    const porNivel: Record<NivelRisco, typeof todosPerigos> = {
      Crítico: [],
      "Muito Alto": [],
      Alto: [],
      Médio: [],
      Baixo: [],
    };
    todosPerigos.forEach((p) => porNivel[p.riskLevel]?.push(p));
    return porNivel;
  }, [todosPerigos]);

  // ========== CARACTERIZAÇÃO DA ORGANIZAÇÃO (a partir dos Cargos) ==========
  const setoresUnicos = useMemo(
    () => Array.from(new Set(cargos.map((c) => c.setor).filter(Boolean))),
    [cargos]
  );
  const efetivoTotalMapeado = useMemo(
    () =>
      cargos.reduce((soma, c) => soma + (c.quantidadeTrabalhadores || 0), 0),
    [cargos]
  );

  // ========== INVENTÁRIO ERGONÔMICO CORPORATIVO ==========
  // Vínculo Cargo ↔ AEP por CORRESPONDÊNCIA DE TEXTO (decisão consciente,
  // ver nota no topo do arquivo) — pode não capturar 100% dos casos.
  const normalizar = (s: string) => s.trim().toLowerCase();

  const inventarioPorCargo = useMemo(() => {
    return cargos.map((cargo) => {
      const nomeCargoNorm = normalizar(cargo.nome);
      const aepsDoCargo = aepsConcluidas.filter((a) => {
        const alvo = normalizar(
          a.metadata.cargoFuncao || a.metadata.identificacaoPosto || ""
        );
        if (!alvo || !nomeCargoNorm) return false;
        return alvo.includes(nomeCargoNorm) || nomeCargoNorm.includes(alvo);
      });
      const perigosDoCargo = aepsDoCargo.flatMap((a) => a.entries);
      const piorRisco = perigosDoCargo.reduce<NivelRisco>((pior, p) => {
        const nivel = migrarNivelAntigo(p.riskLevel as string);
        return ORDEM_NIVEIS_RISCO.indexOf(nivel) >
          ORDEM_NIVEIS_RISCO.indexOf(pior)
          ? nivel
          : pior;
      }, "Baixo");
      return {
        cargo,
        aepsDoCargo,
        qtdPerigos: perigosDoCargo.length,
        piorRisco: perigosDoCargo.length > 0 ? piorRisco : null,
      };
    });
  }, [cargos, aepsConcluidas]);

  const cargosComAEP = inventarioPorCargo.filter(
    (i) => i.aepsDoCargo.length > 0
  ).length;
  const coberturaAEP =
    cargos.length > 0 ? Math.round((cargosComAEP / cargos.length) * 100) : 0;

  // ========== FATORES PSICOSSOCIAIS (campanhas COPSOQ Média do projeto) ==========
  const campanhasCopsoqMedia = useMemo(
    () =>
      campanhas.filter(
        (c) => c.questionarioId === QUESTIONARIO_COPSOQ_MEDIA_PT.id
      ),
    [campanhas]
  );

  const [respostasPsicoPorCampanha, setRespostasPsicoPorCampanha] = useState<
    Record<string, Record<string, number>[]>
  >({});
  const [carregandoPsico, setCarregandoPsico] = useState(false);

  useEffect(() => {
    const ids = campanhasCopsoqMedia.map((c) => c.id);
    if (ids.length === 0) {
      setRespostasPsicoPorCampanha({});
      return;
    }
    let cancelado = false;
    setCarregandoPsico(true);
    supabase
      .from("respostas_psicossociais")
      .select("campanha_id, respostas")
      .in("campanha_id", ids)
      .then(({ data, error }) => {
        if (cancelado) return;
        setCarregandoPsico(false);
        if (error) {
          console.error(
            "Erro ao carregar respostas psicossociais:",
            error.message
          );
          return;
        }
        const agrupado: Record<string, Record<string, number>[]> = {};
        (data || []).forEach((linha: any) => {
          const cId = linha.campanha_id as string;
          if (!agrupado[cId]) agrupado[cId] = [];
          agrupado[cId].push(linha.respostas as Record<string, number>);
        });
        setRespostasPsicoPorCampanha(agrupado);
      });
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campanhasCopsoqMedia.map((c) => c.id).join(",")]);

  const linhasPsico = useMemo(() => {
    return campanhasCopsoqMedia
      .map((c) => {
        const respostas = respostasPsicoPorCampanha[c.id] || [];
        if (respostas.length === 0) return null;
        return {
          campanha: c,
          totalRespondentes: respostas.length,
          taxaParticipacao:
            c.participantesConvidados.length > 0
              ? Math.round(
                  (respostas.length / c.participantesConvidados.length) * 100
                )
              : null,
          escores: calcularEscoresPorDominioMediaPT(
            respostas,
            QUESTIONARIO_COPSOQ_MEDIA_PT
          ),
        };
      })
      .filter((l): l is NonNullable<typeof l> => l !== null);
  }, [campanhasCopsoqMedia, respostasPsicoPorCampanha]);

  const escoresGeraisPsico = useMemo(() => {
    const todasRespostas = Object.values(respostasPsicoPorCampanha).flat();
    if (todasRespostas.length === 0) return [];
    return calcularEscoresPorDominioMediaPT(
      todasRespostas,
      QUESTIONARIO_COPSOQ_MEDIA_PT
    );
  }, [respostasPsicoPorCampanha]);

  const totalRespondentesPsico = Object.values(
    respostasPsicoPorCampanha
  ).reduce((soma, r) => soma + r.length, 0);

  // ========== PLANO DE AÇÃO DA AEP (ações reais, criadas na aba Plano de Ação) ==========
  // Mapa perigoId -> AEPConcluida.id, pra linkar cada ação de volta à AEP de
  // origem (quando a ação nasceu de um Perigo específico).
  const aepIdPorPerigoId = useMemo(() => {
    const mapa = new Map<string, string>();
    aepsConcluidas.forEach((a) => {
      a.entries.forEach((p) => mapa.set(p.id, a.id));
    });
    return mapa;
  }, [aepsConcluidas]);

  const acoesComStatusEfetivo = useMemo(
    () =>
      acoesAEP.map((a) => ({
        ...a,
        statusEfetivo: calcularStatusEfetivoAcaoAEP(a),
        origemAepId: a.perigoId ? aepIdPorPerigoId.get(a.perigoId) : undefined,
      })),
    [acoesAEP, aepIdPorPerigoId]
  );

  // ========== GERAÇÃO AUTOMÁTICA DO RESUMO EXECUTIVO ==========
  const gerarResumoAutomatico = () => {
    const texto =
      `Este laudo consolida os resultados da gestão ergonômica do projeto "${projeto.nome}", ` +
      `conduzido para ${
        empresa.nomeFantasia || empresa.razaoSocial
      }. Foram cadastrados ${cargos.length} cargo(s), com ${
        aepsConcluidas.length
      } de ${
        projeto.qtdPrevistaAEP
      } Avaliação(ões) Ergonômica(s) Preliminar(es) (AEP) concluída(s) até o momento, cobrindo ${coberturaAEP}% dos cargos mapeados. ` +
      `No total, foram identificados ${totalPerigos} fator(es) de risco ergonômico, distribuídos como: ${riscoContagem["Crítico"]} crítico(s), ${riscoContagem["Muito Alto"]} muito alto(s), ${riscoContagem.Alto} alto(s), ${riscoContagem["Médio"]} médio(s) e ${riscoContagem.Baixo} baixo(s). ` +
      `A classificação seguiu a matriz Severidade × Probabilidade de cinco níveis, com a probabilidade derivada da exigência da atividade e da eficácia das medidas de prevenção implementadas (NR-1, subitem 1.5.4.4.5.3).` +
      (linhasPsico.length > 0
        ? ` A avaliação de fatores psicossociais (COPSOQ II) recebeu ${totalRespondentesPsico} resposta(s) em ${linhasPsico.length} campanha(s).`
        : "");
    onChangeTextos({
      ...textos,
      resumoExecutivo: texto,
      atualizadoEm: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileBarChart className="w-6 h-6 text-[#1E63FF]" /> Laudo Ergonômico
            da Empresa
          </h1>
          <p className="text-sm text-slate-500">
            Documento corporativo consolidado — AEP + Fatores Psicossociais. Não
            substitui o laudo individual de cada AEP.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="bg-[#081D34] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-2 hover:bg-[#0d2847] transition-colors"
        >
          <Printer className="w-4 h-4" /> Imprimir / Baixar PDF
        </button>
      </div>

      <div
        id="print-area"
        className="bg-white border border-slate-200 rounded-xl p-8 space-y-6"
      >
        <div className="flex items-center gap-4 border-b-4 border-[#081D34] pb-3 mb-2">
          {empresa.logoUrl && (
            <img
              src={empresa.logoUrl}
              alt={empresa.nomeFantasia || empresa.razaoSocial}
              className="w-14 h-14 object-contain shrink-0"
            />
          )}
          <div>
            <h2 className="text-xl font-bold uppercase tracking-tight">
              Laudo Ergonômico da Empresa
            </h2>
            <p className="text-xs text-slate-500">
              {empresa.nomeFantasia || empresa.razaoSocial} — Gerado a partir do
              Dashboard do Projeto em {new Date().toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>

        {/* 1. IDENTIFICAÇÃO — DADOS DA EMPRESA E DO PROJETO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-2">
              <Building2 className="w-4 h-4 text-[#1E63FF]" /> Dados da Empresa
            </h3>
            <table className="w-full text-[11px]">
              <tbody>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Razão Social
                  </td>
                  <td>{empresa.razaoSocial}</td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Nome Fantasia
                  </td>
                  <td>{empresa.nomeFantasia}</td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    CNPJ
                  </td>
                  <td>{empresa.cnpj}</td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Cidade/UF
                  </td>
                  <td>
                    {empresa.cidade} / {empresa.estado}
                  </td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Responsável
                  </td>
                  <td>
                    {empresa.responsavel} ({empresa.cargoResponsavel})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-2">
              <FolderKanban className="w-4 h-4 text-[#1E63FF]" /> Dados do
              Projeto
            </h3>
            <table className="w-full text-[11px]">
              <tbody>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Projeto
                  </td>
                  <td>{projeto.nome}</td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Consultor
                  </td>
                  <td>{projeto.consultor}</td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Responsável Técnico
                  </td>
                  <td>{projeto.responsavel}</td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Status
                  </td>
                  <td>{projeto.status}</td>
                </tr>
                <tr>
                  <td className="font-semibold text-slate-500 py-0.5 pr-2">
                    Prazo
                  </td>
                  <td>
                    {projeto.prazo
                      ? new Date(projeto.prazo).toLocaleDateString("pt-BR")
                      : "—"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. OBJETIVO E ESCOPO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-2">
            <Target className="w-4 h-4 text-[#1E63FF]" /> Objetivo e Escopo
          </h3>
          <textarea
            value={textos.objetivoEscopo || ""}
            onChange={(e) =>
              onChangeTextos({ ...textos, objetivoEscopo: e.target.value })
            }
            rows={3}
            placeholder="Por que este laudo foi elaborado, quais áreas/processos/populações estão cobertos, período da avaliação e limitações do estudo..."
            className="w-full border border-slate-200 rounded p-2 text-xs resize-none print:border-0"
          />
        </div>

        {/* 3. REFERENCIAL LEGAL E TÉCNICO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-2">
            <ShieldCheck className="w-4 h-4 text-[#1E63FF]" /> Referencial Legal
            e Técnico
          </h3>
          <textarea
            value={textos.referencialTecnico || ""}
            onChange={(e) =>
              onChangeTextos({ ...textos, referencialTecnico: e.target.value })
            }
            rows={3}
            placeholder="Ex: NR-01 (GRO/PGR), NR-17 (Ergonomia), normas ISO aplicáveis, NHO quando pertinente, métodos ergonômicos e outros referenciais adotados..."
            className="w-full border border-slate-200 rounded p-2 text-xs resize-none print:border-0"
          />
        </div>

        {/* 4. METODOLOGIA */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-2">
            <BookOpen className="w-4 h-4 text-[#1E63FF]" /> Metodologia
          </h3>
          <textarea
            value={textos.metodologia || ""}
            onChange={(e) =>
              onChangeTextos({ ...textos, metodologia: e.target.value })
            }
            rows={3}
            placeholder="Ex: levantamento documental, entrevistas, observação em campo, AEP, análise de organização do trabalho, avaliação biomecânica, avaliação de fatores psicossociais (COPSOQ II), critérios de classificação de risco..."
            className="w-full border border-slate-200 rounded p-2 text-xs resize-none print:border-0"
          />
        </div>

        {/* 5. CARACTERIZAÇÃO DA ORGANIZAÇÃO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-3">
            <Users2 className="w-4 h-4 text-[#1E63FF]" /> Caracterização da
            Organização
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center mb-3">
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {cargos.length}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Cargos Mapeados
              </span>
            </div>
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {setoresUnicos.length}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Setores
              </span>
            </div>
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {efetivoTotalMapeado}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Trabalhadores Mapeados
              </span>
            </div>
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {coberturaAEP}%
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Cobertura de AEP
              </span>
            </div>
          </div>
          {setoresUnicos.length > 0 && (
            <p className="text-[11px] text-slate-500">
              <strong className="text-slate-700">Setores mapeados:</strong>{" "}
              {setoresUnicos.join(", ")}
            </p>
          )}
        </div>

        {/* 6. RESUMO EXECUTIVO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2 print:hidden">
            <h3 className="text-xs font-black uppercase text-slate-700">
              Resumo Executivo
            </h3>
            <button
              onClick={gerarResumoAutomatico}
              className="flex items-center gap-1.5 text-[10px] font-bold text-[#1E63FF] hover:text-[#1650cc]"
            >
              <Sparkles className="w-3.5 h-3.5" /> Gerar automaticamente
            </button>
          </div>
          <textarea
            value={textos.resumoExecutivo}
            onChange={(e) =>
              onChangeTextos({ ...textos, resumoExecutivo: e.target.value })
            }
            rows={5}
            placeholder="Clique em 'Gerar automaticamente' ou escreva o resumo executivo aqui..."
            className="w-full border border-slate-200 rounded p-2 text-xs resize-none print:border-0"
          />
        </div>

        {/* 7. INDICADORES E ESTATÍSTICAS */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 mb-3">
            Indicadores e Estatísticas
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {cargos.length}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Cargos
              </span>
            </div>
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {aepsConcluidas.length}/{projeto.qtdPrevistaAEP}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                AEP Concluídas
              </span>
            </div>
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {totalPerigos}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Perigos Identificados
              </span>
            </div>
            <div className="bg-slate-50 rounded p-3">
              <span className="text-xl font-black text-slate-900 block">
                {totalRespondentesPsico}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Respostas Psicossociais
              </span>
            </div>
          </div>
        </div>

        {/* 8. INVENTÁRIO ERGONÔMICO CORPORATIVO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-1">
            <Layers className="w-4 h-4 text-[#1E63FF]" /> Inventário Ergonômico
            Corporativo
          </h3>
          <p className="text-[10px] text-slate-400 mb-3 print:hidden">
            O vínculo entre Cargo e AEP é feito por correspondência de texto
            (nome do cargo × cargo/função informado na AEP) — pode não capturar
            todos os casos com precisão.
          </p>
          {cargos.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhum cargo cadastrado ainda.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[10px] border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Cargo
                    </th>
                    <th className="text-left font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Setor
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Efetivo
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      AEP Realizada
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Perigos
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Classificação
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {inventarioPorCargo.map(
                    ({ cargo, aepsDoCargo, qtdPerigos, piorRisco }) => (
                      <tr key={cargo.id}>
                        <td className="p-2 border border-slate-200 font-semibold text-slate-800">
                          {cargo.nome}
                        </td>
                        <td className="p-2 border border-slate-200 text-slate-600">
                          {cargo.setor || "—"}
                        </td>
                        <td className="p-2 border border-slate-200 text-center text-slate-600">
                          {cargo.quantidadeTrabalhadores}
                        </td>
                        <td className="p-2 border border-slate-200 text-center">
                          {aepsDoCargo.length > 0 ? (
                            <span className="text-emerald-700 font-bold">
                              Sim
                            </span>
                          ) : (
                            <span className="text-slate-400">Não</span>
                          )}
                        </td>
                        <td className="p-2 border border-slate-200 text-center text-slate-600">
                          {qtdPerigos || "—"}
                        </td>
                        <td className="p-2 border border-slate-200 text-center">
                          {piorRisco ? (
                            <span
                              className={`text-white px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${RISCO_COLOR[piorRisco]}`}
                            >
                              {piorRisco}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 9. DIAGNÓSTICO POR CATEGORIA DE RISCO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 mb-3">
            Diagnóstico por Categoria de Risco
          </h3>
          {totalPerigos === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhuma AEP concluída ainda.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {diagnosticoPorMacroArea
                .filter((d) => d.total > 0)
                .map(({ area, total, criticosOuAltos, principais }) => (
                  <div
                    key={area.id}
                    className="border border-slate-100 rounded-lg p-3 bg-slate-50/50"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-bold text-slate-800">
                        {area.title}
                      </span>
                      <span className="text-[9px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full">
                        {total}
                      </span>
                    </div>
                    {criticosOuAltos > 0 && (
                      <p className="text-[9px] text-red-600 font-semibold mb-1">
                        {criticosOuAltos} em nível Alto ou superior
                      </p>
                    )}
                    <ul className="text-[10px] text-slate-600 space-y-1 list-disc list-inside">
                      {principais.map((p) => (
                        <li key={p.id}>
                          <span className="line-clamp-1">
                            {p.perigoCodigo ? `${p.perigoCodigo} — ` : ""}
                            {p.hazard}
                          </span>
                          <span className="block text-slate-400 italic pl-3.5">
                            {p.origemCargoFuncao}{" "}
                            <button
                              onClick={() => onVisualizarAEP(p.origemAepId)}
                              className="text-[#1E63FF] font-bold not-italic underline print:hidden"
                            >
                              Ver AEP
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* 10. MATRIZ DE PRIORIZAÇÃO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Matriz de
            Priorização
          </h3>
          {totalPerigos === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhuma AEP concluída ainda.
            </p>
          ) : (
            <div className="space-y-3">
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Classificação pela matriz Severidade × Probabilidade de cinco
                níveis. A probabilidade de cada perigo é derivada da exigência
                da atividade e da eficácia das medidas implementadas (NR-1,
                subitem 1.5.4.4.5.3). O número de trabalhadores expostos é
                critério adicional para elevar a prioridade (NR-1, subitem
                1.5.5.2.1.1).
              </p>
              {NIVEIS_DO_MAIS_GRAVE.map(
                (nivel, idx) => {
                  const perigos = matrizPriorizacao[nivel];
                  if (perigos.length === 0) return null;
                  return (
                    <div key={nivel}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span
                          className={`text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${RISCO_COLOR[nivel]}`}
                        >
                          Prioridade {idx + 1} — {nivel}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {perigos.length} item(ns)
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 italic mb-1.5 pl-2">
                        {PRIORIDADE_POR_NIVEL[nivel].encaminhamento}
                      </p>
                      <ul className="text-[10px] text-slate-600 space-y-1.5 list-disc list-inside pl-2">
                        {perigos.slice(0, 8).map((p) => (
                          <li key={p.id}>
                            {p.perigoCodigo ? `${p.perigoCodigo} — ` : ""}
                            {p.hazard}
                            <span className="block text-slate-400 italic pl-3.5">
                              {p.origemCargoFuncao}{" "}
                              <button
                                onClick={() => onVisualizarAEP(p.origemAepId)}
                                className="text-[#1E63FF] font-bold not-italic underline print:hidden"
                              >
                                Ver AEP
                              </button>
                            </span>
                          </li>
                        ))}
                        {perigos.length > 8 && (
                          <li className="text-slate-400 italic">
                            + {perigos.length - 8} outro(s)
                          </li>
                        )}
                      </ul>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>

        {/* 11. FATORES PSICOSSOCIAIS */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5 mb-1">
            <HeartPulse className="w-4 h-4 text-[#1E63FF]" /> Fatores
            Psicossociais
          </h3>
          <p className="text-[10px] text-slate-400 mb-3">
            Metodologia: COPSOQ II — Versão Média (76 itens, 8 domínios, 29
            subescalas), respostas 100% anônimas via Portal do Colaborador.
          </p>
          {carregandoPsico ? (
            <p className="text-[11px] text-slate-400 italic">Calculando...</p>
          ) : linhasPsico.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhuma campanha psicossocial (COPSOQ II — Versão Média) com
              respostas neste projeto ainda.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
                {escoresGeraisPsico.map((e) => (
                  <div
                    key={e.dominioId}
                    className="rounded-lg p-2 text-center"
                    style={{
                      backgroundColor: `${PSICO_RISCO_COLOR[e.nivelRisco]}15`,
                    }}
                  >
                    <p className="font-bold text-slate-500 uppercase leading-tight mb-1">
                      {e.dominioNome}
                    </p>
                    <p
                      className="text-sm font-black"
                      style={{ color: PSICO_RISCO_COLOR[e.nivelRisco] }}
                    >
                      {e.escore}
                    </p>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-600 uppercase mb-1">
                  Participação por campanha
                </p>
                <ul className="text-[10px] text-slate-600 space-y-0.5">
                  {linhasPsico.map((l) => (
                    <li key={l.campanha.id}>
                      {l.campanha.nome} — {l.totalRespondentes} resposta(s)
                      {l.taxaParticipacao !== null &&
                        ` (${l.taxaParticipacao}% de participação)`}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* 12. RECOMENDAÇÕES */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 mb-2">
            Resumo das Recomendações
          </h3>
          {recomendacoesUnicas.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhuma recomendação registrada ainda.
            </p>
          ) : (
            <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-700">
              {recomendacoesUnicas.map((rec, idx) => (
                <li key={idx}>{rec}</li>
              ))}
            </ul>
          )}
        </div>

        {/* 13. PLANO DE AÇÃO CORPORATIVO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 mb-2">
            Plano de Ação Corporativo
          </h3>
          {acoesComStatusEfetivo.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic mb-3">
              Nenhuma ação criada ainda. Use a aba "Plano de Ação" para gerar
              ações a partir dos perigos identificados ou criar manualmente.
            </p>
          ) : (
            <div className="overflow-x-auto mb-3">
              <table className="w-full text-[10px] border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Problema
                    </th>
                    <th className="text-left font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Ação
                    </th>
                    <th className="text-left font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Responsável
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Prioridade
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Prazo
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200">
                      Status
                    </th>
                    <th className="text-center font-bold text-slate-500 uppercase p-2 border border-slate-200 print:hidden">
                      AEP
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {acoesComStatusEfetivo.map((a) => (
                    <tr key={a.id}>
                      <td className="p-2 border border-slate-200 text-slate-800 font-semibold">
                        {a.problema}
                      </td>
                      <td className="p-2 border border-slate-200 text-slate-600">
                        {a.acao || "—"}
                      </td>
                      <td className="p-2 border border-slate-200 text-slate-600">
                        {a.responsavel || "—"}
                      </td>
                      <td className="p-2 border border-slate-200 text-center">
                        {PRIORIDADE_LABEL[a.prioridade]}
                      </td>
                      <td className="p-2 border border-slate-200 text-center text-slate-600">
                        {a.prazo
                          ? new Date(a.prazo).toLocaleDateString("pt-BR")
                          : "—"}
                      </td>
                      <td className="p-2 border border-slate-200 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                            STATUS_ACAO_COLOR[a.statusEfetivo]
                          }`}
                        >
                          {STATUS_ACAO_LABEL[a.statusEfetivo]}
                        </span>
                      </td>
                      <td className="p-2 border border-slate-200 text-center print:hidden">
                        {a.origemAepId ? (
                          <button
                            onClick={() => onVisualizarAEP(a.origemAepId!)}
                            className="text-[#1E63FF] font-bold underline text-[9px]"
                          >
                            Ver AEP
                          </button>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
            Observações Complementares
          </label>
          <textarea
            value={textos.planoGeral}
            onChange={(e) =>
              onChangeTextos({ ...textos, planoGeral: e.target.value })
            }
            rows={3}
            placeholder="Observações adicionais sobre o plano de ação..."
            className="w-full border border-slate-200 rounded p-2 text-xs resize-none print:border-0"
          />
        </div>

        {/* 14. CONCLUSÃO */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 mb-2">
            Conclusão
          </h3>
          <textarea
            value={textos.conclusoes}
            onChange={(e) =>
              onChangeTextos({ ...textos, conclusoes: e.target.value })
            }
            rows={4}
            placeholder="Situação ergonômica geral da empresa, onde estão os maiores riscos, quais processos precisam de aprofundamento e o nível de maturidade da gestão ergonômica..."
            className="w-full border border-slate-200 rounded p-2 text-xs resize-none print:border-0"
          />
        </div>

        {/* 15. ANEXOS */}
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="text-xs font-black uppercase text-slate-700 mb-2">
            Anexos
          </h3>
          <p className="text-[10px] text-slate-500 mb-2">
            Documentos individuais — clique em "Ver AEP" para abrir a
            visualização completa de qualquer uma:
          </p>
          <div>
            <span className="font-bold text-slate-600 block mb-1 text-[11px]">
              AEPs Concluídas ({aepsConcluidas.length})
            </span>
            {aepsConcluidas.length === 0 ? (
              <p className="text-slate-400 italic text-[11px]">Nenhuma.</p>
            ) : (
              <ul className="list-disc list-inside text-slate-700 space-y-0.5 text-[11px]">
                {aepsConcluidas.map((a) => (
                  <li key={a.id}>
                    {a.metadata.cargoFuncao ||
                      a.metadata.identificacaoPosto ||
                      "AEP sem título"}{" "}
                    — {new Date(a.concluidoEm).toLocaleDateString("pt-BR")}{" "}
                    <button
                      onClick={() => onVisualizarAEP(a.id)}
                      className="text-[#1E63FF] font-bold underline print:hidden"
                    >
                      Ver AEP
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaudoEmpresa;