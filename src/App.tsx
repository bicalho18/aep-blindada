import React, { useState, useMemo, useEffect, useRef } from "react";
import { AnaliseFerramentasHub } from "./AnaliseFerramentasHub";
import {
  RulaEntry,
  createEmptyRulaEntry,
  calculateRula,
  getRulaClassification,
} from "./rulaEngine";
import {
  NioshEntry,
  createEmptyNioshEntry,
  calculateNiosh,
  getNioshClassification,
  LOAD_CONSTANTS,
} from "./nioshEngine";
import {
  NasaTlxEntry,
  createEmptyNasaTlxEntry,
  calculateNasaTlx,
  getNasaTlxClassification,
  FACTORS,
  FactorKey,
} from "./nasaTlxEngine";
import {
  MooreGargEntry,
  createEmptyMooreGargEntry,
  calculateMooreGarg,
  getMooreGargClassification,
} from "./mooreGargEngine";
import {
  RodgersEntry,
  createEmptyRodgersEntry,
  calculateRodgers,
} from "./rodgersEngine";
import {
  NHO11Entry,
  createEmptyNHO11Entry,
  calcularNHO11,
  CLASSIFICACAO_LABELS,
} from "./nho11Engine";
import { LoginScreen, ErgonomistaUser } from "./LoginScreen";
import { LandingPage } from "./LandingPage";
import { PortalColaborador } from "./PortalColaborador";
import { supabase } from "./supabaseClient";
import { useProjetoDado } from "./useProjetoDado";
import { LOGO_FUNDO_ESCURO } from "./brandAssets";
import { AdminPanel } from "./AdminPanel";
import { Empresa, createEmptyEmpresa } from "./Empresatypes";
import { EmpresasDashboard } from "./EmpresasDashboard";
import { Projeto, createEmptyProjeto } from "./Projetotypes";
import { ProjetosDashboard } from "./ProjetosDashboard";
import {
  AEPConcluida,
  AEPDocMetadata,
  createEmptyAEPDocMetadata,
  createAEPConcluida,
} from "./AEPConcluidatypes";
import { AEPsConcluidasPanel } from "./AEPsConcluidasPanel";
import { Cargo } from "./Cargotypes";
import { CargosPanel } from "./CargosPanel";
import { DashboardProjeto } from "./DashboardProjeto";
import {
  AETEntry,
  AETConcluida,
  createEmptyAETEntry,
  createAETConcluida,
} from "./AETtypes";
import { AETMethod } from "./AETMethod";
import { AETsConcluidasPanel } from "./AETsConcluidasPanel";
import {
  LaudoEmpresaTextos,
  createEmptyLaudoEmpresaTextos,
} from "./LaudoEmpresatypes";
import { LaudoEmpresa } from "./LaudoEmpresa";
import { PlanoAcaoAEP } from "./PlanoAcaoAEP";
import { VisualizarAEPModal } from "./VisualizarAEPModal";
import { AcaoAEP } from "./PlanoAcaotypes";
import { MacroAreaId, MacroArea, MACRO_AREAS } from "./Macroareas";
import {
  Nota1a5,
  NivelRisco,
  DecisaoAET,
  ESCALA_EXIGENCIA,
  ESCALA_EFICACIA,
  ESCALA_SEVERIDADE,
  OPCOES_DECISAO_AET,
  GATILHOS_AET,
  PRIORIDADE_POR_NIVEL,
  calcularProbabilidade,
  classificarRisco,
  avaliarRiscoComRegraNormativa,
  migrarNivelAntigo,
  deduzirExigenciaEficacia,
  sintetizarAEP,
  getRiskColor,
} from "./matrizRiscoAEP";
import {
  PerigoTaxonomia,
  TAXONOMIA_PERIGOS,
  CATEGORIAS_TAXONOMIA,
  buscarPerigoPorCodigo,
  perigosPorMacroArea,
  rotuloPerigo,
} from "./TaxonomiaPerigosAEP";
import { ErgoLibrary } from "./Ergolibrary";
import { FichaTecnicaPerigo, Classe as Subcategoria } from "./Ergolibrarytypes";
import {
  GestaoPsicossocial,
  type GestaoPsicossocialProps,
} from "./Gestaopsicossocial";
import { DashboardExecutivo } from "./Dashboardexecutivo";
import type {
  UnidadeOrganizacional,
  Participante,
  Campanha,
  PlanoAcaoPsicossocial,
} from "./Gestaopsicossocialtypes";
import { QUESTIONARIO_COPSOQ_MEDIA_PT } from "./Gestaopsicossocialdata";
import {
  gerarSugestoesPsicossociaisParaAEP,
  type SugestaoPerigoPsicossocial,
} from "./psicossocialParaAep";
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  Download,
  Printer,
  CheckCircle,
  AlertTriangle,
  FileText,
  Sliders,
  Layers,
  Info,
  X,
  ClipboardList,
  ShieldCheck,
  Zap,
  Eye,
  BookOpen,
  Camera,
  Image as ImageIcon,
  AlertCircle,
  LayoutDashboard,
  Home,
  Briefcase,
  FileSearch,
  Wrench,
  FileBarChart,
  Users,
  Sparkles,
  Loader2,
  ClipboardCheck,
} from "lucide-react";

// ==========================================================================
// FASE 1 DA REARQUITETURA VISUAL — TOKENS GLOBAIS
// Paleta de cores + Tipografia + Border Radius
// O Tailwind aqui é carregado via CDN em runtime (sem tailwind.config.js de
// build). Isso permite redefinir TUDO uma única vez, ANTES do script do CDN
// carregar — e os efeitos se propagam automaticamente para todo o sistema.
// Paleta:
//   - Deep Navy: #081D34 (primária, escura, confiança)
//   - Royal Blue: #1E63FF (secundária, CTA, ações)
//   - Emerald: #18C29C (destaque, sucesso, aprovação)
//   - Slate: #64748B (neutro, textos secundários)
//   - White: #F8FAFC (background, cards)
// Tipografia:
//   - Font: Manrope (moderna, legibilidade premium)
// ==========================================================================
if (typeof window !== "undefined") {
  (window as any).tailwind = {
    config: {
      theme: {
        borderRadius: {
          none: "0px",
          sm: "2px",
          DEFAULT: "2px",
          md: "3px",
          lg: "3px",
          xl: "4px",
          "2xl": "6px",
          "3xl": "8px",
          full: "9999px",
        },
        extend: {
          colors: {
            // Paleta de cores nova (branding 2026)
            "navy-900": "#081D34", // Deep Navy — primária
            "blue-600": "#1E63FF", // Royal Blue — secundária
            "emerald-600": "#18C29C", // Emerald — destaque
            "slate-600": "#64748B", // Slate — neutro
            "white-50": "#F8FAFC", // White — background
          },
          fontFamily: {
            sans: ["Manrope", "system-ui", "sans-serif"],
          },
        },
      },
    },
  };
}

// Injetar Manrope via Google Fonts (antes do Tailwind)
if (typeof window !== "undefined" && !document.getElementById("manrope-font")) {
  const link = document.createElement("link");
  link.id = "manrope-font";
  link.href =
    "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap";
  link.rel = "stylesheet";
  document.head.appendChild(link);
}

// Injecção dinâmica do Tailwind CSS para funcionamento autónomo imediato no CodeSandbox
if (typeof window !== "undefined" && !document.getElementById("tailwind-cdn")) {
  const script = document.createElement("script");
  script.id = "tailwind-cdn";
  script.src = "https://cdn.tailwindcss.com";
  document.head.appendChild(script);
}

// ==========================================
// INTERFACES E TIPOS DE DADOS ATUALIZADOS
// ==========================================

export interface ErgoImage {
  id: string;
  url: string;
  title: string;
  description: string;
}

export interface AEPEntry {
  id: string;
  macroAreaId: MacroAreaId;
  category: string;

  // ===== Identificação do perigo =====
  // `perigoCodigo` é o código da Taxonomia (ex.: "OT-01"). É ele que manda.
  // `hazard` guarda o nome padronizado correspondente — mantido no registro
  // para que o documento continue legível mesmo se a taxonomia for ampliada
  // ou renumerada no futuro. Perigos salvos antes desta mudança têm `hazard`
  // em texto livre e `perigoCodigo` vazio; continuam funcionando.
  perigoCodigo: string;
  hazard: string;
  possibleInjuries: string;

  // Bloco de Caracterização da Exposição
  sourceCircumstance: string;
  exposedGroup: string;
  exposedCount: number;

  // Sub-módulo de Engenharia de Probabilidade (NR-01 / NR-17)
  activityRequirements: string; // Duração, Frequência, Intensidade
  currentControlsEfficacy: string; // Eficácia das protecções existentes
  perceptionIndicators: string; // COPSOQ / Pesquisas de Clima

  technicalRemarks: string;
  recommendations: string;
  status: "Identificado" | "Sob Análise" | "Controle Proposto" | "Controlado";

  // ===== Avaliação do risco — régua Exigência × Eficácia =====
  // A probabilidade NÃO é escolhida: é derivada destas duas notas, pela grade
  // fixa de `matrizRiscoAEP`. Fundamento: NR-1, subitem 1.5.4.4.5.3.
  exigencia: Nota1a5;
  eficacia: Nota1a5;
  probability: number; // derivada — não editável na interface
  severity: number; // parte da severidade-âncora da Taxonomia; só pode subir
  riskLevel: NivelRisco;

  /** Severidade-âncora original do perigo, para detectar elevação. */
  severidadeAncora?: number;
  /** Obrigatória quando a severidade foi elevada acima da âncora. */
  justificativaElevacaoSeveridade?: string;
  /**
   * Descumprimento de requisito específico de NR sobre medida de prevenção.
   * Quando marcado, a probabilidade vai para a gradação máxima (5),
   * independentemente da régua — NR-1, subitem 1.5.4.4.5.1.
   */
  descumprimentoRequisitoNR?: boolean;
  /** Qual requisito foi descumprido (ex.: "NR-17, item 17.6.6"). */
  requisitoNRDescumprido?: string;

  // Rastreabilidade
  criadoEm: string; // ISO date-time string
}

// ==========================================================================
// MATRIZ DE RISCO — agora em "matrizRiscoAEP.ts"
//
// As escalas (Exigência, Eficácia, Severidade), a grade de conversão para
// probabilidade, a matriz de 5 níveis, as cores e a prioridade de tratamento
// saíram deste arquivo e viraram um módulo próprio, importado no topo.
//
// O que mudou em relação ao modelo antigo:
//   ANTES: o ergonomista escolhia a probabilidade (1-5) a olho, e o nível de
//          risco saía do produto probabilidade × severidade, com limiares
//          (>=16 Crítico, >=9 Alto, >=4 Moderado), em 4 níveis.
//   AGORA: ele informa EXIGÊNCIA e EFICÁCIA; a probabilidade é derivada por
//          fórmula fixa; e o nível sai de uma matriz de consulta de 5 níveis
//          (Baixo, Médio, Alto, Muito Alto, Crítico).
//
// Fundamento: NR-1, subitem 1.5.4.4.5.3 — para fatores ergonômicos e
// psicossociais, a probabilidade deve considerar as exigências da atividade
// de trabalho e a eficácia das medidas de prevenção implementadas.
// ==========================================================================

const PRESET_PHOTOS = [
  {
    id: "preset_1",
    url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=500&q=80",
    title: "Operação Industrial Manual",
    description: "Trabalho estático com desvio postural de membros superiores.",
  },
  {
    id: "preset_2",
    url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=500&q=80",
    title: "Posto de Trabalho de Linha",
    description:
      "Postura em pé prolongada com elevação de ombros acima de 60 graus.",
  },
  {
    id: "preset_3",
    url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&q=80",
    title: "Interface Operador-Máquina",
    description: "Bancada industrial sem possibilidade de regulagem de altura.",
  },
];

// ==========================================================================
// HELPERS DE NAVEGAÇÃO DA SIDEBAR — puramente visuais (sem lógica de negócio).
// Evita repetir o mesmo bloco de classes N vezes; nenhum onClick/estado
// muda de comportamento, só a apresentação.
// ==========================================================================
const NavGroup: React.FC<{
  label: string;
  children: React.ReactNode;
  first?: boolean;
}> = ({ label, children, first }) => (
  <div className={first ? "pt-1" : "border-t border-slate-200 pt-2 mt-2"}>
    <p className="px-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">
      {label}
    </p>
    <div>{children}</div>
  </div>
);

const NavItem: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ active, onClick, icon, children }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2 text-left pl-2.5 pr-2 py-1.5 text-[12px] border-l-2 transition-colors duration-150 ${
      active
        ? "border-[#1E63FF] bg-blue-50 text-[#1650cc] font-semibold"
        : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    }`}
  >
    <span
      className={active ? "text-[#1E63FF] shrink-0" : "text-slate-400 shrink-0"}
    >
      {icon}
    </span>
    <span className="truncate">{children}</span>
  </button>
);

// Tela mostrada quando um usuário não-admin tenta acessar AET ou Ferramentas
// (módulos ainda não lançados comercialmente — ver nota em modulosVisiveis
// dentro do componente App). Mesmo padrão visual do gate de plano já usado
// em Gestão Psicossocial.
const RecursoRestritoAdmin: React.FC<{ onVoltar: () => void }> = ({
  onVoltar,
}) => (
  <div className="max-w-lg mx-auto text-center bg-white border border-slate-200 rounded-2xl p-8 mt-8 shadow-sm">
    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1E63FF] to-[#18C29C] flex items-center justify-center mx-auto mb-4">
      <ShieldCheck className="w-7 h-7 text-white" />
    </div>
    <h3 className="text-base font-bold text-slate-900 mb-2">
      Módulo ainda não disponível
    </h3>
    <p className="text-sm text-slate-500 leading-relaxed mb-5">
      Este recurso está em preparação para lançamento futuro e por enquanto não
      faz parte do seu plano.
    </p>
    <button
      onClick={onVoltar}
      className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors duration-150"
    >
      Voltar
    </button>
  </div>
);

// Catálogo único dos módulos de navegação — usado pela sidebar (desktop),
// pela barra compacta (mobile/tablet) e pelo indicador de "módulo atual" no
// topo. Uma só fonte de verdade evita rótulos divergentes entre eles.
type ModuloTabId =
  | "projeto"
  | "inicio"
  | "cargos"
  | "aep"
  | "planoAcao"
  | "aet"
  | "ferramentas"
  | "library"
  | "hierarchy"
  | "print"
  | "laudoEmpresa"
  | "gestaoPsicossocial";

const MODULOS_NAV: {
  id: ModuloTabId;
  label: string;
  grupo: "Geral" | "Avaliações" | "Documentos" | "Gestão";
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "projeto",
    label: "Dashboard do Projeto",
    grupo: "Geral",
    Icon: LayoutDashboard,
  },
  { id: "inicio", label: "Início", grupo: "Geral", Icon: Home },
  { id: "cargos", label: "Cargos", grupo: "Geral", Icon: Briefcase },
  { id: "aep", label: "Painel AEP", grupo: "Avaliações", Icon: ClipboardList },
  {
    id: "planoAcao",
    label: "Plano de Ação",
    grupo: "Avaliações",
    Icon: ClipboardCheck,
  },
  { id: "aet", label: "AET", grupo: "Avaliações", Icon: FileSearch },
  {
    id: "ferramentas",
    label: "Ferramentas",
    grupo: "Avaliações",
    Icon: Wrench,
  },
  { id: "library", label: "Biblioteca", grupo: "Documentos", Icon: BookOpen },
  {
    id: "hierarchy",
    label: "Hierarquia de Medidas",
    grupo: "Documentos",
    Icon: Layers,
  },
  {
    id: "print",
    label: "Visualizar Laudo",
    grupo: "Documentos",
    Icon: Printer,
  },
  {
    id: "laudoEmpresa",
    label: "Laudo da Empresa",
    grupo: "Documentos",
    Icon: FileBarChart,
  },
  {
    id: "gestaoPsicossocial",
    label: "Gestão Psicossocial",
    grupo: "Gestão",
    Icon: Users,
  },
];

export default function App() {
  // ========== PORTAL DO COLABORADOR (rota pública, sem login) ==========
  // Detecta via query string, ex: ?portal=copsoq&campanha=UUID&questionario=ID&nome=...
  // Não usa react-router (evita dependência nova) — leitura direta de
  // window.location.search, resolvida uma única vez na montagem do App.
  const [paramsPortal] = useState(() =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null
  );
  const isPortalColaborador = paramsPortal?.get("portal") === "copsoq";

  // ========== LANDING PAGE (porta de entrada) ==========
  const [showLanding, setShowLanding] = useState(true);

  // ========== AUTENTICAÇÃO REAL (Supabase) ==========
  const [currentUser, setCurrentUser] = useState<ErgonomistaUser | null>(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);
  const [mostrarPainelAdmin, setMostrarPainelAdmin] = useState(false);

  useEffect(() => {
    const carregarUsuarioDaSessao = async (userId: string, email: string) => {
      const { data: perfil } = await supabase
        .from("profiles")
        .select("nome, role, plano, status_conta")
        .eq("id", userId)
        .single();
      setCurrentUser({
        id: userId,
        nome: perfil?.nome || email.split("@")[0] || "Ergonomista",
        email,
        role: (perfil?.role as "admin" | "ergonomista") || "ergonomista",
        plano:
          (perfil?.plano as "starter" | "professional" | "enterprise") ||
          "starter",
        statusConta:
          (perfil?.status_conta as
            | "pendente_aprovacao"
            | "ativo"
            | "suspenso") || "ativo",
      });
    };

    // Verifica se já existe uma sessão válida (sobrevive ao F5)
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        carregarUsuarioDaSessao(
          data.session.user.id,
          data.session.user.email || ""
        );
      }
      setCarregandoSessao(false);
    });

    // Mantém o estado sincronizado se a sessão expirar/renovar em outra aba
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session?.user) {
          setCurrentUser(null);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleSair = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setShowLanding(true); // Volta para a landing page
    setMostrarPainelAdmin(false);
  };

  // ========== ETAPA 2 — DASHBOARD PRINCIPAL (EMPRESAS/CLIENTES) ==========
  // FASE 2 DA MIGRAÇÃO SUPABASE: Empresas agora persistem no banco real.
  // Mapeamento camelCase (TS) <-> snake_case (colunas da tabela "empresas").
  const empresaRowToEmpresa = (row: any): Empresa => ({
    id: row.id,
    razaoSocial: row.razao_social || "",
    nomeFantasia: row.nome_fantasia || "",
    cnpj: row.cnpj || "",
    endereco: row.endereco || "",
    cidade: row.cidade || "",
    estado: row.estado || "",
    telefone: row.telefone || "",
    email: row.email || "",
    responsavel: row.responsavel || "",
    cargoResponsavel: row.cargo_responsavel || "",
    logoUrl: row.logo_url || "",
    observacoes: row.observacoes || "",
    status: (row.status as Empresa["status"]) || "Ativo",
    quantidadeAEP: row.quantidade_aep ?? 0,
    quantidadeAET: row.quantidade_aet ?? 0,
    progresso: row.progresso ?? 0,
    criadoEm: row.criado_em,
    atualizadoEm: row.atualizado_em,
  });

  const empresaToRow = (empresa: Empresa, ergonomistaId: string) => ({
    id: empresa.id,
    ergonomista_id: ergonomistaId,
    razao_social: empresa.razaoSocial,
    nome_fantasia: empresa.nomeFantasia,
    cnpj: empresa.cnpj || null,
    endereco: empresa.endereco || null,
    cidade: empresa.cidade || null,
    estado: empresa.estado || null,
    telefone: empresa.telefone || null,
    email: empresa.email || null,
    responsavel: empresa.responsavel || null,
    cargo_responsavel: empresa.cargoResponsavel || null,
    logo_url: empresa.logoUrl || null,
    observacoes: empresa.observacoes || null,
    status: empresa.status,
    quantidade_aep: empresa.quantidadeAEP,
    quantidade_aet: empresa.quantidadeAET,
    progresso: empresa.progresso,
    criado_em: empresa.criadoEm,
    atualizado_em: empresa.atualizadoEm,
  });

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [empresaAtual, setEmpresaAtual] = useState<Empresa | null>(null);

  // Carrega as Empresas do ergonomista logado assim que a sessão é confirmada.
  useEffect(() => {
    if (!currentUser) {
      setEmpresas([]);
      return;
    }
    const carregarEmpresas = async () => {
      const { data, error } = await supabase
        .from("empresas")
        .select("*")
        .eq("ergonomista_id", currentUser.id)
        .order("criado_em", { ascending: false });
      if (error) {
        console.error("Erro ao carregar empresas:", error.message);
        return;
      }
      setEmpresas((data || []).map(empresaRowToEmpresa));
    };
    carregarEmpresas();
  }, [currentUser?.id]);

  const handleAddEmpresa = async (empresa: Empresa) => {
    if (!currentUser) return;
    const row = empresaToRow(empresa, currentUser.id);
    const { data, error } = await supabase
      .from("empresas")
      .insert(row)
      .select()
      .single();
    if (error) {
      alert("Erro ao salvar empresa: " + error.message);
      return;
    }
    setEmpresas((prev) => [empresaRowToEmpresa(data), ...prev]);
  };

  const handleUpdateEmpresa = async (empresa: Empresa) => {
    if (!currentUser) return;
    const row = empresaToRow(empresa, currentUser.id);
    const { data, error } = await supabase
      .from("empresas")
      .update(row)
      .eq("id", empresa.id)
      .select()
      .single();
    if (error) {
      alert("Erro ao atualizar empresa: " + error.message);
      return;
    }
    const atualizada = empresaRowToEmpresa(data);
    setEmpresas((prev) =>
      prev.map((e) => (e.id === atualizada.id ? atualizada : e))
    );
    if (empresaAtual?.id === atualizada.id) setEmpresaAtual(atualizada);
  };

  const handleDeleteEmpresa = async (id: string) => {
    const { error } = await supabase.from("empresas").delete().eq("id", id);
    if (error) {
      alert("Erro ao excluir empresa: " + error.message);
      return;
    }
    setEmpresas((prev) => prev.filter((e) => e.id !== id));
    if (empresaAtual?.id === id) setEmpresaAtual(null);
  };

  const handleOpenEmpresa = (empresa: Empresa) => {
    setEmpresaAtual(empresa);
    setCurrentTab("inicio");
  };

  // ========== ETAPA 3 — PROJETOS (DENTRO DE UMA EMPRESA) ==========
  // FASE 2 DA MIGRAÇÃO SUPABASE (continuação): Projetos agora persistem no
  // banco real. Mesmo padrão usado nas Empresas: mapeamento camelCase (TS)
  // <-> snake_case (colunas da tabela "projetos").
  const projetoRowToProjeto = (row: any): Projeto => ({
    id: row.id,
    empresaId: row.empresa_id,
    nome: row.nome || "",
    data: row.data || "",
    responsavel: row.responsavel || "",
    consultor: row.consultor || "",
    objetivos: row.objetivos || "",
    escopo: row.escopo || "",
    qtdPrevistaAEP: row.qtd_prevista_aep ?? 0,
    qtdPrevistaAET: row.qtd_prevista_aet ?? 0,
    prazo: row.prazo || "",
    status: (row.status as Projeto["status"]) || "Planejamento",
    criadoEm: row.criado_em,
    atualizadoEm: row.atualizado_em,
  });

  const projetoToRow = (projeto: Projeto) => ({
    id: projeto.id,
    empresa_id: projeto.empresaId,
    nome: projeto.nome,
    data: projeto.data || null,
    responsavel: projeto.responsavel || null,
    consultor: projeto.consultor || null,
    objetivos: projeto.objetivos || null,
    escopo: projeto.escopo || null,
    qtd_prevista_aep: projeto.qtdPrevistaAEP,
    qtd_prevista_aet: projeto.qtdPrevistaAET,
    prazo: projeto.prazo || null,
    status: projeto.status,
    criado_em: projeto.criadoEm,
    atualizado_em: projeto.atualizadoEm,
  });

  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [projetoAtual, setProjetoAtual] = useState<Projeto | null>(null);

  // Carrega os Projetos da Empresa aberta assim que ela é selecionada.
  useEffect(() => {
    if (!empresaAtual) {
      setProjetos([]);
      return;
    }
    const carregarProjetos = async () => {
      const { data, error } = await supabase
        .from("projetos")
        .select("*")
        .eq("empresa_id", empresaAtual.id)
        .order("criado_em", { ascending: false });
      if (error) {
        console.error("Erro ao carregar projetos:", error.message);
        return;
      }
      setProjetos((data || []).map(projetoRowToProjeto));
    };
    carregarProjetos();
  }, [empresaAtual?.id]);

  const projetosDaEmpresaAtual = useMemo(
    () =>
      empresaAtual
        ? projetos.filter((p) => p.empresaId === empresaAtual.id)
        : [],
    [projetos, empresaAtual]
  );

  const handleAddProjeto = async (projeto: Projeto) => {
    const row = projetoToRow(projeto);
    const { data, error } = await supabase
      .from("projetos")
      .insert(row)
      .select()
      .single();
    if (error) {
      alert("Erro ao salvar projeto: " + error.message);
      return;
    }
    setProjetos((prev) => [projetoRowToProjeto(data), ...prev]);
  };

  const handleUpdateProjeto = async (projeto: Projeto) => {
    const row = projetoToRow(projeto);
    const { data, error } = await supabase
      .from("projetos")
      .update(row)
      .eq("id", projeto.id)
      .select()
      .single();
    if (error) {
      alert("Erro ao atualizar projeto: " + error.message);
      return;
    }
    const atualizado = projetoRowToProjeto(data);
    setProjetos((prev) =>
      prev.map((p) => (p.id === atualizado.id ? atualizado : p))
    );
    if (projetoAtual?.id === atualizado.id) setProjetoAtual(atualizado);
  };

  const handleDeleteProjeto = async (id: string) => {
    const { error } = await supabase.from("projetos").delete().eq("id", id);
    if (error) {
      alert("Erro ao excluir projeto: " + error.message);
      return;
    }
    setProjetos((prev) => prev.filter((p) => p.id !== id));
    if (projetoAtual?.id === id) setProjetoAtual(null);
  };

  const handleOpenProjeto = (projeto: Projeto) => {
    setProjetoAtual(projeto);
    setCurrentTab("projeto");
    setEditingAEPConcluidaId(null);
    setEditingAETConcluidaId(null);
  };

  const handleVoltarEmpresas = () => {
    setEmpresaAtual(null);
    setProjetoAtual(null);
  };

  // ========== ETAPA 5 — ISOLAMENTO DE DADOS POR PROJETO (AEP) ==========
  // FASE 2 DA MIGRAÇÃO SUPABASE (final): os perigos da AEP agora persistem
  // de verdade, na tabela genérica "projeto_dados" (chave "entries"). O
  // resto do arquivo continua usando "entries" e "setEntries" normalmente —
  // só o que está "por trás" dessas duas variáveis mudou.
  const [entries, setEntries] = useProjetoDado<AEPEntry[]>(
    projetoAtual?.id,
    "entries",
    []
  );
  const [selectedMacroArea, setSelectedMacroArea] = useState<
    MacroAreaId | "todas"
  >("todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTab, setCurrentTab] = useState<
    | "inicio"
    | "projeto"
    | "cargos"
    | "aep"
    | "planoAcao"
    | "aet"
    | "laudoEmpresa"
    | "library"
    | "hierarchy"
    | "print"
    | "ferramentas"
    | "gestaoPsicossocial"
  >("inicio");

  // ========== NAVEGAÇÃO REAL PELO HISTÓRICO DO NAVEGADOR ==========
  // Antes disso, o botão "voltar"/"avançar" do navegador não fazia nada
  // (o app é 100% controlado por estado do React, sem URLs de verdade por
  // tela). Isso sincroniza a URL com a navegação interna, então o botão
  // voltar do navegador passa a funcionar em qualquer lugar do sistema,
  // inclusive saindo do Painel Admin.
  const suprimirProximoPushRef = useRef(false);
  const primeiraSincronizacaoRef = useRef(true);

  useEffect(() => {
    if (suprimirProximoPushRef.current) {
      suprimirProximoPushRef.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (mostrarPainelAdmin) {
      params.set("view", "admin");
    } else if (empresaAtual) {
      params.set("empresa", empresaAtual.id);
      if (projetoAtual) {
        params.set("projeto", projetoAtual.id);
        params.set("aba", currentTab);
      }
    }
    const query = params.toString();
    const novaUrl = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;

    const estado = {
      mostrarPainelAdmin,
      empresaId: empresaAtual?.id,
      projetoId: projetoAtual?.id,
      aba: currentTab,
    };

    if (primeiraSincronizacaoRef.current) {
      // Não empilha uma entrada extra no histórico só por causa do
      // carregamento inicial da página.
      window.history.replaceState(estado, "", novaUrl);
      primeiraSincronizacaoRef.current = false;
    } else {
      window.history.pushState(estado, "", novaUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarPainelAdmin, empresaAtual?.id, projetoAtual?.id, currentTab]);

  useEffect(() => {
    const aoNavegarPeloHistorico = (event: PopStateEvent) => {
      const estado = event.state as {
        mostrarPainelAdmin?: boolean;
        empresaId?: string;
        projetoId?: string;
        aba?: typeof currentTab;
      } | null;

      // Evita que a mudança de estado provocada por "voltar/avançar" seja
      // interpretada como uma navegação nova, o que empilharia mais uma
      // entrada no histórico e confundiria tudo.
      suprimirProximoPushRef.current = true;

      if (!estado) {
        setMostrarPainelAdmin(false);
        setEmpresaAtual(null);
        setProjetoAtual(null);
        return;
      }

      if (estado.mostrarPainelAdmin) {
        setMostrarPainelAdmin(true);
        setEmpresaAtual(null);
        setProjetoAtual(null);
        return;
      }

      setMostrarPainelAdmin(false);

      if (estado.empresaId) {
        const empresaEncontrada =
          empresas.find((e) => e.id === estado.empresaId) || null;
        setEmpresaAtual(empresaEncontrada);

        if (estado.projetoId && empresaEncontrada) {
          const projetoEncontrado =
            projetos.find((p) => p.id === estado.projetoId) || null;
          setProjetoAtual(projetoEncontrado);
          if (estado.aba) setCurrentTab(estado.aba);
        } else {
          setProjetoAtual(null);
        }
      } else {
        setEmpresaAtual(null);
        setProjetoAtual(null);
      }
    };

    window.addEventListener("popstate", aoNavegarPeloHistorico);
    return () => window.removeEventListener("popstate", aoNavegarPeloHistorico);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresas, projetos]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AEPEntry | null>(null);

  // Módulo de Imagens da AEP — isolado por projeto, persistido em "projeto_dados"
  const [images, setImages] = useProjetoDado<ErgoImage[]>(
    projetoAtual?.id,
    "images",
    []
  );
  const [newImgUrl, setNewImgUrl] = useState("");
  const [newImgTitle, setNewImgTitle] = useState("");
  const [newImgDesc, setNewImgDesc] = useState("");
  const [imagensComErro, setImagensComErro] = useState<Set<string>>(new Set());

  // Campos do Formulário do Modal
  const [formMacroArea, setFormMacroArea] =
    useState<MacroAreaId>("organizacao");
  const [formCategory, setFormCategory] = useState("");
  const [formHazard, setFormHazard] = useState("");
  const [formPossibleInjuries, setFormPossibleInjuries] = useState("");
  const [formSource, setFormSource] = useState("");
  const [formExposedGroup, setFormExposedGroup] = useState("");
  const [formExposedCount, setFormExposedCount] = useState(1);
  const [formActReq, setFormActReq] = useState("");
  const [formCtrlEff, setFormCtrlEff] = useState("");
  const [formCOPSOQ, setFormCOPSOQ] = useState("");
  const [formRemarks, setFormRemarks] = useState("");
  const [formRecommendations, setFormRecommendations] = useState("");
  const [formStatus, setFormStatus] =
    useState<AEPEntry["status"]>("Identificado");

  // ===== Avaliação do risco (régua Exigência × Eficácia) =====
  // Não existe mais "formProbability": a probabilidade é derivada.
  const [formPerigoCodigo, setFormPerigoCodigo] = useState<string>("");
  const [formExigencia, setFormExigencia] = useState<Nota1a5>(1);
  const [formEficacia, setFormEficacia] = useState<Nota1a5>(1);
  const [formSeverity, setFormSeverity] = useState<number>(1);
  const [formJustificativaSeveridade, setFormJustificativaSeveridade] =
    useState("");
  const [formDescumprimentoNR, setFormDescumprimentoNR] = useState(false);
  const [formRequisitoNR, setFormRequisitoNR] = useState("");
  const [buscaTaxonomia, setBuscaTaxonomia] = useState("");

  // Perigo da Taxonomia atualmente selecionado (ou undefined se nenhum).
  const perigoSelecionado = useMemo(
    () => buscarPerigoPorCodigo(formPerigoCodigo),
    [formPerigoCodigo]
  );

  // Opções do seletor: filtradas pela macroárea escolhida e pela busca.
  const opcoesTaxonomia = useMemo(() => {
    const base = perigosPorMacroArea(formMacroArea);
    const t = buscaTaxonomia.trim().toLowerCase();
    if (!t) return base;
    return base.filter(
      (p) =>
        p.codigo.toLowerCase().includes(t) || p.nome.toLowerCase().includes(t)
    );
  }, [formMacroArea, buscaTaxonomia]);

  // Resultado da avaliação, recalculado a cada mudança — é o que aparece
  // ao vivo no rodapé do modal e o que é gravado ao salvar.
  const avaliacaoAtual = useMemo(
    () =>
      avaliarRiscoComRegraNormativa(
        formExigencia,
        formEficacia,
        formSeverity,
        formDescumprimentoNR
      ),
    [formExigencia, formEficacia, formSeverity, formDescumprimentoNR]
  );

  // A severidade só pode ser ELEVADA acima da âncora, nunca reduzida.
  const severidadeFoiElevada =
    !!perigoSelecionado && formSeverity > perigoSelecionado.severidadeAncora;

  // Informações de Cabeçalho da AEP (Metadados do PGR) — persistidas em
  // "projeto_dados" (chave "docMetadata"), pré-preenchidas com o que já foi
  // cadastrado na Empresa/Projeto, pra não pedir a mesma informação de novo.
  const [docMetadata, setDocMetadata] = useProjetoDado<AEPDocMetadata>(
    projetoAtual?.id,
    "docMetadata",
    createEmptyAEPDocMetadata(
      empresaAtual?.nomeFantasia || empresaAtual?.razaoSocial,
      projetoAtual?.consultor || projetoAtual?.responsavel,
      projetoAtual?.data
    )
  );

  // ========== ETAPA 6 — AEPs CONCLUÍDAS (histórico por projeto) ==========
  const [aepsConcluidas, setAepsConcluidas] = useProjetoDado<AEPConcluida[]>(
    projetoAtual?.id,
    "aepsConcluidas",
    []
  );
  const [editingAEPConcluidaId, setEditingAEPConcluidaId] = useState<
    string | null
  >(null);

  // Id da AEP concluída aberta no modal de visualização somente-leitura
  // (acessível a partir de links "Ver AEP" no Laudo da Empresa e no Plano
  // de Ação — não depende de trocar de aba nem de navegar pelo histórico).
  const [aepVisualizandoId, setAepVisualizandoId] = useState<string | null>(
    null
  );

  // ========== PLANO DE AÇÃO DA AEP (separado do Plano Psicossocial) ==========
  const [acoesAEP, setAcoesAEP] = useProjetoDado<AcaoAEP[]>(
    projetoAtual?.id,
    "acoesAEP",
    []
  );

  const handleConcluirAEP = () => {
    if (!projetoAtual) return;
    const existente = editingAEPConcluidaId
      ? aepsConcluidas.find((a) => a.id === editingAEPConcluidaId)
      : undefined;

    const snapshot = createAEPConcluida(
      projetoAtual.id,
      docMetadata,
      entries,
      images,
      existente?.id,
      existente?.criadoEm
    );

    setAepsConcluidas((prev) =>
      existente
        ? prev.map((a) => (a.id === snapshot.id ? snapshot : a))
        : [snapshot, ...prev]
    );

    // Libera a tela para uma nova AEP, mantendo os dados da Empresa/Projeto
    setEntries([]);
    setImages([]);
    setDocMetadata(
      createEmptyAEPDocMetadata(
        empresaAtual?.nomeFantasia || empresaAtual?.razaoSocial,
        projetoAtual?.consultor || projetoAtual?.responsavel,
        projetoAtual?.data
      )
    );
    setEditingAEPConcluidaId(null);
  };

  const handleReabrirAEPConcluida = (aep: AEPConcluida) => {
    setDocMetadata(aep.metadata);
    setEntries(aep.entries);
    setImages(aep.images);
    setEditingAEPConcluidaId(aep.id);
    setCurrentTab("aep");
  };

  const handleExcluirAEPConcluida = (id: string) => {
    setAepsConcluidas((prev) => prev.filter((a) => a.id !== id));
    if (editingAEPConcluidaId === id) setEditingAEPConcluidaId(null);
  };

  // ========== ETAPA 9 — AET (Análise Ergonômica do Trabalho) ==========
  // Mesmo padrão da AEP: um documento "em elaboração" por projeto (isolado),
  // + um histórico de AETs concluídas — agora persistidos de verdade na
  // tabela "projeto_dados" (chaves "aetWorking" e "aetsConcluidas").
  const [aetWorking, setAetWorking] = useProjetoDado<AETEntry>(
    projetoAtual?.id,
    "aetWorking",
    createEmptyAETEntry(
      projetoAtual?.id || "",
      empresaAtual?.nomeFantasia || empresaAtual?.razaoSocial,
      projetoAtual?.consultor || projetoAtual?.responsavel
    )
  );
  const updateAetWorking = <K extends keyof AETEntry>(
    field: K,
    value: AETEntry[K]
  ) => {
    setAetWorking((prev) => ({
      ...prev,
      [field]: value,
      atualizadoEm: new Date().toISOString(),
    }));
  };

  const [aetsConcluidas, setAetsConcluidas] = useProjetoDado<AETConcluida[]>(
    projetoAtual?.id,
    "aetsConcluidas",
    []
  );
  const [editingAETConcluidaId, setEditingAETConcluidaId] = useState<
    string | null
  >(null);

  const handleConcluirAET = () => {
    if (!projetoAtual) return;
    const existente = editingAETConcluidaId
      ? aetsConcluidas.find((a) => a.id === editingAETConcluidaId)
      : undefined;

    const snapshot = createAETConcluida(
      projetoAtual.id,
      aetWorking,
      existente?.id,
      existente?.criadoEm
    );

    setAetsConcluidas((prev) =>
      existente
        ? prev.map((a) => (a.id === snapshot.id ? snapshot : a))
        : [snapshot, ...prev]
    );

    setAetWorking(
      createEmptyAETEntry(
        projetoAtual.id,
        empresaAtual?.nomeFantasia || empresaAtual?.razaoSocial,
        projetoAtual?.consultor || projetoAtual?.responsavel
      )
    );
    setEditingAETConcluidaId(null);
  };

  const handleReabrirAETConcluida = (aet: AETConcluida) => {
    if (!projetoAtual) return;
    setAetWorking(aet.documento);
    setEditingAETConcluidaId(aet.id);
    setCurrentTab("aet");
  };

  const handleExcluirAETConcluida = (id: string) => {
    setAetsConcluidas((prev) => prev.filter((a) => a.id !== id));
    if (editingAETConcluidaId === id) setEditingAETConcluidaId(null);
  };

  // ========== ETAPA 10 — LAUDO ERGONÔMICO DA EMPRESA (textos editáveis) ==========
  const [laudoEmpresaTextos, setLaudoEmpresaTextos] =
    useProjetoDado<LaudoEmpresaTextos>(
      projetoAtual?.id,
      "laudoEmpresaTextos",
      createEmptyLaudoEmpresaTextos()
    );

  // ========== ETAPA 7 — CARGOS (isolados por projeto) ==========
  // FASE 2 DA MIGRAÇÃO SUPABASE (continuação): Cargos agora persistem no
  // banco real. Mesmo padrão usado em Empresas e Projetos: mapeamento
  // camelCase (TS) <-> snake_case (colunas da tabela "cargos").
  const cargoRowToCargo = (row: any): Cargo => ({
    id: row.id,
    projetoId: row.projeto_id,
    nome: row.nome || "",
    setor: row.setor || "",
    descricaoTarefa: row.descricao_tarefa || "",
    quantidadeTrabalhadores: row.quantidade_trabalhadores ?? 1,
    status: (row.status as Cargo["status"]) || "Não Avaliado",
    observacoes: row.observacoes || "",
    criadoEm: row.criado_em,
    atualizadoEm: row.atualizado_em,
  });

  const cargoToRow = (cargo: Cargo) => ({
    id: cargo.id,
    projeto_id: cargo.projetoId,
    nome: cargo.nome,
    setor: cargo.setor || null,
    descricao_tarefa: cargo.descricaoTarefa || null,
    quantidade_trabalhadores: cargo.quantidadeTrabalhadores,
    status: cargo.status,
    observacoes: cargo.observacoes || null,
    criado_em: cargo.criadoEm,
    atualizado_em: cargo.atualizadoEm,
  });

  const [cargos, setCargos] = useState<Cargo[]>([]);

  // Carrega os Cargos do Projeto aberto assim que ele é selecionado.
  useEffect(() => {
    if (!projetoAtual) {
      setCargos([]);
      return;
    }
    const carregarCargos = async () => {
      const { data, error } = await supabase
        .from("cargos")
        .select("*")
        .eq("projeto_id", projetoAtual.id)
        .order("criado_em", { ascending: false });
      if (error) {
        console.error("Erro ao carregar cargos:", error.message);
        return;
      }
      setCargos((data || []).map(cargoRowToCargo));
    };
    carregarCargos();
  }, [projetoAtual?.id]);

  const handleAddCargo = async (cargo: Cargo) => {
    const row = cargoToRow(cargo);
    const { data, error } = await supabase
      .from("cargos")
      .insert(row)
      .select()
      .single();
    if (error) {
      alert("Erro ao salvar cargo: " + error.message);
      return;
    }
    setCargos((prev) => [cargoRowToCargo(data), ...prev]);
  };

  const handleUpdateCargo = async (cargo: Cargo) => {
    const row = cargoToRow(cargo);
    const { data, error } = await supabase
      .from("cargos")
      .update(row)
      .eq("id", cargo.id)
      .select()
      .single();
    if (error) {
      alert("Erro ao atualizar cargo: " + error.message);
      return;
    }
    const atualizado = cargoRowToCargo(data);
    setCargos((prev) =>
      prev.map((c) => (c.id === atualizado.id ? atualizado : c))
    );
  };

  const handleDeleteCargo = async (id: string) => {
    const { error } = await supabase.from("cargos").delete().eq("id", id);
    if (error) {
      alert("Erro ao excluir cargo: " + error.message);
      return;
    }
    setCargos((prev) => prev.filter((c) => c.id !== id));
  };

  // Simulador de Hierarquia de Controle na aba de NR-01
  const [selectedSimHazard, setSelectedSimHazard] =
    useState<string>("manual_lifting");

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      const matchMacro =
        selectedMacroArea === "todas" || e.macroAreaId === selectedMacroArea;
      const text = searchQuery.toLowerCase();
      return (
        matchMacro &&
        (e.hazard.toLowerCase().includes(text) ||
          e.exposedGroup.toLowerCase().includes(text) ||
          e.category.toLowerCase().includes(text))
      );
    });
  }, [entries, selectedMacroArea, searchQuery]);

  const handleOpenNewModal = () => {
    setEditingEntry(null);
    setFormMacroArea("organizacao");
    setFormCategory("");
    setFormHazard("");
    setFormPossibleInjuries("");
    setFormSource("");
    setFormExposedGroup("");
    setFormExposedCount(1);
    setFormActReq("Duração: ; Frequência: ; Intensidade: ");
    setFormCtrlEff("");
    setFormCOPSOQ("");
    setFormRemarks("");
    setFormRecommendations("");
    setFormStatus("Identificado");
    setFormPerigoCodigo("");
    setFormExigencia(1);
    setFormEficacia(1);
    setFormSeverity(1);
    setFormJustificativaSeveridade("");
    setFormDescumprimentoNR(false);
    setFormRequisitoNR("");
    setBuscaTaxonomia("");
    setIsModalOpen(true);
  };

  /**
   * Seleciona um perigo da Taxonomia. Traz junto o nome padronizado, os danos
   * possíveis e a severidade-âncora — que passa a ser o piso da severidade.
   */
  const handleSelecionarPerigoTaxonomia = (codigo: string) => {
    setFormPerigoCodigo(codigo);
    const p = buscarPerigoPorCodigo(codigo);
    if (!p) return;
    setFormHazard(p.nome);
    setFormPossibleInjuries(p.danosPossiveis);
    setFormCategory(CATEGORIAS_TAXONOMIA[p.categoria].nome);
    // A severidade parte da âncora. Se já havia valor MAIOR (elevação feita
    // antes), ele é preservado — a regra é "pode subir, nunca descer".
    setFormSeverity((atual) => Math.max(atual, p.severidadeAncora));
  };

  const handleOpenEditModal = (entry: AEPEntry) => {
    setEditingEntry(entry);
    setFormMacroArea(entry.macroAreaId);
    setFormCategory(entry.category);
    setFormHazard(entry.hazard);
    setFormPossibleInjuries(entry.possibleInjuries);
    setFormSource(entry.sourceCircumstance);
    setFormExposedGroup(entry.exposedGroup);
    setFormExposedCount(entry.exposedCount);
    setFormActReq(entry.activityRequirements);
    setFormCtrlEff(entry.currentControlsEfficacy);
    setFormCOPSOQ(entry.perceptionIndicators);
    setFormRemarks(entry.technicalRemarks);
    setFormRecommendations(entry.recommendations);
    setFormStatus(entry.status);
    setFormPerigoCodigo(entry.perigoCodigo || "");
    setFormSeverity(entry.severity);
    setFormJustificativaSeveridade(entry.justificativaElevacaoSeveridade || "");
    setFormDescumprimentoNR(!!entry.descumprimentoRequisitoNR);
    setFormRequisitoNR(entry.requisitoNRDescumprido || "");
    setBuscaTaxonomia("");

    // Perigos salvos ANTES desta mudança não têm exigência/eficácia — só a
    // probabilidade antiga. Nesse caso o sistema deduz a dupla mais
    // conservadora que produz aquela probabilidade (ou seja, assume o menor
    // crédito possível para as medidas existentes), porque presumir controle
    // eficaz que ninguém avaliou seria subgraduar o risco. O registro deve
    // ser revisado pelo ergonomista antes de concluir a AEP.
    if (entry.exigencia && entry.eficacia) {
      setFormExigencia(entry.exigencia);
      setFormEficacia(entry.eficacia);
    } else {
      const deduzido = deduzirExigenciaEficacia(entry.probability);
      setFormExigencia(deduzido.exigencia);
      setFormEficacia(deduzido.eficacia);
    }
    setIsModalOpen(true);
  };

  // Recebe uma Ficha Técnica da Biblioteca de Exposições Ergonômicas e
  // pré-preenche o modal de criação de perigo da AEP com seus dados.
  const handleUseHazardFromLibrary = (
    ficha: FichaTecnicaPerigo,
    subcategoria: Subcategoria,
    macroAreaId: MacroAreaId
  ) => {
    handleOpenNewModal();
    setFormMacroArea(macroAreaId);

    // A ficha da Biblioteca descreve a EVIDÊNCIA observada, não o nome do
    // perigo — que agora vem obrigatoriamente da Taxonomia. Então o conteúdo
    // da ficha entra como fonte geradora (texto livre, específico da
    // situação), e o ergonomista escolhe o código do perigo correspondente.
    //
    // Correção do bug do "undefined —": antes o nome e a descrição da ficha
    // eram concatenados sem verificar se existiam, e uma ficha sem um dos
    // dois campos gerava a string literal "undefined — ...".
    const nomeFicha = ficha?.perigo?.trim() || "";
    const descricaoFicha = ficha?.descricaoTecnica?.trim() || "";
    const textoFicha = [nomeFicha, descricaoFicha].filter(Boolean).join(" — ");

    setFormSource(textoFicha);
    if (subcategoria?.nome) setFormCategory(subcategoria.nome);

    const agravos = Array.isArray(ficha?.agravosTeoricos)
      ? ficha.agravosTeoricos.filter(Boolean)
      : [];
    if (agravos.length) setFormPossibleInjuries(agravos.join(", "));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // O perigo precisa vir da Taxonomia — vocabulário fechado.
    if (!formPerigoCodigo) {
      alert(
        "Selecione o perigo na Taxonomia. O nome do perigo é padronizado; o que varia de uma situação para outra é a fonte geradora."
      );
      return;
    }

    // Severidade elevada acima da âncora exige justificativa técnica escrita,
    // registrada na própria linha do lançamento.
    if (severidadeFoiElevada && !formJustificativaSeveridade.trim()) {
      alert(
        "Você elevou a severidade acima da âncora do perigo. Registre a justificativa técnica dessa elevação — ela fica gravada na linha do lançamento."
      );
      return;
    }

    const entryData: AEPEntry = {
      id: editingEntry ? editingEntry.id : "entry_" + Date.now(),
      macroAreaId: formMacroArea,
      category: formCategory || "Geral",
      perigoCodigo: formPerigoCodigo,
      hazard: perigoSelecionado?.nome || formHazard,
      possibleInjuries: formPossibleInjuries,
      sourceCircumstance: formSource,
      exposedGroup: formExposedGroup,
      exposedCount: formExposedCount,
      activityRequirements: formActReq,
      currentControlsEfficacy: formCtrlEff,
      perceptionIndicators: formCOPSOQ,
      technicalRemarks: formRemarks,
      recommendations: formRecommendations,
      status: formStatus,
      exigencia: avaliacaoAtual.exigencia,
      eficacia: avaliacaoAtual.eficacia,
      probability: avaliacaoAtual.probabilidade,
      severity: avaliacaoAtual.severidade,
      riskLevel: avaliacaoAtual.nivelRisco,
      severidadeAncora: perigoSelecionado?.severidadeAncora,
      justificativaElevacaoSeveridade: severidadeFoiElevada
        ? formJustificativaSeveridade.trim()
        : undefined,
      descumprimentoRequisitoNR: formDescumprimentoNR || undefined,
      requisitoNRDescumprido: formDescumprimentoNR
        ? formRequisitoNR.trim() || undefined
        : undefined,
      criadoEm: editingEntry?.criadoEm || new Date().toISOString(),
    };

    if (editingEntry) {
      setEntries((prev) =>
        prev.map((item) => (item.id === editingEntry.id ? entryData : item))
      );
    } else {
      setEntries((prev) => [entryData, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleUploadFotoAEP = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewImgUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Funções de Registo Fotográfico
  const handleAddImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImgUrl.trim()) return;
    const newImg: ErgoImage = {
      id: "img_" + Date.now(),
      url: newImgUrl,
      title: newImgTitle || "Registo Fotográfico Ocupacional",
      description: newImgDesc || "Detalhamento ergonómico da actividade.",
    };
    setImages((prev) => [...prev, newImg]);
    setNewImgUrl("");
    setNewImgTitle("");
    setNewImgDesc("");
  };

  const handleAddPresetImage = (preset: (typeof PRESET_PHOTOS)[0]) => {
    const newImg: ErgoImage = {
      id: "img_preset_" + Date.now(),
      url: preset.url,
      title: preset.title,
      description: preset.description,
    };
    setImages((prev) => [...prev, newImg]);
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  // ==========================================================================
  // CONTROLE DAS AVALIAÇÕES RULA (salvas, editáveis, excluíveis, várias)
  // Persistidas na tabela "projeto_dados" (chave "rulaEntries").
  // ==========================================================================
  const [rulaEntries, setRulaEntries] = useProjetoDado<RulaEntry[]>(
    projetoAtual?.id,
    "rulaEntries",
    []
  );

  const addRula = () => {
    setRulaEntries((prev) => [...prev, createEmptyRulaEntry()]);
  };

  const updateRula = <K extends keyof RulaEntry>(
    id: string,
    field: K,
    value: RulaEntry[K]
  ) => {
    setRulaEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  const removeRula = (id: string) => {
    setRulaEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  // ==========================================================================
  // CONTROLE DAS AVALIAÇÕES NIOSH (salvas, editáveis, excluíveis, várias)
  // Persistidas na tabela "projeto_dados" (chave "nioshEntries").
  // ==========================================================================
  const [nioshEntries, setNioshEntries] = useProjetoDado<NioshEntry[]>(
    projetoAtual?.id,
    "nioshEntries",
    []
  );

  const addNiosh = () => {
    setNioshEntries((prev) => [...prev, createEmptyNioshEntry()]);
  };

  const updateNiosh = <K extends keyof NioshEntry>(
    id: string,
    field: K,
    value: NioshEntry[K]
  ) => {
    setNioshEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  const removeNiosh = (id: string) => {
    setNioshEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  // ==========================================================================
  // CONTROLE DAS AVALIAÇÕES NASA-TLX (salvas, editáveis, excluíveis, várias)
  // ==========================================================================
  const [nasaTlxEntries, setNasaTlxEntries] = useProjetoDado<NasaTlxEntry[]>(
    projetoAtual?.id,
    "nasaTlxEntries",
    []
  );

  const addNasaTlx = () => {
    setNasaTlxEntries((prev) => [...prev, createEmptyNasaTlxEntry()]);
  };

  const updateNasaTlx = <K extends keyof NasaTlxEntry>(
    id: string,
    field: K,
    value: NasaTlxEntry[K]
  ) => {
    setNasaTlxEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  const removeNasaTlx = (id: string) => {
    setNasaTlxEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  // ==========================================================================
  // CONTROLE DAS AVALIAÇÕES MOORE & GARG (salvas, editáveis, excluíveis, várias)
  // Persistidas na tabela "projeto_dados" (chave "mooreGargEntries").
  // ==========================================================================
  const [mooreGargEntries, setMooreGargEntries] = useProjetoDado<
    MooreGargEntry[]
  >(projetoAtual?.id, "mooreGargEntries", []);

  const addMooreGarg = () => {
    setMooreGargEntries((prev) => [...prev, createEmptyMooreGargEntry()]);
  };

  const updateMooreGarg = <K extends keyof MooreGargEntry>(
    id: string,
    field: K,
    value: MooreGargEntry[K]
  ) => {
    setMooreGargEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  const removeMooreGarg = (id: string) => {
    setMooreGargEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  // ==========================================================================
  // CONTROLE DAS AVALIAÇÕES SUZANNE RODGERS (salvas, editáveis, excluíveis, várias)
  // Persistidas na tabela "projeto_dados" (chave "rodgersEntries").
  // ==========================================================================
  const [rodgersEntries, setRodgersEntries] = useProjetoDado<RodgersEntry[]>(
    projetoAtual?.id,
    "rodgersEntries",
    []
  );

  const addRodgers = () => {
    setRodgersEntries((prev) => [...prev, createEmptyRodgersEntry()]);
  };

  const updateRodgers = <K extends keyof RodgersEntry>(
    id: string,
    field: K,
    value: RodgersEntry[K]
  ) => {
    setRodgersEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  const removeRodgers = (id: string) => {
    setRodgersEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  // ==========================================================================
  // CONTROLE DAS AVALIAÇÕES NHO 11 — ILUMINAMENTO (salvas, editáveis, excluíveis, várias)
  // Persistidas na tabela "projeto_dados" (chave "nho11Entries").
  // ==========================================================================
  const [nho11Entries, setNho11Entries] = useProjetoDado<NHO11Entry[]>(
    projetoAtual?.id,
    "nho11Entries",
    []
  );

  const addNHO11 = () => {
    setNho11Entries((prev) => [...prev, createEmptyNHO11Entry()]);
  };

  const updateNHO11 = <K extends keyof NHO11Entry>(
    id: string,
    field: K,
    value: NHO11Entry[K]
  ) => {
    setNho11Entries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  const removeNHO11 = (id: string) => {
    setNho11Entries((prev) => prev.filter((entry) => entry.id !== id));
  };

  // ========== ETAPA 6 — GESTÃO PSICOSSOCIAL PERSISTIDA POR PROJETO ==========
  // Todas as 4 estruturas abaixo agora persistem na tabela "projeto_dados".
  // "unidades" NÃO usa mais UNIDADES_INICIAIS como padrão — aquilo era dado
  // de exemplo (seed) que vazava pra dentro de projetos reais de clientes.
  // Agora começa vazio; a criação real acontece pela interface, com opção
  // de puxar os dados já cadastrados da Empresa (ver Gestaopsicossocial.tsx).
  const [unidades, setUnidades] = useProjetoDado<UnidadeOrganizacional[]>(
    projetoAtual?.id,
    "unidades",
    []
  );

  const [participantes, setParticipantes] = useProjetoDado<Participante[]>(
    projetoAtual?.id,
    "participantes",
    []
  );

  const [campanhas, setCampanhas] = useProjetoDado<Campanha[]>(
    projetoAtual?.id,
    "campanhas",
    []
  );

  const [planos, setPlanos] = useProjetoDado<PlanoAcaoPsicossocial[]>(
    projetoAtual?.id,
    "planos",
    []
  );

  // ========== IMPORTAR ACHADOS PSICOSSOCIAIS PARA A AEP ==========
  // Pega os resultados já calculados (método oficial COPSOQ) de uma campanha
  // psicossocial do projeto e sugere Perigos prontos pra AEP, na mesma
  // matriz 5x5. Nada é gravado sozinho — o ergonomista escolhe quais
  // importar e pode ajustar Probabilidade/Severidade antes de confirmar.
  // Precisa vir DEPOIS de "campanhas" existir (usa esse estado abaixo).
  const [isImportarPsicoOpen, setIsImportarPsicoOpen] = useState(false);
  const [campanhaSelecionadaId, setCampanhaSelecionadaId] = useState("");
  const [sugestoesPsico, setSugestoesPsico] = useState<
    SugestaoPerigoPsicossocial[]
  >([]);
  const [carregandoSugestoesPsico, setCarregandoSugestoesPsico] =
    useState(false);
  const [selecionadasPsico, setSelecionadasPsico] = useState<Set<number>>(
    new Set()
  );
  // O ergonomista ajusta Exigência e Eficácia (a probabilidade sai delas) e a
  // severidade, antes de confirmar a importação.
  const [ajustesPsico, setAjustesPsico] = useState<
    Record<
      number,
      { exigencia: Nota1a5; eficacia: Nota1a5; severidade: number }
    >
  >({});

  const campanhasCopsoqMediaDoProjeto = useMemo(
    () =>
      campanhas.filter(
        (c) => c.questionarioId === QUESTIONARIO_COPSOQ_MEDIA_PT.id
      ),
    [campanhas]
  );

  const handleCarregarSugestoesPsico = async (campanhaId: string) => {
    if (!campanhaId) {
      setSugestoesPsico([]);
      return;
    }
    const campanha = campanhas.find((c) => c.id === campanhaId);
    setCarregandoSugestoesPsico(true);
    const { data, error } = await supabase
      .from("respostas_psicossociais")
      .select("respostas")
      .eq("campanha_id", campanhaId);
    setCarregandoSugestoesPsico(false);
    if (error) {
      alert("Erro ao carregar respostas da campanha: " + error.message);
      return;
    }
    const respostas = (data || []).map(
      (r: any) => r.respostas as Record<string, number>
    );
    const sugestoes = gerarSugestoesPsicossociaisParaAEP(
      respostas,
      campanha?.nome || ""
    );
    setSugestoesPsico(sugestoes);
    // Só vem pré-selecionado o que tem perigo correspondente na Taxonomia.
    setSelecionadasPsico(
      new Set(
        sugestoes
          .map((s, i) => ({ s, i }))
          .filter(({ s }) => !!s.perigoCodigo)
          .map(({ i }) => i)
      )
    );
    const ajustesIniciais: typeof ajustesPsico = {};
    sugestoes.forEach((s, i) => {
      // Ponto de partida da régua, vindo da própria sugestão — o
      // ergonomista revisa Exigência e Eficácia antes de confirmar.
      ajustesIniciais[i] = {
        exigencia: s.exigenciaSugerida,
        eficacia: s.eficaciaSugerida,
        severidade: s.severidadeSugerida,
      };
    });
    setAjustesPsico(ajustesIniciais);
  };

  const handleAbrirImportarPsico = () => {
    setIsImportarPsicoOpen(true);
    const primeiraCampanhaId = campanhasCopsoqMediaDoProjeto[0]?.id || "";
    setCampanhaSelecionadaId(primeiraCampanhaId);
    if (primeiraCampanhaId) handleCarregarSugestoesPsico(primeiraCampanhaId);
    else setSugestoesPsico([]);
  };

  const handleTrocarCampanhaImportacao = (campanhaId: string) => {
    setCampanhaSelecionadaId(campanhaId);
    handleCarregarSugestoesPsico(campanhaId);
  };

  const toggleSugestaoPsico = (idx: number) => {
    setSelecionadasPsico((prev) => {
      const novo = new Set(prev);
      if (novo.has(idx)) novo.delete(idx);
      else novo.add(idx);
      return novo;
    });
  };

  const handleConfirmarImportacaoPsico = () => {
    const novasEntries: AEPEntry[] = sugestoesPsico
      .map((s, idx) => ({ s, idx }))
      // Sugestão sem perigo correspondente na Taxonomia nunca é importada.
      .filter(({ s, idx }) => selecionadasPsico.has(idx) && !!s.perigoCodigo)
      .map(({ s, idx }) => {
        const ajuste = ajustesPsico[idx] || {
          exigencia: s.exigenciaSugerida,
          eficacia: s.eficaciaSugerida,
          severidade: s.severidadeSugerida,
        };
        // Subescala de instrumento NUNCA é perigo. O que se lança é o perigo
        // nominado da Taxonomia; a subescala de origem fica registrada na
        // categoria e na fonte geradora, preservando a rastreabilidade.
        const codigoPerigo = s.perigoCodigo;
        const perigoTax = buscarPerigoPorCodigo(codigoPerigo);
        return {
          id: `entry_psico_${Date.now()}_${idx}`,
          macroAreaId: "organizacao" as MacroAreaId,
          category: `Fatores Psicossociais — ${s.subescala}`,
          perigoCodigo: codigoPerigo,
          severidadeAncora: perigoTax?.severidadeAncora,
          hazard: perigoTax?.nome || s.hazard,
          possibleInjuries: perigoTax?.danosPossiveis || s.possibleInjuries,
          sourceCircumstance: s.sourceCircumstance,
          exposedGroup: s.exposedGroup,
          exposedCount: s.exposedCount,
          activityRequirements: s.activityRequirements,
          currentControlsEfficacy: s.currentControlsEfficacy,
          perceptionIndicators: s.perceptionIndicators,
          technicalRemarks: "",
          recommendations: "",
          status: "Sob Análise" as const,
          ...(() => {
            // A sugestão psicossocial entra pela mesma régua dos demais
            // perigos: a probabilidade não vem pronta, é derivada da dupla
            // Exigência × Eficácia que o ergonomista revisou no modal.
            const exigencia = (ajuste.exigencia ?? 3) as Nota1a5;
            const eficacia = (ajuste.eficacia ?? 2) as Nota1a5;
            const severidade = ajuste.severidade;
            const probabilidade = calcularProbabilidade(exigencia, eficacia);
            return {
              exigencia,
              eficacia,
              probability: probabilidade,
              severity: severidade,
              riskLevel: classificarRisco(severidade, probabilidade),
            };
          })(),
          criadoEm: new Date().toISOString(),
        };
      });
    setEntries((prev) => [...novasEntries, ...prev]);
    setIsImportarPsicoOpen(false);
  };

  // ========== GATE DO PORTAL DO COLABORADOR (rota pública, sem login) ==========
  // Este gate vem ANTES de qualquer outro — um trabalhador respondendo a
  // pesquisa não deve ver landing page, login, ou qualquer parte do sistema
  // autenticado. Nenhum estado de sessão é necessário.
  if (isPortalColaborador) {
    return (
      <PortalColaborador
        campanhaId={paramsPortal?.get("campanha") || ""}
        questionarioId={paramsPortal?.get("questionario") || ""}
        nomeCampanha={
          paramsPortal?.get("nome")
            ? decodeURIComponent(paramsPortal.get("nome")!)
            : ""
        }
      />
    );
  }

  // ========== GATE DA LANDING PAGE (porta de entrada) ==========
  if (showLanding && !currentUser) {
    return (
      <LandingPage
        onEntrar={() => setShowLanding(false)}
        onCriarConta={() => {
          setShowLanding(false);
          // Será tratado no gate de login para pré-marcar a aba de cadastro
        }}
      />
    );
  }

  // ========== GATE DE AUTENTICAÇÃO (SUPABASE) ==========
  if (carregandoSessao) {
    return (
      <div className="min-h-screen bg-[#081D34] flex items-center justify-center">
        <p className="text-slate-400 text-xs uppercase tracking-wide">
          Carregando...
        </p>
      </div>
    );
  }
  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={setCurrentUser}
        onVoltar={() => setShowLanding(true)}
      />
    );
  }

  const isAdmin = currentUser.role === "admin";

  // ========== VISIBILIDADE DE MÓDULOS POR PAPEL ==========
  // Cargos, AET e Ferramentas ficam reservados ao admin por enquanto — não
  // fazem parte do produto que está sendo vendido agora (AEP + Psicossocial
  // integrados). O código continua 100% funcional, só não aparece na
  // navegação de quem não é admin. Ver também os gates de conteúdo logo
  // abaixo (currentTab === "cargos"/"aet"/"ferramentas"), que bloqueiam o
  // acesso mesmo se alguém tentar chegar lá pela URL/histórico.
  const modulosVisiveis = isAdmin
    ? MODULOS_NAV
    : MODULOS_NAV.filter(
        (m) => m.id !== "aet" && m.id !== "ferramentas" && m.id !== "cargos"
      );

  // ========== GATE DE LIBERAÇÃO DE CONTA ==========
  // Todo cadastro novo nasce como "pendente_aprovacao" — a pessoa consegue
  // criar a conta, mas fica travada aqui até você liberar manualmente pelo
  // Painel Admin (escolhendo o plano que ela pagou). Contas suspensas caem
  // na mesma tela, com mensagem diferente. Admin nunca é bloqueado aqui.
  if (!isAdmin && currentUser.statusConta !== "ativo") {
    const pendente = currentUser.statusConta === "pendente_aprovacao";
    return (
      <div className="min-h-screen bg-[#081D34] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 space-y-4 text-center">
          <div
            className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${
              pendente
                ? "bg-gradient-to-br from-[#1E63FF] to-[#18C29C]"
                : "bg-red-100"
            }`}
          >
            <ShieldCheck
              className={`w-7 h-7 ${pendente ? "text-white" : "text-red-600"}`}
            />
          </div>
          <h1 className="text-base font-bold text-slate-900">
            {pendente ? "Cadastro em análise" : "Conta suspensa"}
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            {pendente
              ? "Recebemos seu cadastro! Nossa equipe está liberando o acesso conforme o plano contratado. Você será avisado por e-mail assim que estiver disponível."
              : "Sua conta foi temporariamente suspensa. Entre em contato com o suporte para regularizar a situação."}
          </p>
          <button
            onClick={handleSair}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors duration-150"
          >
            Sair
          </button>
        </div>
      </div>
    );
  }

  // ========== PAINEL ADMIN (só visível pra quem tem role='admin') ==========
  if (mostrarPainelAdmin) {
    return (
      <AdminPanel
        onVoltar={() => setMostrarPainelAdmin(false)}
        onSair={handleSair}
      />
    );
  }

  // ========== ETAPA 2 — GATE DO DASHBOARD PRINCIPAL (EMPRESAS) ==========
  if (!empresaAtual) {
    return (
      <EmpresasDashboard
        empresas={empresas}
        ergonomistaNome={currentUser.nome}
        plano={currentUser.plano}
        isAdmin={isAdmin}
        onAddEmpresa={handleAddEmpresa}
        onUpdateEmpresa={handleUpdateEmpresa}
        onDeleteEmpresa={handleDeleteEmpresa}
        onOpenEmpresa={handleOpenEmpresa}
        onSair={handleSair}
        onAbrirPainelAdmin={() => setMostrarPainelAdmin(true)}
      />
    );
  }

  // ========== ETAPA 3 — GATE DO DASHBOARD DE PROJETOS (DENTRO DA EMPRESA) ==========
  if (!projetoAtual) {
    return (
      <ProjetosDashboard
        empresa={empresaAtual}
        projetos={projetosDaEmpresaAtual}
        onAddProjeto={handleAddProjeto}
        onUpdateProjeto={handleUpdateProjeto}
        onDeleteProjeto={handleDeleteProjeto}
        onOpenProjeto={handleOpenProjeto}
        onVoltarEmpresas={handleVoltarEmpresas}
        onSair={handleSair}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      {/* HEADER DA PLATAFORMA */}
      <header className="sticky top-0 z-30 bg-[#081D34] border-b border-white/5 text-white">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={LOGO_FUNDO_ESCURO}
              alt="ErgoSentry GRO"
              className="h-5 w-auto object-contain shrink-0"
            />

            <span className="w-px h-4 bg-white/10 shrink-0 hidden md:block mx-1" />

            <button
              onClick={() => setProjetoAtual(null)}
              className="text-[11px] text-slate-400 hover:text-white transition-colors duration-150 truncate hidden md:inline"
              title="Voltar aos Projetos desta Empresa"
            >
              {empresaAtual.nomeFantasia || empresaAtual.razaoSocial}
            </button>
            <span className="text-slate-600 shrink-0 hidden md:inline">/</span>
            <span className="text-[12px] font-semibold text-white truncate hidden md:inline">
              {projetoAtual.nome}
            </span>
            <span className="text-slate-600 shrink-0 hidden lg:inline">/</span>
            <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-400 truncate hidden lg:inline">
              {MODULOS_NAV.find((m) => m.id === currentTab)?.label ||
                currentTab}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setProjetoAtual(null)}
              className="text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2 py-1 rounded transition-colors duration-150 md:hidden"
              title="Voltar aos Projetos desta Empresa"
            >
              ← Projetos
            </button>
            <span className="text-[11px] text-slate-400 font-medium hidden md:inline">
              {currentUser.email}
            </span>
            <button
              onClick={handleSair}
              className="text-[10px] font-bold uppercase text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2 py-1 rounded transition-colors duration-150"
              title="Sair"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="flex items-start">
        {/* MENU LATERAL — FUNCIONALIDADES DO MÓDULO ATUAL (desktop) */}
        <aside className="w-52 shrink-0 hidden lg:flex flex-col bg-white border-r border-slate-200 min-h-[calc(100vh-44px)] py-2 px-2 sticky top-11 self-start">
          <NavGroup label="Geral" first>
            {modulosVisiveis
              .filter((m) => m.grupo === "Geral")
              .map((m) => (
                <NavItem
                  key={m.id}
                  active={currentTab === m.id}
                  onClick={() => setCurrentTab(m.id)}
                  icon={<m.Icon className="w-3.5 h-3.5" />}
                >
                  {m.label}
                </NavItem>
              ))}
          </NavGroup>

          <NavGroup label="Avaliações">
            {modulosVisiveis
              .filter((m) => m.grupo === "Avaliações")
              .map((m) => (
                <NavItem
                  key={m.id}
                  active={currentTab === m.id}
                  onClick={() => setCurrentTab(m.id)}
                  icon={<m.Icon className="w-3.5 h-3.5" />}
                >
                  {m.label}
                </NavItem>
              ))}
          </NavGroup>

          <NavGroup label="Documentos">
            {modulosVisiveis
              .filter((m) => m.grupo === "Documentos")
              .map((m) => (
                <NavItem
                  key={m.id}
                  active={currentTab === m.id}
                  onClick={() => setCurrentTab(m.id)}
                  icon={<m.Icon className="w-3.5 h-3.5" />}
                >
                  {m.label}
                </NavItem>
              ))}
          </NavGroup>

          <NavGroup label="Gestão">
            {modulosVisiveis
              .filter((m) => m.grupo === "Gestão")
              .map((m) => (
                <NavItem
                  key={m.id}
                  active={currentTab === m.id}
                  onClick={() => setCurrentTab(m.id)}
                  icon={<m.Icon className="w-3.5 h-3.5" />}
                >
                  {m.label}
                </NavItem>
              ))}
          </NavGroup>
        </aside>

        {/* NAVEGAÇÃO COMPACTA — TABLET/MOBILE (mesmas abas, sem sidebar fixa) */}
        <div className="lg:hidden w-full border-b border-slate-200 bg-white overflow-x-auto sticky top-11 z-20">
          <div className="flex gap-1 px-2 py-1.5 min-w-max">
            {modulosVisiveis.map((m) => (
              <button
                key={m.id}
                onClick={() => setCurrentTab(m.id)}
                className={`px-2.5 py-1 text-[10px] font-bold uppercase whitespace-nowrap transition-colors duration-150 rounded-md ${
                  currentTab === m.id
                    ? "bg-[#1E63FF] text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          {/* METADADOS DO DOCUMENTO / TOTALMENTE EDITÁVEIS */}
          {currentTab === "aep" && (
            <div className="bg-slate-100 border-b border-slate-200 py-3 px-4 shadow-inner">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
                {/* 1. EMPRESA / UNIDADE */}
                <div className="p-2 bg-white rounded border border-slate-200">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
                    Empresa / Unidade
                  </span>
                  <input
                    type="text"
                    value={docMetadata.empresa}
                    onChange={(e) =>
                      setDocMetadata({
                        ...docMetadata,
                        empresa: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-[#1E63FF]/40 rounded p-1 font-semibold text-slate-800"
                  />
                </div>

                {/* 2. PLANTA */}
                <div className="p-2 bg-white rounded border border-slate-200">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
                    Planta
                  </span>
                  <input
                    type="text"
                    value={docMetadata.unidade}
                    onChange={(e) =>
                      setDocMetadata({
                        ...docMetadata,
                        unidade: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-[#1E63FF]/40 rounded p-1 font-semibold text-slate-800"
                  />
                </div>

                {/* 3. SETOR DE ATIVIDADE */}
                <div className="p-2 bg-white rounded border border-slate-200">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
                    Setor de Atividade
                  </span>
                  <input
                    type="text"
                    value={docMetadata.setor}
                    onChange={(e) =>
                      setDocMetadata({ ...docMetadata, setor: e.target.value })
                    }
                    className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-[#1E63FF]/40 rounded p-1 font-semibold text-slate-800"
                  />
                </div>

                {/* 4. CARGO / FUNÇÃO */}
                <div className="p-2 bg-white rounded border border-slate-200">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
                    Cargo / Função
                  </span>
                  <input
                    type="text"
                    value={docMetadata.cargoFuncao}
                    onChange={(e) =>
                      setDocMetadata({
                        ...docMetadata,
                        cargoFuncao: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-[#1E63FF]/40 rounded p-1 font-semibold text-slate-850"
                  />
                </div>

                {/* 5. RESPONSÁVEL TÉCNICO */}
                <div className="p-2 bg-white rounded border border-slate-200">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
                    Responsável Técnico
                  </span>
                  <input
                    type="text"
                    value={docMetadata.elaborador}
                    onChange={(e) =>
                      setDocMetadata({
                        ...docMetadata,
                        elaborador: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-[#1E63FF]/40 rounded p-1 font-semibold text-slate-800"
                  />
                </div>

                {/* 6. REVISÃO DOCUMENTAL + EXPORTAR */}
                <div className="p-2 bg-white rounded border border-slate-200 flex justify-between items-center">
                  <div className="w-full">
                    <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
                      Revisão Documental
                    </span>
                    <input
                      type="text"
                      value={docMetadata.revisao}
                      onChange={(e) =>
                        setDocMetadata({
                          ...docMetadata,
                          revisao: e.target.value,
                        })
                      }
                      className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-[#1E63FF]/40 rounded p-1 font-semibold text-[#1E63FF]"
                    />
                  </div>
                  <button
                    onClick={() => {
                      const dataStr =
                        "data:text/json;charset=utf-8," +
                        encodeURIComponent(
                          JSON.stringify(
                            { metadata: docMetadata, entries, images },
                            null,
                            2
                          )
                        );
                      const downloadAnchor = document.createElement("a");
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute(
                        "download",
                        `AEP_Export_${docMetadata.empresa.replace(
                          /\s+/g,
                          "_"
                        )}.json`
                      );
                      downloadAnchor.click();
                    }}
                    className="p-2 ml-2 bg-slate-200 hover:bg-[#1E63FF] hover:text-white rounded text-slate-600 transition-all"
                    title="Exportar JSON do PGR"
                  >
                    <Download className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* BLOCO FIXO: FUNDAMENTAÇÃO DA DESCRIÇÃO DO TRABALHO E DO POSTO */}
          {/* =======================================================================
    FILTRO DE ABA: Só renderiza estes campos se o usuário estiver na aba "aep"
   ======================================================================= */}
          {currentTab === "aep" && (
            <div className="mb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              {/* CARACTERIZAÇÃO EM LARGURA TOTAL (ALINHADO COM A PÁGINA) */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-2 w-full">
                <div className="text-xs font-black uppercase tracking-wider text-slate-800">
                  1. Caracterização (Descrição Detalhada do Trabalho Real
                  Observado):
                </div>
                <textarea
                  value={docMetadata.caracterizacaoAtividade || ""}
                  onChange={(e) =>
                    setDocMetadata({
                      ...docMetadata,
                      caracterizacaoAtividade: e.target.value,
                    })
                  }
                  rows={6}
                  placeholder="O que realmente ocorre no campo: gestos reais, posturas adotadas, improvisos, estratégias de variabilidade..."
                  className="w-full bg-white border border-slate-200 rounded p-2 text-[11px] leading-relaxed focus:ring-2 focus:ring-[#1E63FF]/40 focus:outline-none resize-none text-slate-700"
                />
              </div>
            </div>
          )}
          {/* ÁREA CENTRAL */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* ABA: DASHBOARD DO PROJETO (Etapa 8) */}
            {currentTab === "projeto" && (
              <DashboardProjeto
                empresa={empresaAtual}
                projeto={projetoAtual}
                cargos={cargos}
                aepsConcluidas={aepsConcluidas}
                aetsConcluidasCount={aetsConcluidas.length}
                quantidadeAnalisesFerramentas={
                  rulaEntries.length +
                  nioshEntries.length +
                  nasaTlxEntries.length +
                  mooreGargEntries.length +
                  rodgersEntries.length +
                  nho11Entries.length
                }
                onIrParaCargos={() => setCurrentTab("cargos")}
                onIrParaAEP={() => setCurrentTab("aep")}
                onIrParaAET={() => setCurrentTab("aet")}
                onIrParaLaudoEmpresa={() => setCurrentTab("laudoEmpresa")}
              />
            )}

            {/* ABA: CARGOS DO PROJETO (Etapa 7) — só admin, ver nota em modulosVisiveis */}
            {currentTab === "cargos" && !isAdmin && (
              <RecursoRestritoAdmin onVoltar={() => setCurrentTab("inicio")} />
            )}
            {currentTab === "cargos" && isAdmin && (
              <CargosPanel
                cargos={cargos}
                onAddCargo={handleAddCargo}
                onUpdateCargo={handleUpdateCargo}
                onDeleteCargo={handleDeleteCargo}
              />
            )}

            {/* ABA: AET — ANÁLISE ERGONÔMICA DO TRABALHO (Etapa 9) — só admin, ver nota em modulosVisiveis */}
            {currentTab === "aet" && !isAdmin && (
              <RecursoRestritoAdmin onVoltar={() => setCurrentTab("inicio")} />
            )}
            {currentTab === "aet" && isAdmin && (
              <div className="space-y-6">
                <div className="bg-[#1E63FF] text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      {editingAETConcluidaId
                        ? "Editando uma AET já concluída"
                        : "AET em elaboração"}
                    </h3>
                    <p className="text-[11px] text-blue-100">
                      {editingAETConcluidaId
                        ? "Ao concluir novamente, esta AET será atualizada no histórico (não cria uma duplicata)."
                        : "Ao concluir, esta AET vai para o histórico e a tela libera para você começar a próxima."}
                    </p>
                  </div>
                  <button
                    onClick={handleConcluirAET}
                    disabled={aetWorking.atividades.length === 0}
                    title={
                      aetWorking.atividades.length === 0
                        ? "Inclua ao menos uma atividade avaliada antes de concluir esta AET"
                        : undefined
                    }
                    className="bg-white text-[#1E63FF] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wide flex items-center justify-center gap-2 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Concluir AET e Iniciar Nova
                  </button>
                </div>

                <AETMethod
                  data={aetWorking}
                  onChange={updateAetWorking}
                  rulaEntries={rulaEntries}
                  nioshEntries={nioshEntries}
                  nasaTlxEntries={nasaTlxEntries}
                  mooreGargEntries={mooreGargEntries}
                  rodgersEntries={rodgersEntries}
                  nho11Entries={nho11Entries}
                />

                <AETsConcluidasPanel
                  aetsConcluidas={aetsConcluidas}
                  onReabrir={handleReabrirAETConcluida}
                  onExcluir={handleExcluirAETConcluida}
                />
              </div>
            )}

            {/* ABA: LAUDO ERGONÔMICO DA EMPRESA (Etapa 10) */}
            {currentTab === "laudoEmpresa" && (
              <LaudoEmpresa
                empresa={empresaAtual}
                projeto={projetoAtual}
                cargos={cargos}
                aepsConcluidas={aepsConcluidas}
                campanhas={campanhas}
                acoesAEP={acoesAEP}
                textos={laudoEmpresaTextos}
                onChangeTextos={setLaudoEmpresaTextos}
                onVisualizarAEP={setAepVisualizandoId}
              />
            )}

            {/* 🛠️ ABA: ANÁLISE DE FERRAMENTAS DETALHADAS — só admin, ver nota em modulosVisiveis */}
            {currentTab === "ferramentas" && !isAdmin && (
              <RecursoRestritoAdmin onVoltar={() => setCurrentTab("inicio")} />
            )}
            {currentTab === "ferramentas" && isAdmin && (
              <div className="space-y-6">
                <AnaliseFerramentasHub
                  rulaEntries={rulaEntries}
                  addRula={addRula}
                  updateRula={updateRula}
                  removeRula={removeRula}
                  nioshEntries={nioshEntries}
                  addNiosh={addNiosh}
                  updateNiosh={updateNiosh}
                  removeNiosh={removeNiosh}
                  nasaTlxEntries={nasaTlxEntries}
                  addNasaTlx={addNasaTlx}
                  updateNasaTlx={updateNasaTlx}
                  removeNasaTlx={removeNasaTlx}
                  mooreGargEntries={mooreGargEntries}
                  addMooreGarg={addMooreGarg}
                  updateMooreGarg={updateMooreGarg}
                  removeMooreGarg={removeMooreGarg}
                  rodgersEntries={rodgersEntries}
                  addRodgers={addRodgers}
                  updateRodgers={updateRodgers}
                  removeRodgers={removeRodgers}
                  nho11Entries={nho11Entries}
                  addNHO11={addNHO11}
                  updateNHO11={updateNHO11}
                  removeNHO11={removeNHO11}
                />
              </div>
            )}

            {/* ABA 1: PAINEL DE CONTROLE DAS AEPS */}
            {currentTab === "aep" && (
              <div className="space-y-6">
                {/* BARRA DE AÇÃO — CONCLUIR ESTA AEP E INICIAR UMA NOVA (Etapa 6) */}
                <div className="bg-[#1E63FF] text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      {editingAEPConcluidaId
                        ? "Editando uma AEP já concluída"
                        : "AEP em andamento"}
                    </h3>
                    <p className="text-[11px] text-blue-100">
                      {editingAEPConcluidaId
                        ? "Ao concluir novamente, esta AEP será atualizada no histórico (não cria uma duplicata)."
                        : "Ao concluir, esta AEP vai para o histórico e a tela libera para você começar a próxima."}
                    </p>
                  </div>
                  <button
                    onClick={handleConcluirAEP}
                    disabled={entries.length === 0}
                    title={
                      entries.length === 0
                        ? "Inclua ao menos um perigo antes de concluir esta AEP"
                        : undefined
                    }
                    className="bg-white text-[#1E63FF] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wide flex items-center justify-center gap-2 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Concluir AEP e Iniciar Nova
                  </button>
                </div>

                {/* Registo Fotográfico e Anexos de Ergonomia */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="font-black text-xs uppercase tracking-wider text-slate-800 flex items-center">
                      <Camera className="w-5 h-5 text-[#1E63FF] mr-2" />
                      Módulo de Registo Fotográfico de Campo (Anexos Técnicos da
                      AEP)
                    </h3>
                    <span className="text-[10px] text-slate-400 font-bold">
                      Imagens vinculadas ao Relatório Final
                    </span>
                  </div>

                  {/* Grid de Upload/Anexação de Foto */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Formulário de Anexação */}
                    <form
                      onSubmit={handleAddImage}
                      className="lg:col-span-4 bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3 text-xs"
                    >
                      <h4 className="font-bold text-slate-700">
                        Adicionar Nova Foto ao Posto
                      </h4>

                      <div>
                        <label className="block text-slate-500 mb-1">
                          Foto do Posto / Atividade
                        </label>
                        {newImgUrl ? (
                          <div className="relative rounded-lg overflow-hidden border border-slate-200 h-32">
                            <img
                              src={newImgUrl}
                              alt="Prévia da foto"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => setNewImgUrl("")}
                              className="absolute top-1.5 right-1.5 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full transition-all"
                              title="Remover e escolher outra"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#1E63FF] hover:bg-blue-50 transition-all bg-white">
                            <ImageIcon className="w-6 h-6 text-slate-300 mb-1" />
                            <span className="text-[11px] font-bold text-slate-500">
                              Clique para anexar a foto
                            </span>
                            <span className="text-[9px] text-slate-400 mt-0.5">
                              JPG, PNG (do seu computador)
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleUploadFotoAEP}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      <div>
                        <label className="block text-slate-500 mb-0.5">
                          Título do Registo
                        </label>
                        <input
                          type="text"
                          value={newImgTitle}
                          onChange={(e) => setNewImgTitle(e.target.value)}
                          placeholder="Ex: Detalhe do alcance do membro superior"
                          className="w-full border rounded p-1.5 bg-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-500 mb-0.5">
                          Legenda Técnica / Descrição Ergonômica
                        </label>
                        <textarea
                          value={newImgDesc}
                          onChange={(e) => setNewImgDesc(e.target.value)}
                          rows={2}
                          placeholder="Ex: Postura inadequada observada durante accionamento de alavanca de travão..."
                          className="w-full border rounded p-1.5 bg-white text-xs resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={!newImgUrl}
                        className="w-full bg-[#1E63FF] hover:bg-[#1650cc] disabled:opacity-40 disabled:cursor-not-allowed text-white p-2 rounded text-xs font-bold uppercase transition-colors"
                      >
                        Anexar Foto de Campo
                      </button>

                      {/* Fotos pré-definidas para facilitação no Sandbox */}
                      <div className="pt-2 border-t">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">
                          Simular com fotos padrão:
                        </span>
                        <div className="flex gap-2">
                          {PRESET_PHOTOS.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handleAddPresetImage(p)}
                              className="text-[9px] bg-slate-200 hover:bg-blue-100 text-slate-700 px-2 py-1 rounded transition-colors border"
                            >
                              {p.title.split(" ")[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </form>

                    {/* Galeria de Fotos Anexadas */}
                    <div className="lg:col-span-8">
                      {images.length === 0 ? (
                        <div className="border border-dashed rounded-lg p-8 text-center text-slate-400 flex flex-col items-center justify-center h-full">
                          <ImageIcon className="w-8 h-8 text-slate-300 mb-2" />
                          <p className="text-xs">
                            Nenhum registo fotográfico anexado a este posto de
                            trabalho.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-full max-h-[300px] overflow-y-auto pr-1 items-start">
                          {images.map((img) => {
                            const falhouAoCarregar = imagensComErro.has(img.id);
                            return (
                              <div
                                key={img.id}
                                className="border rounded-lg overflow-hidden bg-slate-50"
                              >
                                <div className="relative group">
                                  {falhouAoCarregar ? (
                                    <div className="w-full h-32 bg-slate-100 border-b border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-center px-2">
                                      <ImageIcon className="w-5 h-5 text-slate-300" />
                                      <span className="text-[9px] font-bold text-slate-400 uppercase">
                                        Imagem não carregou
                                      </span>
                                      <span className="text-[8px] text-slate-400">
                                        Verifique o link informado
                                      </span>
                                    </div>
                                  ) : (
                                    <img
                                      src={img.url}
                                      alt={img.title}
                                      className="w-full h-32 object-cover"
                                      onError={() =>
                                        setImagensComErro((prev) =>
                                          new Set(prev).add(img.id)
                                        )
                                      }
                                    />
                                  )}
                                  <button
                                    onClick={() => handleRemoveImage(img.id)}
                                    className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full opacity-90 transition-all"
                                    title="Remover Imagem"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div className="p-2.5 space-y-1">
                                  <h5 className="font-bold text-xs text-slate-800">
                                    {img.title}
                                  </h5>
                                  <p className="text-[10px] text-slate-500 italic leading-snug">
                                    {img.description}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* SELETOR DE ABAS NR-17 */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedMacroArea("todas")}
                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide border transition-all ${
                      selectedMacroArea === "todas"
                        ? "bg-slate-800 text-white border-slate-800"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Todos ({entries.length})
                  </button>
                  {Object.values(MACRO_AREAS).map((area) => {
                    const count = entries.filter(
                      (e) => e.macroAreaId === area.id
                    ).length;
                    return (
                      <button
                        key={area.id}
                        onClick={() => setSelectedMacroArea(area.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide border flex items-center space-x-2 transition-all ${
                          selectedMacroArea === area.id
                            ? "bg-[#1E63FF] text-white border-[#1E63FF]"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <span>{area.title}</span>
                        <span className="bg-slate-200 text-slate-800 text-[10px] px-1.5 py-0.5 rounded-full font-black ml-1">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    onClick={handleAbrirImportarPsico}
                    className="ml-auto bg-white border border-[#1E63FF] text-[#1E63FF] hover:bg-blue-50 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center"
                    title="Trazer achados de uma campanha psicossocial (COPSOQ Versão Média) como Perigo na AEP"
                  >
                    <Sparkles className="w-4 h-4 mr-1.5" /> Importar Achados
                    Psicossociais
                  </button>
                  <button
                    onClick={handleOpenNewModal}
                    className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1.5" /> Incluir Perigo na AEP
                  </button>
                </div>

                {/* BUSCA */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Filtrar por termos de engenharia, GHO ou agravo..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E63FF]/40"
                  />
                </div>

                {/* GRID DE CARDS */}
                <div className="space-y-4">
                  {filteredEntries.map((entry) => {
                    const area = MACRO_AREAS[entry.macroAreaId];
                    return (
                      <div
                        key={entry.id}
                        className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
                      >
                        {/* Cabeçalho do Card */}
                        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-black uppercase bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                              NR-17 {area.title}
                            </span>
                            <span className="text-slate-300">|</span>
                            <span className="text-xs text-slate-500 font-bold">
                              {entry.category}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span
                              className={`text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full ${getRiskColor(
                                entry.riskLevel
                              )}`}
                            >
                              Risco {migrarNivelAntigo(entry.riskLevel)} · S
                              {entry.severity} × P{entry.probability}
                            </span>
                            <button
                              onClick={() => handleOpenEditModal(entry)}
                              className="p-1 text-slate-500 hover:text-[#1E63FF] rounded hover:bg-slate-200"
                              title="Editar Perigo"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                setEntries((prev) =>
                                  prev.filter((i) => i.id !== entry.id)
                                )
                              }
                              className="p-1 text-slate-500 hover:text-red-600 rounded hover:bg-slate-200"
                              title="Excluir Perigo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Corpo dos Dados */}
                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          {/* Lado Esquerdo */}
                          <div className="space-y-2">
                            <div>
                              <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                Perigo Ergonómico (Factor Adverso)
                              </h4>
                              <p className="font-semibold text-slate-900 mt-0.5 leading-relaxed">
                                {entry.hazard}
                              </p>
                            </div>
                            <div>
                              <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                Possível Lesão / Gravidade Médica Analisada
                              </h4>
                              <p className="text-slate-600 mt-0.5">
                                {entry.possibleInjuries} (Nível de Severidade:{" "}
                                {entry.severity}/5)
                              </p>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded border border-slate-150">
                              <h4 className="text-[10px] uppercase font-bold text-[#1E63FF] tracking-wider">
                                Recomendação de Engenharia / Controle
                              </h4>
                              <p className="text-slate-700 font-medium italic mt-1">
                                {entry.recommendations ||
                                  "Nenhuma recomendação protocolada."}
                              </p>
                            </div>
                          </div>

                          {/* Lado Direito */}
                          <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-200 space-y-2">
                            <h4 className="text-[11px] font-bold text-slate-700 border-b border-slate-200 pb-1">
                              Caracterização da Exposição & Evidências Clínicas
                            </h4>

                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <div>
                                <span className="font-semibold block text-slate-500">
                                  Circunstância de Campo:
                                </span>
                                <span className="text-slate-700">
                                  {entry.sourceCircumstance}
                                </span>
                              </div>
                              <div>
                                <span className="font-semibold block text-slate-500">
                                  Grupo Exposto (GHO):
                                </span>
                                <span className="text-slate-700">
                                  {entry.exposedGroup} ({entry.exposedCount}{" "}
                                  trab.)
                                </span>
                              </div>
                            </div>

                            <div className="text-[11px] pt-1 border-t border-dashed border-slate-200">
                              <span className="font-semibold block text-slate-500">
                                Exigência da Actividade (NR-17):
                              </span>
                              <span className="text-slate-600 italic">
                                {entry.activityRequirements}
                              </span>
                            </div>

                            <div className="text-[11px]">
                              <span className="font-semibold block text-slate-500">
                                Eficácia dos Controlos Existentes:
                              </span>
                              <span className="text-slate-600">
                                {entry.currentControlsEfficacy}
                              </span>
                            </div>

                            {entry.perceptionIndicators && (
                              <div className="bg-blue-50/60 p-2 rounded border border-blue-100 text-[11px]">
                                <span className="font-bold text-blue-900 uppercase block text-[9px]">
                                  Indicador de Percepção Ocupacional (COPSOQ /
                                  Clima):
                                </span>
                                <p className="text-blue-950 mt-0.5">
                                  {entry.perceptionIndicators}
                                </p>
                              </div>
                            )}

                            <div className="text-[10px] text-slate-400 text-right font-medium">
                              {entry.exigencia && entry.eficacia ? (
                                <>
                                  Exigência {entry.exigencia} × Eficácia{" "}
                                  {entry.eficacia} →{" "}
                                </>
                              ) : (
                                <>Gradação da Probabilidade: </>
                              )}
                              <strong className="text-slate-800">
                                {entry.probability} de 5
                              </strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* HISTÓRICO DE AEPs CONCLUÍDAS DESTE PROJETO (Etapa 6) */}
                <AEPsConcluidasPanel
                  aepsConcluidas={aepsConcluidas}
                  onReabrir={handleReabrirAEPConcluida}
                  onExcluir={handleExcluirAEPConcluida}
                />
              </div>
            )}

            {/* ABA: PLANO DE AÇÃO DA AEP */}
            {currentTab === "planoAcao" && (
              <PlanoAcaoAEP
                projetoId={projetoAtual.id}
                aepsConcluidas={aepsConcluidas}
                acoes={acoesAEP}
                setAcoes={setAcoesAEP}
                onVisualizarAEP={setAepVisualizandoId}
              />
            )}

            {/* ABA 2: BIBLIOTECA DE EXPOSIÇÕES ERGONÔMICAS */}
            {currentTab === "library" && (
              <ErgoLibrary onUseHazard={handleUseHazardFromLibrary} />
            )}

            {/* ABA 3: HIERARQUIA DE PRIORIDADE DAS MEDIDAS (NR-01) */}
            {currentTab === "hierarchy" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                  <div className="flex items-center space-x-3">
                    <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-700">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-950">
                        Hierarquia de Medidas de Prevenção (NR-01.5.5.1.1)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Critério legal mandatório para adopção de planos de
                        acção no PGR
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-4 leading-relaxed">
                    A NR-01 exige de forma expressa que as acções preventivas e
                    corretivas da empresa sigam estritamente uma ordem de
                    eficácia colectiva e eliminação. Medidas administrativas ou
                    o fornecimento de EPIs nunca devem ser a primeira escolha
                    caso barreiras de engenharia ou eliminação de perigos na
                    fonte sejam viáveis.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Esquerda: A Pirâmide Hierárquica */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Nível 1: Eliminação */}
                    <div className="bg-white border border-l-8 border-l-emerald-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-sm">
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-lg">
                        NÍVEL 1
                      </span>
                      <div className="space-y-1">
                        <h3 className="text-xs font-black uppercase text-emerald-950 tracking-wider">
                          1. Eliminação dos Fatores de Risco
                        </h3>
                        <p className="text-xs font-semibold text-slate-800">
                          Remover completamente o perigo da interface de
                          trabalho.
                        </p>
                        <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded">
                          <strong>Exemplo Ergonômico:</strong> Automatização
                          completa do abastecimento de matéria-prima pesada,
                          anulando a necessidade de levantamento manual pelos
                          operadores.
                        </p>
                      </div>
                    </div>

                    {/* Nível 2: Engenharia */}
                    <div className="bg-white border border-l-8 border-l-blue-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-sm">
                      <span className="bg-blue-100 text-[#1E63FF] text-xs font-black px-2.5 py-1 rounded-lg">
                        NÍVEL 2
                      </span>
                      <div className="space-y-1">
                        <h3 className="text-xs font-black uppercase text-blue-950 tracking-wider">
                          2. Medidas de Proteção Coletiva (Engenharia)
                        </h3>
                        <p className="text-xs font-semibold text-slate-800">
                          Minimizar o risco mecânico ou ergonômico directamente
                          na fonte.
                        </p>
                        <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded">
                          <strong>Exemplo Ergonômico:</strong> Implantação de
                          bancadas pneumáticas com ajuste milimétrico de altura
                          por pistão, adaptando o posto à antropometria do
                          trabalhador.
                        </p>
                      </div>
                    </div>

                    {/* Nível 3: Administrativa */}
                    <div className="bg-white border border-l-8 border-l-amber-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-sm">
                      <span className="bg-amber-100 text-amber-800 text-xs font-black px-2.5 py-1 rounded-lg">
                        NÍVEL 3
                      </span>
                      <div className="space-y-1">
                        <h3 className="text-xs font-black uppercase text-amber-950 tracking-wider">
                          3. Medidas Administrativas ou de Organização
                        </h3>
                        <p className="text-xs font-semibold text-slate-800">
                          Alterar o arranjo de tempos, ritmos ou regras de
                          tarefas da empresa.
                        </p>
                        <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded">
                          <strong>Exemplo Ergonômico:</strong> Instituição de
                          pausas obrigatórias programadas de 10 minutos para
                          cada 50 trabalhados em digitação e rodízio planeado
                          entre postos.
                        </p>
                      </div>
                    </div>

                    {/* Nível 4: EPI */}
                    <div className="bg-white border border-l-8 border-l-rose-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-sm">
                      <span className="bg-rose-100 text-rose-800 text-xs font-black px-2.5 py-1 rounded-lg">
                        NÍVEL 4
                      </span>
                      <div className="space-y-1">
                        <h3 className="text-xs font-black uppercase text-rose-950 tracking-wider">
                          4. Equipamento de Proteção Individual (EPI)
                        </h3>
                        <p className="text-xs font-semibold text-slate-800">
                          Utilizado em última instância, quando os níveis
                          anteriores forem insuficientes.
                        </p>
                        <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded">
                          <strong>Exemplo Ergonômico:</strong> Fornecimento de
                          luvas antivibração com Certificado de Aprovação (C.A.)
                          específico para operação de marteletes de mineração.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Direita: Simulação Aplicada */}
                  <div className="lg:col-span-5 bg-[#081D34] text-slate-100 p-6 rounded-2xl shadow-md border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-2 text-blue-400 mb-4">
                        <Zap className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Simulador de Controle Ergonômico
                        </span>
                      </div>

                      <label className="block text-slate-400 text-xs font-bold mb-2 uppercase">
                        Selecione o Estudo de Caso de Perigo:
                      </label>
                      <select
                        value={selectedSimHazard}
                        onChange={(e) => setSelectedSimHazard(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg p-2.5 text-xs mb-6 focus:ring-2 focus:ring-[#1E63FF]/40"
                      >
                        <option value="manual_lifting">
                          Manuseio Manual de Sacarias de 40kg
                        </option>
                        <option value="monotonous_assembly">
                          Ritmo Elevado de Digitação / Repetitividade
                        </option>
                        <option value="hand_tools">
                          Operação de Ferramentas Pneumáticas Vibratórias
                        </option>
                      </select>

                      <div className="space-y-4">
                        <h4 className="text-xs font-black text-blue-300 uppercase tracking-widest border-b border-slate-800 pb-2">
                          Plano de Mitigação Progressiva (NR-01)
                        </h4>

                        {selectedSimHazard === "manual_lifting" && (
                          <div className="space-y-3 text-[11px]">
                            <div>
                              <span className="text-emerald-400 font-bold block">
                                1. Eliminação:
                              </span>
                              <p className="text-slate-300">
                                Trocar o fornecedor de matéria-prima para
                                embalagem em silos flexíveis (Big-bags) de 1
                                tonelada, movimentados por ponte rolante. O
                                trabalho manual é 100% eliminado.
                              </p>
                            </div>
                            <div>
                              <span className="text-blue-400 font-bold block">
                                2. Protecção Coletiva (Engenharia):
                              </span>
                              <p className="text-slate-300">
                                Instalar um braço mecânico por sucção a vácuo
                                para que o trabalhador mova a sacaria de 40kg
                                sem realizar esforço de tração na coluna
                                vertebral.
                              </p>
                            </div>
                            <div>
                              <span className="text-amber-400 font-bold block">
                                3. Organização / Administrativa:
                              </span>
                              <p className="text-slate-300">
                                Substituir a embalagem de 40kg por caixas
                                menores de 15kg e programar rotatividade de
                                postos a cada 2 horas com o sector de embalagens
                                leves.
                              </p>
                            </div>
                            <div>
                              <span className="text-rose-400 font-bold block">
                                4. EPI (Último caso):
                              </span>
                              <p className="text-slate-300">
                                Uso de cintas abdominais de estabilização
                                postural lombar.
                              </p>
                            </div>
                          </div>
                        )}

                        {selectedSimHazard === "monotonous_assembly" && (
                          <div className="space-y-3 text-[11px]">
                            <div>
                              <span className="text-emerald-400 font-bold block">
                                1. Eliminação:
                              </span>
                              <p className="text-slate-300">
                                Aquisição de leitor óptico por esteira
                                automatizada para registo de dados, eliminando a
                                actividade física e mental de digitação de dados
                                de faturamento.
                              </p>
                            </div>
                            <div>
                              <span className="text-blue-400 font-bold block">
                                2. Proteção Coletiva (Engenharia):
                              </span>
                              <p className="text-slate-300">
                                Instalação de teclados e mouses ergonômicos e
                                apoios almofadados ajustáveis para evitar
                                desvios articulares mecânicos durante o ciclo.
                              </p>
                            </div>
                            <div>
                              <span className="text-amber-400 font-bold block">
                                3. Organização / Administrativa:
                              </span>
                              <p className="text-slate-300">
                                Implementação de pausas fisiológicas ativas
                                monitorizadas por software instalado nos
                                computadores locais.
                              </p>
                            </div>
                            <div>
                              <span className="text-rose-400 font-bold block">
                                4. EPI (Último caso):
                              </span>
                              <p className="text-slate-300">
                                Órteses de punho ou munhequeiras de neoprene
                                (recurso paliativo).
                              </p>
                            </div>
                          </div>
                        )}

                        {selectedSimHazard === "hand_tools" && (
                          <div className="space-y-3 text-[11px]">
                            <div>
                              <span className="text-emerald-400 font-bold block">
                                1. Eliminação:
                              </span>
                              <p className="text-slate-300">
                                Substituição do processo manual de rebarbação
                                pneumática por braço robótico de jateamento
                                isolado na cabine, sem contato humano direto.
                              </p>
                            </div>
                            <div>
                              <span className="text-blue-400 font-bold block">
                                2. Proteção Coletiva (Engenharia):
                              </span>
                              <p className="text-slate-300">
                                Instalação de balancins de gravidade zero para
                                suspensão de ferramentas e amortecedores de
                                borracha vulcanizada nos eixos rotativos.
                              </p>
                            </div>
                            <div>
                              <span className="text-amber-400 font-bold block">
                                3. Organização / Administrativa:
                              </span>
                              <p className="text-slate-300">
                                Redução estrita da jornada de exposição à
                                vibração, limitando a operação das
                                parafusadeiras a no máximo 1 hora consecutiva
                                por turno.
                              </p>
                            </div>
                            <div>
                              <span className="text-rose-400 font-bold block">
                                4. EPI (Último caso):
                              </span>
                              <p className="text-slate-300">
                                Uso de luvas antivibração certificadas com C.A.
                                para proteger as ramificações dos nervos
                                periféricos.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                      <span>Plataforma integrada com a NR-01</span>
                      <div className="bg-blue-900 text-blue-200 px-2 py-0.5 rounded font-black">
                        MTP 4.219
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ABA 4: MODELO DE IMPRESSÃO DO LAUDO COMPLETO */}
            {currentTab === "print" && (
              <div
                className="space-y-4 max-w-4xl mx-auto bg-white p-8 border rounded-xl shadow animate-in fade-in duration-300"
                id="print-area"
              >
                <div className="border-b-4 border-slate-900 pb-2 mb-4 flex justify-between items-end">
                  <div>
                    <h1 className="text-xl font-bold uppercase tracking-tight">
                      Inventário de Avaliação Ergonômica Preliminar (AEP)
                    </h1>
                    <p className="text-xs text-slate-500 font-sans">
                      Integração Mandatória ao GRO - Portaria MTP n.º 4.219 /
                      NR-01
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1 bg-[#081D34] text-white rounded text-xs font-bold uppercase hover:bg-slate-800 transition-all flex items-center"
                  >
                    <Printer className="w-3.5 h-3.5 mr-1" /> Imprimir PDF
                  </button>
                </div>

                <table className="w-full text-[10px] border-collapse border border-slate-300 mb-4">
                  <tbody>
                    <tr className="bg-slate-50 font-bold">
                      <td className="border border-slate-300 p-2 w-1/4">
                        Empresa:
                      </td>
                      <td className="border border-slate-300 p-2 font-normal w-1/4">
                        {docMetadata.empresa}
                      </td>
                      <td className="border border-slate-300 p-2 w-1/4">
                        Unidade:
                      </td>
                      <td className="border border-slate-300 p-2 font-normal w-1/4">
                        {docMetadata.unidade}
                      </td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="border border-slate-300 p-2">
                        Cargo / Função:
                      </td>
                      <td className="border border-slate-300 p-2 font-normal">
                        {docMetadata.cargoFuncao}
                      </td>
                      <td className="border border-slate-300 p-2">Sector:</td>
                      <td className="border border-slate-300 p-2 font-normal">
                        {docMetadata.setor}
                      </td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="border border-slate-300 p-2">
                        Unidade de Avaliação:
                      </td>
                      <td
                        className="border border-slate-300 p-2 font-semibold text-[#1E63FF]"
                        colSpan={3}
                      >
                        {docMetadata.identificacaoPosto}
                      </td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="border border-slate-300 p-2">
                        Responsável Técnico:
                      </td>
                      <td className="border border-slate-300 p-2 font-normal">
                        {docMetadata.elaborador}
                      </td>
                      <td className="border border-slate-300 p-2">
                        Revisão Documental:
                      </td>
                      <td className="border border-slate-300 p-2 font-normal">
                        AEP-2026 (Rev. {docMetadata.revisao})
                      </td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="border border-slate-300 p-2">
                        Tarefa Prescrita (Teórica):
                      </td>
                      <td
                        className="border border-slate-300 p-2 font-normal leading-relaxed text-slate-700"
                        colSpan={3}
                      >
                        {docMetadata.tarefaPrescrita}
                      </td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="border border-slate-300 p-2">
                        Actividade Real (Observada):
                      </td>
                      <td
                        className="border border-slate-300 p-2 font-medium leading-relaxed text-slate-800"
                        colSpan={3}
                      >
                        {docMetadata.caracterizacaoAtividade}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Quadro de Critério NR-01 */}
                <div className="border border-slate-300 p-2 text-[9px] text-slate-700 bg-slate-50 rounded mb-4 leading-relaxed">
                  <strong>
                    Referencial Metodológico de Enquadramento Legal da
                    Probabilidade (NR-01)
                  </strong>
                  : A gradação das estimativas ergonómicas segue as exigências
                  mecânicas/organizacionais da tarefa, aliadas à avaliação de
                  barreiras colectivas implementadas e às respostas
                  epidemiológicas corporativas (COPSOQ).
                </div>

                {/* ==========================================================
                    SÍNTESE DA AVALIAÇÃO — conclusão em uma linha, antes da
                    tabela detalhada. Gerada automaticamente a partir dos
                    Perigos lançados: o gestor lê a conclusão sem precisar
                    interpretar a matriz, e o detalhamento vem logo abaixo.
                   ========================================================== */}
                {(() => {
                  const sintese = sintetizarAEP(
                    entries.map((e) => ({
                      macroAreaId: e.macroAreaId,
                      riskLevel: e.riskLevel,
                    }))
                  );
                  return (
                    <div className="mb-6 border-2 border-slate-800 rounded-lg overflow-hidden">
                      <div className="bg-slate-800 text-white px-3 py-1.5">
                        <h3 className="text-[10px] font-bold uppercase tracking-wider">
                          Síntese da Avaliação Ergonômica Preliminar
                        </h3>
                      </div>
                      <div className="p-3 space-y-3">
                        <div
                          className={`text-center py-2.5 px-3 rounded font-black text-sm uppercase tracking-wide ${getRiskColor(
                            sintese.piorNivel || "Baixo"
                          )}`}
                        >
                          {sintese.frase}
                        </div>
                        <p className="text-[9px] text-slate-700 leading-relaxed text-justify">
                          {sintese.detalhe}
                        </p>

                        {/* Recapitulação por área da NR-17 */}
                        <table className="w-full text-[9px] border-collapse border border-slate-300">
                          <thead>
                            <tr className="bg-slate-100 font-bold">
                              <th className="border border-slate-300 p-1.5 text-left">
                                Área de condições de trabalho (NR-17, 17.1.1.1)
                              </th>
                              <th className="border border-slate-300 p-1.5 w-20">
                                Perigos
                              </th>
                              <th className="border border-slate-300 p-1.5 w-28">
                                Achado relevante
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.values(MACRO_AREAS).map((area) => {
                              const daArea = entries.filter(
                                (e) => e.macroAreaId === area.id
                              );
                              const temAchado = sintese.areasComAchado.includes(
                                area.id
                              );
                              return (
                                <tr key={area.id}>
                                  <td className="border border-slate-300 p-1.5">
                                    {area.title}
                                  </td>
                                  <td className="border border-slate-300 p-1.5 text-center">
                                    {daArea.length}
                                  </td>
                                  <td
                                    className={`border border-slate-300 p-1.5 text-center font-bold uppercase ${
                                      temAchado
                                        ? "text-red-700"
                                        : daArea.length
                                        ? "text-emerald-700"
                                        : "text-slate-400"
                                    }`}
                                  >
                                    {temAchado
                                      ? "Sim"
                                      : daArea.length
                                      ? "Não"
                                      : "Não avaliado"}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>

                        {/* Distribuição por nível */}
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            [
                              "Crítico",
                              "Muito Alto",
                              "Alto",
                              "Médio",
                              "Baixo",
                            ] as NivelRisco[]
                          ).map((nivel) => (
                            <span
                              key={nivel}
                              className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full ${getRiskColor(
                                nivel
                              )} ${
                                sintese.contagemPorNivel[nivel] === 0
                                  ? "opacity-30"
                                  : ""
                              }`}
                            >
                              {nivel}: {sintese.contagemPorNivel[nivel]}
                            </span>
                          ))}
                        </div>

                        <p className="text-[8px] text-slate-500 leading-relaxed border-t pt-2">
                          <strong>Critério.</strong> A probabilidade é derivada
                          da exigência da atividade e da eficácia das medidas de
                          prevenção implementadas (NR-1, subitem 1.5.4.4.5.3). O
                          nível de risco resulta da matriz Severidade ×
                          Probabilidade de cinco níveis. “Achado relevante”
                          indica perigo classificado como Alto ou superior.
                          “Não avaliado” indica área sem perigo lançado — o que,
                          se corresponder a conclusão pela não aplicabilidade,
                          deve ser registrado com justificativa técnica, não
                          presumido.
                        </p>
                      </div>
                    </div>
                  );
                })()}

                {/* TABELA DE REGISTROS DA AEP */}
                <h3 className="text-xs font-bold uppercase text-slate-800 mb-2">
                  1. Inventário de Perigos Identificados
                </h3>
                <table className="w-full text-[9px] border-collapse border border-slate-300 mb-6">
                  <thead>
                    <tr className="bg-slate-100 font-bold text-center">
                      <th className="border border-slate-300 p-2 text-left w-1/3">
                        Factor Adverso (Perigo / NR-17)
                      </th>
                      <th className="border border-slate-300 p-2 text-left w-1/3">
                        Evidências de Campo & Percepção (COPSOQ)
                      </th>
                      <th className="border border-slate-300 p-2 w-16">
                        Probabilidade (1-5)
                      </th>
                      <th className="border border-slate-300 p-2 w-16">
                        Severidade (1-5)
                      </th>
                      <th className="border border-slate-300 p-2 w-16">
                        Risco Unificado
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((e) => (
                      <tr key={e.id} className="align-top">
                        <td className="border border-slate-300 p-2">
                          <span className="font-bold text-[8px] text-[#1E63FF] block uppercase">
                            {MACRO_AREAS[e.macroAreaId].title}
                            {e.perigoCodigo ? ` · ${e.perigoCodigo}` : ""}
                          </span>
                          <p className="font-medium text-slate-900 leading-snug">
                            {e.hazard}
                          </p>
                          <p className="text-slate-500 text-[8px] mt-1">
                            Agravos Teóricos: {e.possibleInjuries}
                          </p>
                        </td>
                        <td className="border border-slate-300 p-2 text-slate-600 space-y-1">
                          <p>
                            <strong>Cenário:</strong> {e.sourceCircumstance} (
                            {e.exposedGroup} - {e.exposedCount} trab.)
                          </p>
                          <p>
                            <strong>Exigência:</strong> {e.activityRequirements}
                          </p>
                          {e.perceptionIndicators && (
                            <p className="bg-slate-50 p-1 text-[8px] border-l-2 border-blue-700 text-slate-800">
                              <strong>COPSOQ:</strong> {e.perceptionIndicators}
                            </p>
                          )}
                        </td>
                        <td className="border border-slate-300 p-2 text-center font-bold">
                          {e.probability}
                          {e.exigencia && e.eficacia && (
                            <span className="block text-[7px] font-normal text-slate-500">
                              E{e.exigencia}×Ef{e.eficacia}
                            </span>
                          )}
                        </td>
                        <td className="border border-slate-300 p-2 text-center font-bold">
                          {e.severity}
                        </td>
                        <td className="border border-slate-300 p-2 text-center font-bold uppercase">
                          {migrarNivelAntigo(e.riskLevel)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* IMAGENS NO LAUDO DE IMPRESSÃO */}
                {images.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      2. Anexos Fotográficos / Registo de Evidências
                      Biomecânicas
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {images.map((img) => (
                        <div
                          key={img.id}
                          className="border p-2 rounded bg-slate-50 flex flex-col justify-between space-y-2"
                        >
                          <img
                            src={img.url}
                            alt={img.title}
                            className="w-full h-36 object-cover rounded"
                          />
                          <div>
                            <h4 className="font-bold text-[10px] text-slate-950">
                              {img.title}
                            </h4>
                            <p className="text-[9px] text-slate-500 italic leading-snug">
                              {img.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AVALIAÇÕES RULA NO LAUDO DE IMPRESSÃO */}
                {rulaEntries.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      3. Avaliações RULA Realizadas
                    </h3>
                    {rulaEntries.map((entry, idx) => {
                      const calc = calculateRula(entry);
                      const cls = getRulaClassification(calc.finalScore);
                      return (
                        <div
                          key={entry.id}
                          className="border border-slate-300 rounded p-3 flex gap-3 text-[10px] break-inside-avoid"
                        >
                          {entry.photo && (
                            <img
                              src={entry.photo}
                              alt={entry.operacao}
                              className="w-28 h-28 object-cover rounded border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-slate-900">
                                Avaliação RULA #{idx + 1}
                                {entry.operacao ? ` — ${entry.operacao}` : ""}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold uppercase ${cls.color}`}
                              >
                                {cls.label} (Score {calc.finalScore})
                              </span>
                            </div>
                            {entry.dataAnalise && (
                              <p className="text-slate-500">
                                Data: {entry.dataAnalise}
                              </p>
                            )}
                            <p className="text-slate-600">
                              Score Tabela A: {calc.scoreA} | Score Tabela B:{" "}
                              {calc.scoreB}
                            </p>
                            {entry.interpretation && (
                              <p className="text-slate-700">
                                <strong>Interpretação:</strong>{" "}
                                {entry.interpretation}
                              </p>
                            )}
                            {entry.recommendation && (
                              <p className="text-slate-700">
                                <strong>Recomendação:</strong>{" "}
                                {entry.recommendation}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AVALIAÇÕES NIOSH NO LAUDO DE IMPRESSÃO */}
                {nioshEntries.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      4. Avaliações NIOSH Realizadas (Levantamento Manual de
                      Cargas)
                    </h3>
                    {nioshEntries.map((entry, idx) => {
                      const calc = calculateNiosh(entry);
                      const selected = calc.resultados.find(
                        (r) => r.key === entry.perfil
                      )!;
                      const cls = getNioshClassification(selected.li);
                      return (
                        <div
                          key={entry.id}
                          className="border border-slate-300 rounded p-3 flex gap-3 text-[10px] break-inside-avoid"
                        >
                          {entry.photo && (
                            <img
                              src={entry.photo}
                              alt={entry.operacao}
                              className="w-28 h-28 object-cover rounded border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-slate-900">
                                Avaliação NIOSH #{idx + 1}
                                {entry.operacao ? ` — ${entry.operacao}` : ""}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold uppercase ${cls.color}`}
                              >
                                {cls.label} (IL {selected.li.toFixed(2)})
                              </span>
                            </div>
                            {entry.dataAnalise && (
                              <p className="text-slate-500">
                                Data: {entry.dataAnalise}
                              </p>
                            )}
                            <p className="text-slate-600">
                              Perfil: {LOAD_CONSTANTS[entry.perfil].label} |
                              Peso levantado: {entry.pesoLevantado}kg | RWL:{" "}
                              {selected.rwl.toFixed(1)}kg
                            </p>
                            {entry.interpretation && (
                              <p className="text-slate-700">
                                <strong>Interpretação:</strong>{" "}
                                {entry.interpretation}
                              </p>
                            )}
                            {entry.recommendation && (
                              <p className="text-slate-700">
                                <strong>Recomendação:</strong>{" "}
                                {entry.recommendation}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AVALIAÇÕES NASA-TLX NO LAUDO DE IMPRESSÃO */}
                {nasaTlxEntries.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      5. Avaliações NASA-TLX Realizadas (Carga Mental de
                      Trabalho)
                    </h3>
                    {nasaTlxEntries.map((entry, idx) => {
                      const calc = calculateNasaTlx(entry);
                      const cls = getNasaTlxClassification(calc.finalScore);
                      return (
                        <div
                          key={entry.id}
                          className="border border-slate-300 rounded p-3 flex gap-3 text-[10px] break-inside-avoid"
                        >
                          {entry.photo && (
                            <img
                              src={entry.photo}
                              alt={entry.operacao}
                              className="w-28 h-28 object-cover rounded border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-slate-900">
                                Avaliação NASA-TLX #{idx + 1}
                                {entry.operacao ? ` — ${entry.operacao}` : ""}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold uppercase ${cls.color}`}
                              >
                                {cls.label} ({calc.finalScore.toFixed(1)})
                              </span>
                            </div>
                            {(entry.funcao ||
                              entry.avaliador ||
                              entry.dataAnalise) && (
                              <p className="text-slate-500">
                                {entry.funcao && `Função: ${entry.funcao}`}
                                {entry.avaliador &&
                                  ` | Avaliador: ${entry.avaliador}`}
                                {entry.dataAnalise &&
                                  ` | Data: ${entry.dataAnalise}`}
                              </p>
                            )}
                            <p className="text-slate-600">
                              {(Object.keys(FACTORS) as FactorKey[])
                                .map(
                                  (key) =>
                                    `${FACTORS[key]}: ${entry.magnitudes[key]} (peso ${calc.weights[key]})`
                                )
                                .join(" | ")}
                            </p>
                            {entry.interpretation && (
                              <p className="text-slate-700">
                                <strong>Interpretação:</strong>{" "}
                                {entry.interpretation}
                              </p>
                            )}
                            {entry.recommendation && (
                              <p className="text-slate-700">
                                <strong>Recomendação:</strong>{" "}
                                {entry.recommendation}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AVALIAÇÕES MOORE & GARG NO LAUDO DE IMPRESSÃO */}
                {mooreGargEntries.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      6. Avaliações Moore &amp; Garg Realizadas (Índice de
                      Esforço)
                    </h3>
                    {mooreGargEntries.map((entry, idx) => {
                      const calc = calculateMooreGarg(entry);
                      const cls = getMooreGargClassification(calc.finalScore);
                      return (
                        <div
                          key={entry.id}
                          className="border border-slate-300 rounded p-3 flex gap-3 text-[10px] break-inside-avoid"
                        >
                          {entry.photo && (
                            <img
                              src={entry.photo}
                              alt={entry.operacao}
                              className="w-28 h-28 object-cover rounded border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-slate-900">
                                Avaliação Moore &amp; Garg #{idx + 1}
                                {entry.operacao ? ` — ${entry.operacao}` : ""}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold uppercase ${cls.color}`}
                              >
                                {cls.label} ({calc.finalScore.toFixed(2)})
                              </span>
                            </div>
                            {(entry.linha || entry.dataAnalise) && (
                              <p className="text-slate-500">
                                {entry.linha && `Linha: ${entry.linha}`}
                                {entry.dataAnalise &&
                                  ` | Data: ${entry.dataAnalise}`}
                              </p>
                            )}
                            <p className="text-slate-600">
                              FIT: {calc.ieMult.toFixed(2)} | FDE:{" "}
                              {calc.deMult.toFixed(2)} (
                              {calc.percentEsforco.toFixed(0)}%) | FFE:{" "}
                              {calc.ffeMult.toFixed(2)} | FPMP:{" "}
                              {calc.fpmpMult.toFixed(2)} | FRT:{" "}
                              {calc.frtMult.toFixed(2)} | FDT:{" "}
                              {calc.fdtMult.toFixed(2)}
                            </p>
                            {entry.interpretation && (
                              <p className="text-slate-700">
                                <strong>Interpretação:</strong>{" "}
                                {entry.interpretation}
                              </p>
                            )}
                            {entry.recommendation && (
                              <p className="text-slate-700">
                                <strong>Recomendação:</strong>{" "}
                                {entry.recommendation}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AVALIAÇÕES SUZANNE RODGERS NO LAUDO DE IMPRESSÃO */}
                {rodgersEntries.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      7. Avaliações Suzanne Rodgers Realizadas (Fadiga Muscular)
                    </h3>
                    {rodgersEntries.map((entry, idx) => {
                      const calc = calculateRodgers(entry);
                      return (
                        <div
                          key={entry.id}
                          className="border border-slate-300 rounded p-3 text-[10px] break-inside-avoid"
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="font-bold text-slate-900">
                              Avaliação Rodgers #{idx + 1}
                              {entry.atividade ? ` — ${entry.atividade}` : ""}
                            </span>
                            {(entry.avaliador || entry.dataAnalise) && (
                              <span className="text-slate-500">
                                {entry.avaliador &&
                                  `Avaliador: ${entry.avaliador}`}
                                {entry.dataAnalise &&
                                  ` | Data: ${entry.dataAnalise}`}
                              </span>
                            )}
                          </div>
                          <table className="w-full border-collapse border border-slate-300 mt-1">
                            <thead>
                              <tr className="bg-slate-100">
                                <th className="border border-slate-300 p-1 text-left">
                                  Segmento
                                </th>
                                <th className="border border-slate-300 p-1">
                                  Esforço
                                </th>
                                <th className="border border-slate-300 p-1">
                                  Duração
                                </th>
                                <th className="border border-slate-300 p-1">
                                  Freq/min
                                </th>
                                <th className="border border-slate-300 p-1">
                                  Código
                                </th>
                                <th className="border border-slate-300 p-1">
                                  Risco
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {calc.results.map((r) => (
                                <tr key={r.key}>
                                  <td className="border border-slate-300 p-1 font-semibold">
                                    {r.segmentName}
                                  </td>
                                  <td className="border border-slate-300 p-1 text-center">
                                    {r.score.e}
                                  </td>
                                  <td className="border border-slate-300 p-1 text-center">
                                    {r.score.d}
                                  </td>
                                  <td className="border border-slate-300 p-1 text-center">
                                    {r.score.f}
                                  </td>
                                  <td className="border border-slate-300 p-1 text-center font-mono">
                                    {r.codigo}
                                  </td>
                                  <td
                                    className="border border-slate-300 p-1 text-center font-bold uppercase"
                                    style={{ color: r.cor }}
                                  >
                                    {r.label}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {entry.obs && (
                            <p className="text-slate-700 mt-1">
                              <strong>Observações:</strong> {entry.obs}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AVALIAÇÕES NHO 11 NO LAUDO DE IMPRESSÃO */}
                {nho11Entries.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                      8. Avaliações NHO 11 Realizadas (Iluminamento —
                      Fundacentro)
                    </h3>
                    {nho11Entries.map((entry, idx) => {
                      const resultado = calcularNHO11(entry);
                      const corLux =
                        CLASSIFICACAO_LABELS[resultado.classificacaoLux];
                      return (
                        <div
                          key={entry.id}
                          className="border border-slate-300 rounded p-3 flex gap-3 text-[10px] break-inside-avoid"
                        >
                          {entry.photo && (
                            <img
                              src={entry.photo}
                              alt={entry.operacao}
                              className="w-28 h-28 object-cover rounded border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-slate-900">
                                Avaliação NHO 11 #{idx + 1}
                                {entry.operacao ? ` — ${entry.operacao}` : ""}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold uppercase ${corLux.color}`}
                              >
                                {corLux.label} (
                                {resultado.iluminanciaMedia.toFixed(0)} lux)
                              </span>
                            </div>
                            {entry.dataAnalise && (
                              <p className="text-slate-500">
                                Data: {entry.dataAnalise}
                              </p>
                            )}
                            <p className="text-slate-600">
                              Iluminância medida:{" "}
                              {resultado.iluminanciaMedia.toFixed(0)} lux
                              {resultado.eLuxExigido !== undefined
                                ? ` | Exigido: ${resultado.eLuxExigido} lux (${resultado.percentualAtendimento}% do mínimo)`
                                : " | Sem referência numérica para o item selecionado"}
                            </p>
                            {entry.interpretation && (
                              <p className="text-slate-700">
                                <strong>Interpretação:</strong>{" "}
                                {entry.interpretation}
                              </p>
                            )}
                            {entry.recommendation && (
                              <p className="text-slate-700">
                                <strong>Recomendação:</strong>{" "}
                                {entry.recommendation}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ABA: DASHBOARD EXECUTIVO (INICIO) */}
            {currentTab === "inicio" && (
              <DashboardExecutivo
                entries={entries}
                setAba={(aba: string) => setCurrentTab(aba as typeof currentTab)}
                setIsModalOpen={setIsModalOpen}
                planosPsicossociais={planos}
                rulaEntries={rulaEntries}
                nioshEntries={nioshEntries}
                nasaTlxEntries={nasaTlxEntries}
                mooreGargEntries={mooreGargEntries}
                rodgersEntries={rodgersEntries}
                metaAEP={projetoAtual.qtdPrevistaAEP}
                totalAEPsConcluidas={aepsConcluidas.length}
                metaAET={projetoAtual.qtdPrevistaAET}
              />
            )}

            {/* ABA: GESTÃO PSICOSSOCIAL */}
            {currentTab === "gestaoPsicossocial" &&
              (isAdmin || currentUser.plano !== "starter" ? (
                <GestaoPsicossocial
                  projetoId={projetoAtual.id}
                  empresa={empresaAtual}
                  unidades={unidades}
                  setUnidades={setUnidades}
                  participantes={participantes}
                  setParticipantes={setParticipantes}
                  campanhas={campanhas}
                  setCampanhas={setCampanhas}
                  planos={planos}
                  setPlanos={setPlanos}
                />
              ) : (
                <div className="max-w-lg mx-auto text-center bg-white border border-slate-200 rounded-2xl p-8 mt-8 shadow-sm">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1E63FF] to-[#18C29C] flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    Recurso do plano Professional
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-5">
                    A Gestão Psicossocial (COPSOQ II, HSE-MSIT, Portal do
                    Colaborador e Conformidade NR-01) está disponível a partir
                    do plano <strong>Professional</strong>. Seu plano atual é{" "}
                    <strong className="capitalize">{currentUser.plano}</strong>.
                  </p>
                  <button
                    onClick={() => setProjetoAtual(null)}
                    className="bg-[#1E63FF] hover:bg-[#1650cc] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors duration-150"
                  >
                    Falar sobre upgrade de plano
                  </button>
                </div>
              ))}
          </main>
        </div>
      </div>

      {/* ==========================================
      MODAL DE MAPEAMENTO DE PERIGO E ENGENHARIA DE RISCO
      ========================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider">
                  Mapeamento de Perigo e Engenharia de Probabilidade (GRO)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Insira as evidências físicas e use o COPSOQ estritamente para
                  dosar a probabilidade corporativa.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* BLOCO 1: IDENTIFICAÇÃO DO PERIGO INTRÍNSECO */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border">
                  <h4 className="font-bold text-slate-700 uppercase tracking-wide border-b pb-1 text-[11px]">
                    1. Identificação do Factor Ergonómico (NR-17)
                  </h4>

                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Macroárea
                    </label>
                    <select
                      value={formMacroArea}
                      onChange={(e) =>
                        setFormMacroArea(e.target.value as MacroAreaId)
                      }
                      className="w-full bg-white border rounded p-1.5"
                    >
                      {Object.values(MACRO_AREAS).map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* PERIGO — vocabulário fechado (Taxonomia) */}
                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Perigo Padronizado (Taxonomia) *
                    </label>
                    <input
                      type="text"
                      value={buscaTaxonomia}
                      onChange={(e) => setBuscaTaxonomia(e.target.value)}
                      className="w-full bg-white border rounded p-1.5 mb-1.5"
                      placeholder="Buscar por código ou nome (ex: OT-01, postura, ruído)"
                    />
                    <select
                      value={formPerigoCodigo}
                      onChange={(e) =>
                        handleSelecionarPerigoTaxonomia(e.target.value)
                      }
                      className="w-full bg-white border rounded p-1.5 font-medium"
                      required
                    >
                      <option value="">
                        — Selecione o perigo desta macroárea —
                      </option>
                      {opcoesTaxonomia.map((p) => (
                        <option key={p.codigo} value={p.codigo}>
                          {rotuloPerigo(p)}
                        </option>
                      ))}
                    </select>
                    {opcoesTaxonomia.length === 0 && (
                      <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-1.5 mt-1.5">
                        Nenhum perigo desta macroárea corresponde à busca. Limpe
                        o campo de busca ou troque a macroárea.
                      </p>
                    )}
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      O nome do perigo é padronizado e não se edita. O que varia
                      de uma situação para outra é a{" "}
                      <strong>fonte geradora</strong>, no bloco ao lado.
                    </p>
                  </div>

                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Possíveis Lesões / Agravos à Saúde
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Preenchido a partir da Taxonomia — ajuste se a situação avaliada indicar outro desfecho plausível."
                      value={formPossibleInjuries}
                      onChange={(e) => setFormPossibleInjuries(e.target.value)}
                      className="w-full bg-white border rounded p-1.5 resize-none"
                    />
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Em descrição, sem CID. O inventário registra o dano
                      possível, não diagnóstico — NR-1, subitem 1.5.7.3.2, “d”.
                    </p>
                  </div>
                </div>

                {/* BLOCO 2: CARACTERIZAÇÃO DA EXPOSIÇÃO E SUTILEZA COPSOQ */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border">
                  <h4 className="font-bold text-[#1E63FF] uppercase tracking-wide border-b pb-1 text-[11px]">
                    2. Caracterização da Exposição & Diagnósticos
                  </h4>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">
                        Fonte / Circunstância real
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Posto de alimentação do moinho"
                        value={formSource}
                        onChange={(e) => setFormSource(e.target.value)}
                        className="w-full bg-white border rounded p-1.5"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">
                        GHO / Grupo Exposto
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Auxiliares Técnicos"
                        value={formExposedGroup}
                        onChange={(e) => setFormExposedGroup(e.target.value)}
                        className="w-full bg-white border rounded p-1.5"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-500 block mb-1">
                      Número de Expostos
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formExposedCount}
                      onChange={(e) =>
                        setFormExposedCount(Number(e.target.value))
                      }
                      className="w-full bg-white border rounded p-1.5"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-500 block mb-1">
                      Exigências da Actividade (Duração, Frequência,
                      Intensidade)
                    </label>
                    <input
                      type="text"
                      value={formActReq}
                      onChange={(e) => setFormActReq(e.target.value)}
                      className="w-full bg-white border rounded p-1.5"
                      placeholder="Descreva o tempo de exposição e esforço mecânico..."
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-500 block mb-1">
                      Eficácia das Medidas de Prevenção Existentes
                    </label>
                    <input
                      type="text"
                      value={formCtrlEff}
                      onChange={(e) => setFormCtrlEff(e.target.value)}
                      className="w-full bg-white border rounded p-1.5"
                      placeholder="Ex: Inexistem proteções coletivas ou pausas programadas."
                    />
                  </div>

                  <div className="bg-blue-50 p-2.5 rounded border border-blue-200">
                    <label className="font-bold text-blue-950 uppercase block text-[9px]">
                      Indicadores de Percepção Coletiva (Opcional - Ex: COPSOQ,
                      Clima)
                    </label>
                    <textarea
                      rows={2}
                      value={formCOPSOQ}
                      onChange={(e) => setFormCOPSOQ(e.target.value)}
                      className="w-full bg-white border rounded p-1 mt-1 text-[11px]"
                      placeholder="Insira dados de surveys de percepção para embasar a probabilidade..."
                    />
                  </div>
                </div>
              </div>

              {/* BLOCO 3: MEDIDAS PROPOSTAS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Recomendações e Plano de Acção
                  </label>
                  <input
                    type="text"
                    value={formRecommendations}
                    onChange={(e) => setFormRecommendations(e.target.value)}
                    className="w-full border rounded p-2"
                    placeholder="Ex: Adequação pneumática da altura das mesas industriais..."
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase block mb-1">
                    Observações Técnicas Complementares
                  </label>
                  <input
                    type="text"
                    value={formRemarks}
                    onChange={(e) => setFormRemarks(e.target.value)}
                    className="w-full border rounded p-2"
                    placeholder="Ex: Posto avaliado em horário de pico operacional."
                  />
                </div>
              </div>

              {/* BLOCO 4: AVALIAÇÃO DO RISCO — RÉGUA EXIGÊNCIA × EFICÁCIA */}
              <div className="p-4 bg-[#081D34] text-white rounded-xl space-y-4">
                <div>
                  <h4 className="font-black text-amber-400 uppercase tracking-wide text-[11px]">
                    4. Avaliação do Risco — Exigência × Eficácia
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    A probabilidade não é escolhida: ela é derivada das duas
                    notas abaixo, conforme o subitem 1.5.4.4.5.3 da NR-1, que
                    manda considerar as exigências da atividade e a eficácia
                    das medidas de prevenção implementadas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-amber-400 uppercase block mb-1">
                      Exigência da Atividade
                    </label>
                    <select
                      value={formExigencia}
                      onChange={(e) =>
                        setFormExigencia(Number(e.target.value) as Nota1a5)
                      }
                      className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-white"
                    >
                      {ESCALA_EXIGENCIA.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      {
                        ESCALA_EXIGENCIA.find((o) => o.value === formExigencia)
                          ?.criterio
                      }
                    </p>
                  </div>

                  <div>
                    <label className="font-bold text-amber-400 uppercase block mb-1">
                      Eficácia das Medidas Existentes
                    </label>
                    <select
                      value={formEficacia}
                      onChange={(e) =>
                        setFormEficacia(Number(e.target.value) as Nota1a5)
                      }
                      className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-white"
                    >
                      {ESCALA_EFICACIA.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      {
                        ESCALA_EFICACIA.find((o) => o.value === formEficacia)
                          ?.criterio
                      }
                    </p>
                  </div>
                </div>

                {/* SEVERIDADE — parte da âncora do perigo, só pode subir */}
                <div>
                  <label className="font-bold text-amber-400 uppercase block mb-1">
                    Severidade
                    {perigoSelecionado && (
                      <span className="text-slate-400 font-medium normal-case ml-1">
                        (âncora do perigo: {perigoSelecionado.severidadeAncora})
                      </span>
                    )}
                  </label>
                  <select
                    value={formSeverity}
                    onChange={(e) => setFormSeverity(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-white"
                  >
                    {ESCALA_SEVERIDADE.filter(
                      (s) =>
                        !perigoSelecionado ||
                        s.value >= perigoSelecionado.severidadeAncora
                    ).map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  {perigoSelecionado && (
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      A severidade pode ser <strong>elevada</strong> quando a
                      exposição caracterizada indicar consequência plausível de
                      maior magnitude — nunca reduzida abaixo da âncora.
                    </p>
                  )}
                </div>

                {severidadeFoiElevada && (
                  <div className="bg-amber-950/40 border border-amber-700 rounded-lg p-3">
                    <label className="font-bold text-amber-400 uppercase block mb-1">
                      Justificativa da Elevação da Severidade *
                    </label>
                    <textarea
                      rows={2}
                      value={formJustificativaSeveridade}
                      onChange={(e) =>
                        setFormJustificativaSeveridade(e.target.value)
                      }
                      className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-white resize-none"
                      placeholder="Que elemento da exposição caracterizada nesta situação justifica a consequência de maior magnitude?"
                    />
                  </div>
                )}

                {/* REGRA DO DESCUMPRIMENTO DE REQUISITO DE NR */}
                <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-3 space-y-2">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formDescumprimentoNR}
                      onChange={(e) =>
                        setFormDescumprimentoNR(e.target.checked)
                      }
                      className="mt-0.5"
                    />
                    <span className="text-[11px] leading-relaxed">
                      <strong className="text-amber-400">
                        Há descumprimento de requisito específico de NR
                      </strong>{" "}
                      sobre medida de prevenção aplicável a esta situação.
                      <span className="block text-slate-400 mt-0.5">
                        Marcando, a probabilidade vai para a gradação máxima (5)
                        independentemente da régua — NR-1, subitem 1.5.4.4.5.1.
                        Não se aplica à ausência de medida que a norma não exige
                        nominalmente.
                      </span>
                    </span>
                  </label>
                  {formDescumprimentoNR && (
                    <input
                      type="text"
                      value={formRequisitoNR}
                      onChange={(e) => setFormRequisitoNR(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-white"
                      placeholder="Qual requisito? Ex: NR-17, item 17.6.6 (assentos)"
                    />
                  )}
                </div>

                {/* RESULTADO AO VIVO */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-800 p-2.5 rounded-lg border border-slate-700">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">
                      Probabilidade
                    </span>
                    <span className="text-lg font-black text-white block mt-0.5">
                      {avaliacaoAtual.probabilidade}
                    </span>
                    <span className="text-[9px] text-slate-500 block">
                      {avaliacaoAtual.elevadaPorNorma
                        ? "elevada por descumprimento"
                        : "derivada"}
                    </span>
                  </div>
                  <div className="bg-slate-800 p-2.5 rounded-lg border border-slate-700">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">
                      Severidade
                    </span>
                    <span className="text-lg font-black text-white block mt-0.5">
                      {avaliacaoAtual.severidade}
                    </span>
                    <span className="text-[9px] text-slate-500 block">
                      {severidadeFoiElevada ? "elevada" : "âncora"}
                    </span>
                  </div>
                  <div
                    className={`p-2.5 rounded-lg border border-slate-700 ${getRiskColor(
                      avaliacaoAtual.nivelRisco
                    )}`}
                  >
                    <span className="text-[10px] font-bold block uppercase opacity-80">
                      Nível de Risco
                    </span>
                    <span className="text-sm font-black block mt-1 uppercase">
                      {avaliacaoAtual.nivelRisco}
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 leading-relaxed bg-slate-800/60 rounded p-2">
                  <strong className="text-white">Encaminhamento:</strong>{" "}
                  {PRIORIDADE_POR_NIVEL[avaliacaoAtual.nivelRisco].encaminhamento}
                </p>
              </div>

              {/* Botões */}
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
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
      MODAL — IMPORTAR ACHADOS PSICOSSOCIAIS PARA A AEP
      ========================================== */}
      {isImportarPsicoOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#081D34] text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" /> Importar
                  Achados Psicossociais
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Cada subescala em risco vira um Perigo pronto na AEP — você
                  revisa e ajusta antes de confirmar.
                </p>
              </div>
              <button
                onClick={() => setIsImportarPsicoOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {campanhasCopsoqMediaDoProjeto.length === 0 ? (
                <p className="text-slate-400 italic text-center py-8">
                  Este projeto ainda não tem nenhuma campanha do COPSOQ II —
                  Versão Média. Crie uma em Gestão Psicossocial → Campanhas &
                  Aplicação antes de importar achados.
                </p>
              ) : (
                <>
                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Campanha
                    </label>
                    <select
                      value={campanhaSelecionadaId}
                      onChange={(e) =>
                        handleTrocarCampanhaImportacao(e.target.value)
                      }
                      className="w-full border rounded p-1.5 bg-white"
                    >
                      {campanhasCopsoqMediaDoProjeto.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  {carregandoSugestoesPsico ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="w-5 h-5 text-[#1E63FF] animate-spin" />
                    </div>
                  ) : sugestoesPsico.length === 0 ? (
                    <p className="text-slate-400 italic text-center py-8">
                      Nenhuma subescala em risco (amarelo/vermelho) nessa
                      campanha até agora — ou ainda não há respostas
                      suficientes.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {sugestoesPsico.map((s, idx) => (
                        <div
                          key={idx}
                          className="border border-slate-200 rounded-lg p-3"
                        >
                          <label
                            className={`flex items-start gap-2.5 ${
                              s.perigoCodigo
                                ? "cursor-pointer"
                                : "cursor-not-allowed opacity-60"
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="mt-0.5"
                              disabled={!s.perigoCodigo}
                              checked={
                                !!s.perigoCodigo && selecionadasPsico.has(idx)
                              }
                              onChange={() => toggleSugestaoPsico(idx)}
                            />
                            <div className="flex-1">
                              {/* O que entra na AEP é o perigo da Taxonomia;
                                  a subescala aparece só como origem. */}
                              <p className="font-semibold text-slate-900">
                                {s.perigoCodigo ? (
                                  <>
                                    <span className="text-[#1E63FF]">
                                      {s.perigoCodigo}
                                    </span>{" "}
                                    — {s.hazard}
                                  </>
                                ) : (
                                  <span className="text-amber-700">
                                    Sem perigo correspondente na Taxonomia —
                                    cadastre manualmente
                                  </span>
                                )}
                              </p>
                              <div className="flex items-center gap-2 flex-wrap mt-1">
                                <span className="text-slate-600">
                                  Origem: subescala {s.subescala}
                                </span>
                                <span
                                  className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                    s.nivelRisco === "vermelho"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-amber-100 text-amber-700"
                                  }`}
                                >
                                  {s.nivelRisco === "vermelho"
                                    ? "Risco alto"
                                    : "Risco moderado"}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  média {s.mediaBruta}/5 · {s.totalRespostas}{" "}
                                  resposta(s)
                                </span>
                              </div>
                              <p className="text-slate-500 mt-1">
                                {s.dominioNome}
                              </p>
                              {s.abaixoLimiarAmostra && (
                                <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1 mt-1.5">
                                  Menos de 15 respondentes: é indício, não
                                  caracterização. Confirme por observação e
                                  diálogo em campo.
                                </p>
                              )}
                              {s.exigenciaInerente && (
                                <p className="text-[10px] text-blue-900 bg-blue-50 border border-blue-100 rounded px-2 py-1 mt-1.5">
                                  Exigência possivelmente inerente à atividade:
                                  avalie se há condições para sustentá-la
                                  (autonomia, suporte, pausas), não só o nível
                                  da exigência.
                                </p>
                              )}
                            </div>
                          </label>

                          {selecionadasPsico.has(idx) &&
                            !!s.perigoCodigo &&
                            (() => {
                              const ancora =
                                buscarPerigoPorCodigo(s.perigoCodigo)
                                  ?.severidadeAncora ?? 1;
                              const ex =
                                ajustesPsico[idx]?.exigencia ??
                                s.exigenciaSugerida;
                              const ef =
                                ajustesPsico[idx]?.eficacia ??
                                s.eficaciaSugerida;
                              const sev =
                                ajustesPsico[idx]?.severidade ??
                                s.severidadeSugerida;
                              const prob = calcularProbabilidade(ex, ef);
                              const nivel = classificarRisco(sev, prob);
                              const atualizar = (
                                campo: "exigencia" | "eficacia" | "severidade",
                                valor: number
                              ) =>
                                setAjustesPsico((prev) => ({
                                  ...prev,
                                  [idx]: {
                                    exigencia: ex,
                                    eficacia: ef,
                                    severidade: sev,
                                    [campo]: valor,
                                  } as {
                                    exigencia: Nota1a5;
                                    eficacia: Nota1a5;
                                    severidade: number;
                                  },
                                }));
                              return (
                                <div className="mt-2.5 pl-6 space-y-2">
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <div>
                                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                                        Exigência
                                      </label>
                                      <select
                                        value={ex}
                                        onChange={(e) =>
                                          atualizar(
                                            "exigencia",
                                            Number(e.target.value)
                                          )
                                        }
                                        className="w-full border rounded p-1.5 bg-white text-[11px]"
                                      >
                                        {ESCALA_EXIGENCIA.map((o) => (
                                          <option key={o.value} value={o.value}>
                                            {o.value} - {o.nivel}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                                        Eficácia
                                      </label>
                                      <select
                                        value={ef}
                                        onChange={(e) =>
                                          atualizar(
                                            "eficacia",
                                            Number(e.target.value)
                                          )
                                        }
                                        className="w-full border rounded p-1.5 bg-white text-[11px]"
                                      >
                                        {ESCALA_EFICACIA.map((o) => (
                                          <option key={o.value} value={o.value}>
                                            {o.value} - {o.nivel}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                                        Severidade
                                      </label>
                                      <select
                                        value={sev}
                                        onChange={(e) =>
                                          atualizar(
                                            "severidade",
                                            Number(e.target.value)
                                          )
                                        }
                                        className="w-full border rounded p-1.5 bg-white text-[11px]"
                                      >
                                        {ESCALA_SEVERIDADE.filter(
                                          // Severidade nunca abaixo da âncora.
                                          (sv) => sv.value >= ancora
                                        ).map((sv) => (
                                          <option
                                            key={sv.value}
                                            value={sv.value}
                                          >
                                            {sv.value} - {sv.rotulo}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px]">
                                    <span className="text-slate-500">
                                      Probabilidade derivada:{" "}
                                      <strong className="text-slate-700">
                                        {prob}
                                      </strong>
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full font-bold uppercase ${getRiskColor(
                                        nivel
                                      )}`}
                                    >
                                      {nivel}
                                    </span>
                                  </div>
                                </div>
                              );
                            })()}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsImportarPsicoOpen(false)}
                  className="px-4 py-2 bg-slate-200 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmarImportacaoPsico}
                  disabled={selecionadasPsico.size === 0}
                  className="px-6 py-2 bg-[#1E63FF] hover:bg-[#1650cc] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors duration-150"
                >
                  Importar {selecionadasPsico.size} Perigo(s)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL — VISUALIZAÇÃO SOMENTE-LEITURA DE UMA AEP ESPECÍFICA */}
      {aepVisualizandoId &&
        (() => {
          const aepParaVisualizar = aepsConcluidas.find(
            (a) => a.id === aepVisualizandoId
          );
          if (!aepParaVisualizar) return null;
          return (
            <VisualizarAEPModal
              aep={aepParaVisualizar}
              empresaNome={
                empresaAtual?.nomeFantasia || empresaAtual?.razaoSocial || ""
              }
              onClose={() => setAepVisualizandoId(null)}
            />
          );
        })()}

      {/* STYLING RULES */}
      <style>{`
        @media print {
          header, nav, aside, button, input, select, textarea, .bg-slate-100 { display: none !important; }
          #print-area { box-shadow: none !important; border: none !important; padding: 0 !important; width: 100% !important; }
        }
      `}</style>
    </div>
  );
}