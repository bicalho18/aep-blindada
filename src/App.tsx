import React, { useState, useMemo } from "react";
import {
  Briefcase,
  Truck,
  Armchair,
  Wrench,
  Thermometer,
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
} from "lucide-react";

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

export type MacroAreaId =
  | "organizacao"
  | "movimentacao"
  | "mobiliario"
  | "maquinas"
  | "conforto";

export interface MacroArea {
  id: MacroAreaId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<any>;
  color: string;
  bgLight: string;
}

export interface HazardTemplate {
  id: string;
  macroAreaId: MacroAreaId;
  category: string;
  hazard: string;
  possibleInjuries: string;
}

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

  // Matriz Corporativa 5x5 Unificada (GRO)
  probability: number;
  severity: number;
  riskLevel: "Baixo" | "Moderado" | "Alto" | "Crítico";
}

// ==========================================
// CONFIGURAÇÕES DA MATRIZ CORPORATIVA 5x5
// ==========================================

const PROBABILITY_SCALE = [
  { value: 1, label: "1 - Rara (Incomum ou histórico inexistente)" },
  {
    value: 2,
    label: "2 - Remota (Baixa frequência de exposição / Controlos rígidos)",
  },
  {
    value: 3,
    label: "3 - Possível (Exposição intermitente / Controlos parciais)",
  },
  {
    value: 4,
    label: "4 - Elevada (Exposição contínua / Sem controlos robustos)",
  },
  {
    value: 5,
    label:
      "5 - Quase Certa (Exposição crítica diária / Falha total de protecção)",
  },
];

const SEVERITY_SCALE = [
  {
    value: 1,
    label: "1 - Trivial (Desconforto passageiro sem queixas clínicas)",
  },
  {
    value: 2,
    label: "2 - Menor (Dores reversíveis, sem necessidade de afastamento)",
  },
  {
    value: 3,
    label:
      "3 - Moderada (Agravos reversíveis com afastamento temporário ex: DORT inicial)",
  },
  {
    value: 4,
    label:
      "4 - Grave (Danos crónicos com restrição funcional permanente ou prolongada)",
  },
  {
    value: 5,
    label:
      "5 - Crítica (Invalidez permanente, incapacidade total para o trabalho)",
  },
];

const calculateRiskLevel = (
  p: number,
  s: number
): "Baixo" | "Moderado" | "Alto" | "Crítico" => {
  const score = p * s;
  if (score >= 16) return "Crítico";
  if (score >= 9) return "Alto";
  if (score >= 4) return "Moderado";
  return "Baixo";
};

const getRiskColor = (level: string) => {
  switch (level) {
    case "Crítico":
      return "bg-red-600 text-white dark:bg-red-950 dark:text-red-300";
    case "Alto":
      return "bg-orange-500 text-white dark:bg-orange-950 dark:text-orange-300";
    case "Moderado":
      return "bg-amber-500 text-slate-900 dark:bg-amber-950 dark:text-amber-300";
    default:
      return "bg-green-600 text-white dark:bg-green-950 dark:text-green-300";
  }
};

const MACRO_AREAS: Record<MacroAreaId, MacroArea> = {
  organizacao: {
    id: "organizacao",
    title:
      "Organização do Trabalho (Incluindo Fatores Psicossociais e Cognitivos)",
    subtitle: "Aspectos de ritmo, cobrança e estrutura de tarefas.",
    icon: Briefcase,
    color: "text-indigo-600",
    bgLight: "bg-indigo-50",
  },
  movimentacao: {
    id: "movimentacao",
    title: "Levantamento, Transporte e Descarga de Materiais",
    subtitle: "Levantamento, transporte e descargas manuais.",
    icon: Truck,
    color: "text-amber-600",
    bgLight: "bg-amber-50",
  },
  mobiliario: {
    id: "mobiliario",
    title: "Mobiliário dos Postos de Trabalho",
    subtitle: "Bancadas, postos de checkout e assentos.",
    icon: Armchair,
    color: "text-emerald-600",
    bgLight: "bg-emerald-50",
  },
  maquinas: {
    id: "maquinas",
    title: "Trabalho com Máquinas, Equipamentos e Ferramentas Manuais",
    subtitle: "Ferramental de mão, vibrações e acionadores.",
    icon: Wrench,
    color: "text-sky-600",
    bgLight: "bg-sky-50",
  },
  conforto: {
    id: "conforto",
    title: "Condições de Conforto no Ambiente de Trabalho",
    subtitle: "Iluminação, ruído de fundo e estresse térmico.",
    icon: Thermometer,
    color: "text-rose-600",
    bgLight: "bg-rose-50",
  },
};

const HAZARD_LIBRARY: HazardTemplate[] = [
  // 1. ORGANIZAÇÃO DO TRABALHO - RITMO E CARGA
  {
    id: "org_rc_01",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard:
      "Exigência de velocidade e cadência de produção ditada de forma inflexível pela linha automatizada",
    possibleInjuries:
      "Fadiga neuropsíquica, Distúrbios do sono, Ansiedade ocupacional, Redução da capacidade de atenção, Erros operacionais decorrentes de fadiga, Esgotamento ocupacional (Burnout quando presentes demais fatores organizacionais)",
  },
  {
    id: "org_rc_02",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard:
      "Ritmo de trabalho imposto por metas incompatíveis com a capacidade operacional",
    possibleInjuries:
      "Sobrecarga mental, Estresse ocupacional, Fadiga cognitiva, Exaustão emocional, Distúrbios do sono, Transtornos ansiosos relacionados ao trabalho",
  },
  {
    id: "org_rc_03",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard:
      "Sobrecarga quantitativa de trabalho por volume excessivo de tarefas",
    possibleInjuries:
      "Sobrecarga neuropsíquica, Fadiga mental, Redução da capacidade de concentração, Burnout, Erros humanos, Transtornos relacionados ao estresse",
  },
  {
    id: "org_rc_04",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard:
      "Sobrecarga qualitativa por tarefas acima da competência ou capacitação",
    possibleInjuries:
      "Sobrecarga cognitiva, Ansiedade relacionada ao desempenho, Estresse ocupacional, Exaustão mental, Fadiga neuropsíquica",
  },
  {
    id: "org_rc_05",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard: "Ausência de pausas suficientes para recuperação psicofisiológica",
    possibleInjuries:
      "Fadiga acumulada, Distúrbios osteomusculares, Fadiga mental, Redução da atenção, Erros operacionais, Distúrbios do sono",
  },
  {
    id: "org_rc_06",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard: "Jornada prolongada de trabalho",
    possibleInjuries:
      "Fadiga física, Fadiga mental, Distúrbios cardiovasculares, Distúrbios do sono, Burnout, Redução da capacidade psicomotora",
  },
  {
    id: "org_rc_07",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard: "Trabalho noturno ou em turnos com desalinhamento circadiano",
    possibleInjuries:
      "Alterações do ritmo circadiano, Distúrbios do sono, Fadiga crônica, Redução do estado de alerta, Alterações gastrointestinais, Aumento do risco de acidentes",
  },

  // 2. ORGANIZAÇÃO DO TRABALHO - CONTROLE SOBRE O TRABALHO
  {
    id: "org_ct_01",
    macroAreaId: "organizacao",
    category: "Controle sobre o Trabalho",
    hazard: "Baixo controle sobre a forma de execução das actividades",
    possibleInjuries:
      "Estresse ocupacional, Ansiedade, Baixa motivação, Burnout, Exaustão emocional",
  },
  {
    id: "org_ct_02",
    macroAreaId: "organizacao",
    category: "Controle sobre o Trabalho",
    hazard: "Ausência de autonomia para organização da própria actividade",
    possibleInjuries:
      "Sobrecarga mental, Estresse ocupacional, Redução do engajamento, Exaustão emocional",
  },

  // 3. ORGANIZAÇÃO DO TRABALHO - RELAÇÕES INTERPESSOAIS
  {
    id: "org_ri_01",
    macroAreaId: "organizacao",
    category: "Relações Interpessoais",
    hazard: "Falta de suporte da liderança imediata",
    possibleInjuries:
      "Estresse ocupacional, Exaustão emocional, Burnout, Transtornos ansiosos, Redução do bem-estar ocupacional",
  },
  {
    id: "org_ri_02",
    macroAreaId: "organizacao",
    category: "Relações Interpessoais",
    hazard: "Falta de suporte entre colegas de trabalho",
    possibleInjuries:
      "Sofrimento psíquico relacionado ao trabalho, Estresse, Burnout, Isolamento ocupacional",
  },

  // 4. ORGANIZAÇÃO DO TRABALHO - VIOLÊNCIA E ASSÉDIO
  {
    id: "org_va_01",
    macroAreaId: "organizacao",
    category: "Violência e Assédio",
    hazard: "Exposição a assédio moral",
    possibleInjuries:
      "Sofrimento psíquico, Transtorno de ansiedade, Episódios depressivos relacionados ao trabalho, Transtorno de estresse pós-traumático (quando aplicável), Burnout, Distúrbios do sono",
  },
  {
    id: "org_va_02",
    macroAreaId: "organizacao",
    category: "Violência e Assédio",
    hazard: "Exposição a violência verbal durante o trabalho",
    possibleInjuries:
      "Estresse ocupacional, Ansiedade, Exaustão emocional, Transtornos relacionados ao estresse",
  },
  {
    id: "org_va_03",
    macroAreaId: "organizacao",
    category: "Violência e Assédio",
    hazard: "Exposição a eventos traumáticos durante a actividade laboral",
    possibleInjuries:
      "Transtorno de estresse pós-traumático, Ansiedade, Hipervigilância, Distúrbios do sono, Sofrimento psíquico",
  },

  // MODELOS DAS DEMAIS MACROÁREAS
  {
    id: "lib_mov_01",
    macroAreaId: "movimentacao",
    category: "Carga Física",
    hazard:
      "Levantamento manual de volumes compactos com massa acima dos limites calculados pela diretriz NIOSH",
    possibleInjuries:
      "Lombalgia mecânica aguda, herniação discal por compressão vertical",
  },
  {
    id: "lib_mob_01",
    macroAreaId: "mobiliario",
    category: "Posto de Trabalho",
    hazard:
      "Plano de digitação fixo em altura incompatível com a linha de repouso dos antebraços do operador",
    possibleInjuries:
      "Tenossinovite de punho, contratura severa de trapézios por elevação escapular",
  },
  {
    id: "lib_maq_01",
    macroAreaId: "maquinas",
    category: "Vibração",
    hazard:
      "Exposição contínua a níveis elevados de vibração de mãos e braços (VMB) via empunhadura deficiente",
    possibleInjuries:
      "Síndrome de Raynaud (dedos brancos), neuropatia periférica compressiva",
  },
  {
    id: "lib_cnf_01",
    macroAreaId: "conforto",
    category: "Iluminamento",
    hazard:
      "Nível de iluminamento inferior ao mínimo de lux estipulado para tarefas de alta inspecção visual",
    possibleInjuries: "Astenopia (fadiga ocular), cefaleia tensional crónica",
  },
];

const INITIAL_ENTRIES: AEPEntry[] = [
  {
    id: "entry_1",
    macroAreaId: "organizacao",
    category: "Ritmo e Carga",
    hazard:
      "Exigência de velocidade e cadência de produção ditada de forma inflexível pela linha automatizada",
    possibleInjuries:
      "Fadiga neuropsíquica, Distúrbios do sono, Ansiedade ocupacional, Redução da capacidade de atenção, Erros operacionais decorrentes de fadiga, Esgotamento ocupacional (Burnout quando presentes demais factores organizacionais)",
    sourceCircumstance:
      "Alimentação contínua da esteira de triagem rápida de minério bruto",
    exposedGroup: "Operadores de Triagem Primária",
    exposedCount: 14,
    activityRequirements:
      "Duração: 8h por turno; Frequência: Contínua; Intensidade: Alta (18 ciclos por minuto)",
    currentControlsEfficacy:
      "Parcial: Existem pausas informais, mas sem rodízio estruturado ou engenharia de velocidade flexível.",
    perceptionIndicators:
      'Dado COPSOQ da última pesquisa de clima indicou escore VERMELHO na dimensão de "Pressão Temporal e Ritmo de Trabalho" para 78% do sector.',
    technicalRemarks:
      "A percepção coletiva desfavorável do COPSOQ valida que a carga e intensidade da actividade geram alta probabilidade de adoecimento.",
    recommendations:
      "Implementar variadores de frequência na velocidade da esteira baseados no fluxo de entrada e oficializar rodízio de postos.",
    status: "Sob Análise",
    probability: 4,
    severity: 3,
    riskLevel: "Alto",
  },
];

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

export default function App() {
  const [entries, setEntries] = useState<AEPEntry[]>(INITIAL_ENTRIES);
  const [selectedMacroArea, setSelectedMacroArea] = useState<
    MacroAreaId | "todas"
  >("todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTab, setCurrentTab] = useState<
    "aep" | "library" | "hierarchy" | "print"
  >("aep");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AEPEntry | null>(null);

  // Módulo de Imagens da AEP
  const [images, setImages] = useState<ErgoImage[]>([
    {
      id: "img_default",
      url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=500&q=80",
      title: "Posto de Monitorização / Triagem Manual",
      description:
        "Registo de campo demonstrando postura estática em pé e rotação lateral frequente do tronco para alcance de comandos de esteira.",
    },
  ]);
  const [newImgUrl, setNewImgUrl] = useState("");
  const [newImgTitle, setNewImgTitle] = useState("");
  const [newImgDesc, setNewImgDesc] = useState("");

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
  const [formProbability, setFormProbability] = useState<number>(1);
  const [formSeverity, setFormSeverity] = useState<number>(1);

  // Informações de Cabeçalho da AEP (Metadados do PGR) - Totalmente Editáveis
  const [docMetadata, setDocMetadata] = useState({
    empresa: "Mineração Metais do Brasil S.A.",
    unidade: "Planta de Moagem Itaúna",
    setor: "Triagem e Expedição Física",
    elaborador: "Dr. Roberto Amarante (Ergonomista sênior)",
    dataCriacao: "2026-06-26",
    revisao: "02",
    cargoFuncao: "Operador de Triagem Primária",
    identificacaoPosto:
      "Posto de Triagem Manual de Minério e Alimentação de Britador",
    tarefaPrescrita:
      "Realizar o controlo de qualidade visual do fluxo de minério na esteira alimentadora, registar ocorrências operacionais por meio de botoeira de painel e remover detritos de rochas impróprias ou sucatas metálicas que possam danificar as moegas.",
    caracterizacaoAtividade:
      "O trabalhador permanece posicionado em pé junto ao chassi lateral da esteira rápida. O ciclo real envolve: 1) Varredura visual ininterrupta do minério passante; 2) Extensão repetitiva dos braços à frente da linha média do corpo para preensão e arremesso manual de fragmentos inadequados (peso variável entre 2kg e 12kg); 3) Comunicação de rádio bidirecional em ambiente ruidoso; 4) Acções rápidas sob estresse temporal para interromper o motor em caso de travamento do moinho.",
  });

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
    setFormProbability(1);
    setFormSeverity(1);
    setIsModalOpen(true);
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
    setFormProbability(entry.probability);
    setFormSeverity(entry.severity);
    setIsModalOpen(true);
  };

  const handleSelectTemplate = (tpl: HazardTemplate) => {
    setFormMacroArea(tpl.macroAreaId);
    setFormCategory(tpl.category);
    setFormHazard(tpl.hazard);
    setFormPossibleInjuries(tpl.possibleInjuries);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const entryData: AEPEntry = {
      id: editingEntry ? editingEntry.id : "entry_" + Date.now(),
      macroAreaId: formMacroArea,
      category: formCategory || "Geral",
      hazard: formHazard,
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
      probability: formProbability,
      severity: formSeverity,
      riskLevel: calculateRiskLevel(formProbability, formSeverity),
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      {/* HEADER DA PLATAFORMA */}
      <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 shadow-md text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">
                ErgoSentry{" "}
                <span className="text-indigo-400 font-light">GRO</span>
              </span>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                AEP Integrada à Matriz 5x5 Organizacional
              </p>
            </div>
          </div>

          <nav className="flex space-x-1">
            <button
              onClick={() => setCurrentTab("aep")}
              className={`px-3 py-2 text-xs font-bold uppercase rounded-md transition-all ${
                currentTab === "aep"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {" "}
              Painel AEP{" "}
            </button>
            <button
              onClick={() => setCurrentTab("library")}
              className={`px-3 py-2 text-xs font-bold uppercase rounded-md transition-all ${
                currentTab === "library"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {" "}
              Taxonomia de Perigos{" "}
            </button>
            <button
              onClick={() => setCurrentTab("hierarchy")}
              className={`px-3 py-2 text-xs font-bold uppercase rounded-md transition-all ${
                currentTab === "hierarchy"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {" "}
              Hierarquia de Medidas{" "}
            </button>
            <button
              onClick={() => setCurrentTab("print")}
              className={`px-3 py-2 text-xs font-bold uppercase rounded-md transition-all ${
                currentTab === "print"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {" "}
              Visualizar Laudo{" "}
            </button>
          </nav>
        </div>
      </header>

      {/* METADADOS DO DOCUMENTO / TOTALMENTE EDITÁVEIS */}
      <div className="bg-slate-100 border-b border-slate-200 py-3 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
              Empresa / Unidade
            </span>
            <input
              type="text"
              value={docMetadata.empresa}
              onChange={(e) =>
                setDocMetadata({ ...docMetadata, empresa: e.target.value })
              }
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500 rounded p-1 font-semibold text-slate-800"
            />
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
              Planta
            </span>
            <input
              type="text"
              value={docMetadata.unidade}
              onChange={(e) =>
                setDocMetadata({ ...docMetadata, unidade: e.target.value })
              }
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500 rounded p-1 font-semibold text-slate-800"
            />
          </div>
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
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500 rounded p-1 font-semibold text-slate-800"
            />
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
              Cargo / Função
            </span>
            <input
              type="text"
              value={docMetadata.cargoFuncao}
              onChange={(e) =>
                setDocMetadata({ ...docMetadata, cargoFuncao: e.target.value })
              }
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500 rounded p-1 font-semibold text-slate-850"
            />
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
              Responsável Técnico
            </span>
            <input
              type="text"
              value={docMetadata.elaborador}
              onChange={(e) =>
                setDocMetadata({ ...docMetadata, elaborador: e.target.value })
              }
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500 rounded p-1 font-semibold text-slate-800"
            />
          </div>
          <div className="p-2 bg-white rounded border border-slate-200 flex justify-between items-center">
            <div className="w-full">
              <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">
                Revisão Documental
              </span>
              <input
                type="text"
                value={docMetadata.revisao}
                onChange={(e) =>
                  setDocMetadata({ ...docMetadata, revisao: e.target.value })
                }
                className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500 rounded p-1 font-semibold text-indigo-600"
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
                  `AEP_Export_${docMetadata.empresa.replace(/\s+/g, "_")}.json`
                );
                downloadAnchor.click();
              }}
              className="p-2 ml-2 bg-slate-200 hover:bg-indigo-600 hover:text-white rounded text-slate-600 transition-all"
              title="Exportar JSON do PGR"
            >
              <Download className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* BLOCO FIXO: FUNDAMENTAÇÃO DA DESCRIÇÃO DO TRABALHO E DO POSTO */}
      {/* =======================================================================
    FILTRO DE ABA: Só renderiza estes campos se o usuário estiver na aba "aep"
   ======================================================================= */}
      {currentTab === "aep" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 px-4 sm:px-6 lg:px-8">
          {/* COLUNA DA ESQUERDA: TAREFA PRESCRITA */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col gap-2">
            <div className="text-xs font-black uppercase tracking-wider text-slate-800">
              Tarefa Prescrita (O que o RH descreve):
            </div>
            <textarea
              value={docMetadata.tarefaPrescrita || ""}
              onChange={(e) =>
                setDocMetadata({
                  ...docMetadata,
                  tarefaPrescrita: e.target.value,
                })
              }
              rows={6}
              placeholder="Realizar o controle de qualidade visual do fluxo de minério na esteira alimentadora..."
              className="w-full bg-white border border-slate-200 rounded p-2 text-[11px] leading-relaxed focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none text-slate-700"
            />
          </div>

          {/* COLUNA DA DIREITA: CARACTERIZAÇÃO */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col gap-2">
            <div className="text-xs font-black uppercase tracking-wider text-slate-800">
              2. Caracterização (Descrição Detalhada do Trabalho Real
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
              className="w-full bg-white border border-slate-200 rounded p-2 text-[11px] leading-relaxed focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none text-slate-700"
            />
          </div>
        </div>
      )}
      {/* ÁREA CENTRAL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* ABA 1: PAINEL DE CONTROLE DAS AEPS */}
        {currentTab === "aep" && (
          <div className="space-y-6">
            {/* Registo Fotográfico e Anexos de Ergonomia */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="font-black text-xs uppercase tracking-wider text-slate-800 flex items-center">
                  <Camera className="w-5 h-5 text-indigo-600 mr-2" />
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
                    <label className="block text-slate-500 mb-0.5">
                      URL da Imagem Ocupacional
                    </label>
                    <input
                      type="text"
                      value={newImgUrl}
                      onChange={(e) => setNewImgUrl(e.target.value)}
                      placeholder="Ex: https://links-de-imagens.com/foto-posto.jpg"
                      className="w-full border rounded p-1.5 bg-white text-xs"
                    />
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
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded text-xs font-bold uppercase transition-colors animate-pulse-once"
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
                          className="text-[9px] bg-slate-200 hover:bg-indigo-100 text-slate-700 px-2 py-1 rounded transition-colors border"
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-full max-h-[300px] overflow-y-auto pr-1">
                      {images.map((img) => (
                        <div
                          key={img.id}
                          className="border rounded-lg overflow-hidden bg-slate-50 flex flex-col justify-between"
                        >
                          <div className="relative group">
                            <img
                              src={img.url}
                              alt={img.title}
                              className="w-full h-32 object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=500&q=80";
                              }}
                            />
                            <button
                              onClick={() => handleRemoveImage(img.id)}
                              className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full opacity-90 transition-all"
                              title="Remover Imagem"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="p-2.5 space-y-1">
                            <h5 className="font-bold text-xs text-slate-800 line-clamp-1">
                              {img.title}
                            </h5>
                            <p className="text-[10px] text-slate-500 italic leading-snug line-clamp-2">
                              {img.description}
                            </p>
                          </div>
                        </div>
                      ))}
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
                        ? "bg-indigo-600 text-white border-indigo-600"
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
                onClick={handleOpenNewModal}
                className="ml-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center"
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
                className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* GRID DE CARDS */}
            <div className="space-y-4">
              {filteredEntries.map((entry) => {
                const area = MACRO_AREAS[entry.macroAreaId];
                return (
                  <div
                    key={entry.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all"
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
                          Matriz GRO: Risco {entry.riskLevel} (Score{" "}
                          {entry.probability * entry.severity})
                        </span>
                        <button
                          onClick={() => handleOpenEditModal(entry)}
                          className="p-1 text-slate-500 hover:text-indigo-600 rounded hover:bg-slate-200"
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
                          <h4 className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider">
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
                              {entry.exposedGroup} ({entry.exposedCount} trab.)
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
                          <div className="bg-indigo-50/60 p-2 rounded border border-indigo-100 text-[11px]">
                            <span className="font-bold text-indigo-900 uppercase block text-[9px]">
                              Indicador de Percepção Ocupacional (COPSOQ /
                              Clima):
                            </span>
                            <p className="text-indigo-950 mt-0.5">
                              {entry.perceptionIndicators}
                            </p>
                          </div>
                        )}

                        <div className="text-[10px] text-slate-400 text-right font-medium">
                          Gradação da Probabilidade Corporativa:{" "}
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
          </div>
        )}

        {/* ABA 2: TAXONOMIA DE PERIGOS ERGONÔMICOS */}
        {currentTab === "library" && (
          <div className="space-y-6">
            <div className="bg-white border p-4 rounded-xl shadow-xs">
              <h2 className="text-sm font-black uppercase text-slate-800 flex items-center">
                <ClipboardList className="w-5 h-5 text-indigo-600 mr-2" />
                Taxonomia de Perigos Ergonómicos (Biblioteca de Referência)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Utilize o glossário conceitual abaixo baseado na literatura
                científica e nas subdivisões da NR-17 para cadastrar as AEPs com
                rigor metodológico. Clique em qualquer item para iniciar uma
                ficha de perigo pré-preenchida.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.values(MACRO_AREAS).map((area) => (
                <div
                  key={area.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <h3 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center text-indigo-600 font-sans">
                    {area.title}
                  </h3>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                    {HAZARD_LIBRARY.filter(
                      (h) => h.macroAreaId === area.id
                    ).map((tpl) => (
                      <div
                        key={tpl.id}
                        onClick={() => {
                          handleOpenNewModal();
                          handleSelectTemplate(tpl);
                        }}
                        className="p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200 rounded-lg cursor-pointer transition-all text-xs"
                      >
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">
                          {tpl.category}
                        </span>
                        <p className="font-semibold text-slate-800 mt-1">
                          {tpl.hazard}
                        </p>
                        <p className="text-slate-500 text-[11px] mt-1 italic font-mono">
                          Agravos Teóricos: {tpl.possibleInjuries}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 3: HIERARQUIA DE PRIORIDADE DAS MEDIDAS (NR-01) */}
        {currentTab === "hierarchy" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs">
              <div className="flex items-center space-x-3">
                <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-700">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-950">
                    Hierarquia de Medidas de Prevenção (NR-01.5.5.1.1)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Critério legal mandatório para adopção de planos de acção no
                    PGR
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-4 leading-relaxed">
                A NR-01 exige de forma expressa que as acções preventivas e
                corretivas da empresa sigam estritamente uma ordem de eficácia
                colectiva e eliminação. Medidas administrativas ou o
                fornecimento de EPIs nunca devem ser a primeira escolha caso
                barreiras de engenharia ou eliminação de perigos na fonte sejam
                viáveis.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Esquerda: A Pirâmide Hierárquica */}
              <div className="lg:col-span-7 space-y-4">
                {/* Nível 1: Eliminação */}
                <div className="bg-white border border-l-8 border-l-emerald-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-xs">
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-lg">
                    NÍVEL 1
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase text-emerald-950 tracking-wider">
                      1. Eliminação dos Fatores de Risco
                    </h3>
                    <p className="text-xs font-semibold text-slate-800">
                      Remover completamente o perigo da interface de trabalho.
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
                <div className="bg-white border border-l-8 border-l-blue-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-xs">
                  <span className="bg-blue-100 text-blue-800 text-xs font-black px-2.5 py-1 rounded-lg">
                    NÍVEL 2
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase text-blue-950 tracking-wider">
                      2. Medidas de Proteção Coletiva (Engenharia)
                    </h3>
                    <p className="text-xs font-semibold text-slate-800">
                      Minimizar o risco mecânico ou ergonômico directamente na
                      fonte.
                    </p>
                    <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded">
                      <strong>Exemplo Ergonômico:</strong> Implantação de
                      bancadas pneumáticas com ajuste milimétrico de altura por
                      pistão, adaptando o posto à antropometria do trabalhador.
                    </p>
                  </div>
                </div>

                {/* Nível 3: Administrativa */}
                <div className="bg-white border border-l-8 border-l-amber-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-xs">
                  <span className="bg-amber-100 text-amber-800 text-xs font-black px-2.5 py-1 rounded-lg">
                    NÍVEL 3
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase text-amber-950 tracking-wider">
                      3. Medidas Administrativas ou de Organização
                    </h3>
                    <p className="text-xs font-semibold text-slate-800">
                      Alterar o arranjo de tempos, ritmos ou regras de tarefas
                      da empresa.
                    </p>
                    <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded">
                      <strong>Exemplo Ergonômico:</strong> Instituição de pausas
                      obrigatórias programadas de 10 minutos para cada 50
                      trabalhados em digitação e rodízio planeado entre postos.
                    </p>
                  </div>
                </div>

                {/* Nível 4: EPI */}
                <div className="bg-white border border-l-8 border-l-rose-500 border-slate-200 p-4 rounded-xl flex items-start space-x-4 shadow-xs">
                  <span className="bg-rose-100 text-rose-800 text-xs font-black px-2.5 py-1 rounded-lg">
                    NÍVEL 4
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase text-rose-950 tracking-wider">
                      4. Equipamento de Proteção Individual (EPI)
                    </h3>
                    <p className="text-xs font-semibold text-slate-800">
                      Utilizado em última instância, quando os níveis anteriores
                      forem insuficientes.
                    </p>
                    <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded">
                      <strong>Exemplo Ergonômico:</strong> Fornecimento de luvas
                      antivibração com Certificado de Aprovação (C.A.)
                      específico para operação de marteletes de mineração.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direita: Simulação Aplicada */}
              <div className="lg:col-span-5 bg-slate-900 text-slate-100 p-6 rounded-2xl shadow-md border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-indigo-400 mb-4">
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
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg p-2.5 text-xs mb-6 focus:ring-2 focus:ring-indigo-500"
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
                    <h4 className="text-xs font-black text-indigo-300 uppercase tracking-widest border-b border-slate-800 pb-2">
                      Plano de Mitigação Progressiva (NR-01)
                    </h4>

                    {selectedSimHazard === "manual_lifting" && (
                      <div className="space-y-3 text-[11px]">
                        <div>
                          <span className="text-emerald-400 font-bold block">
                            1. Eliminação:
                          </span>
                          <p className="text-slate-300">
                            Trocar o fornecedor de matéria-prima para embalagem
                            em silos flexíveis (Big-bags) de 1 tonelada,
                            movimentados por ponte rolante. O trabalho manual é
                            100% eliminado.
                          </p>
                        </div>
                        <div>
                          <span className="text-blue-400 font-bold block">
                            2. Protecção Coletiva (Engenharia):
                          </span>
                          <p className="text-slate-300">
                            Instalar um braço mecânico por sucção a vácuo para
                            que o trabalhador mova a sacaria de 40kg sem
                            realizar esforço de tração na coluna vertebral.
                          </p>
                        </div>
                        <div>
                          <span className="text-amber-400 font-bold block">
                            3. Organização / Administrativa:
                          </span>
                          <p className="text-slate-300">
                            Substituir a embalagem de 40kg por caixas menores de
                            15kg e programar rotatividade de postos a cada 2
                            horas com o sector de embalagens leves.
                          </p>
                        </div>
                        <div>
                          <span className="text-rose-400 font-bold block">
                            4. EPI (Último caso):
                          </span>
                          <p className="text-slate-300">
                            Uso de cintas abdominais de estabilização postural
                            lombar.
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
                            Aquisição de leitor óptico por esteira automatizada
                            para registo de dados, eliminando a actividade
                            física e mental de digitação de dados de
                            faturamento.
                          </p>
                        </div>
                        <div>
                          <span className="text-blue-400 font-bold block">
                            2. Proteção Coletiva (Engenharia):
                          </span>
                          <p className="text-slate-300">
                            Instalação de teclados e mouses ergonômicos e apoios
                            almofadados ajustáveis para evitar desvios
                            articulares mecânicos durante o ciclo.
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
                            pneumática por braço robótico de jateamento isolado
                            na cabine, sem contato humano direto.
                          </p>
                        </div>
                        <div>
                          <span className="text-blue-400 font-bold block">
                            2. Proteção Coletiva (Engenharia):
                          </span>
                          <p className="text-slate-300">
                            Instalação de balancins de gravidade zero para
                            suspensão de ferramentas e amortecedores de borracha
                            vulcanizada nos eixos rotativos.
                          </p>
                        </div>
                        <div>
                          <span className="text-amber-400 font-bold block">
                            3. Organização / Administrativa:
                          </span>
                          <p className="text-slate-300">
                            Redução estrita da jornada de exposição à vibração,
                            limitando a operação das parafusadeiras a no máximo
                            1 hora consecutiva por turno.
                          </p>
                        </div>
                        <div>
                          <span className="text-rose-400 font-bold block">
                            4. EPI (Último caso):
                          </span>
                          <p className="text-slate-300">
                            Uso de luvas antivibração certificadas com C.A. para
                            proteger as ramificações dos nervos periféricos.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Plataforma integrada com a NR-01</span>
                  <div className="bg-indigo-900 text-indigo-200 px-2 py-0.5 rounded font-black">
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
                  Integração Mandatória ao GRO - Portaria MTP n.º 4.219 / NR-01
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="px-3 py-1 bg-slate-900 text-white rounded text-xs font-bold uppercase hover:bg-slate-800 transition-all flex items-center"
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
                    className="border border-slate-300 p-2 font-semibold text-indigo-700"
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
                Referencial Metodológico de Enquadramento Legal da Probabilidade
                (NR-01)
              </strong>
              : A gradação das estimativas ergonómicas segue as exigências
              mecânicas/organizacionais da tarefa, aliadas à avaliação de
              barreiras colectivas implementadas e às respostas epidemiológicas
              corporativas (COPSOQ).
            </div>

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
                      <span className="font-bold text-[8px] text-indigo-600 block uppercase">
                        {MACRO_AREAS[e.macroAreaId].title}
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
                        <p className="bg-slate-50 p-1 text-[8px] border-l-2 border-indigo-500 text-slate-800">
                          <strong>COPSOQ:</strong> {e.perceptionIndicators}
                        </p>
                      )}
                    </td>
                    <td className="border border-slate-300 p-2 text-center font-bold">
                      {e.probability}
                    </td>
                    <td className="border border-slate-300 p-2 text-center font-bold">
                      {e.severity}
                    </td>
                    <td className="border border-slate-300 p-2 text-center font-bold uppercase">
                      {e.riskLevel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* IMAGENS NO LAUDO DE IMPRESSÃO */}
            {images.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase text-slate-800 border-b pb-1">
                  2. Anexos Fotográficos / Registo de Evidências Biomecânicas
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
          </div>
        )}
      </main>

      {/* ==========================================
      MODAL DE MAPEAMENTO DE PERIGO E ENGENHARIA DE RISCO
      ========================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center">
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

                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Subcategoria
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Carga Postural, Organização Temporal"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-white border rounded p-1.5"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Perigo Ergonómico (Interface Homem-Tarefa) *
                    </label>
                    <textarea
                      rows={2}
                      value={formHazard}
                      onChange={(e) => setFormHazard(e.target.value)}
                      className="w-full bg-white border rounded p-1.5 font-medium"
                      placeholder="Descreva o perigo físico ou organizacional real..."
                      required
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">
                      Possíveis Lesões / Agravos à Saúde (Severidade Médica)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ex: Síndrome do Túnel do Carpo, Lombalgia por Cisalhamento"
                      value={formPossibleInjuries}
                      onChange={(e) => setFormPossibleInjuries(e.target.value)}
                      className="w-full bg-white border rounded p-1.5 resize-none"
                    />
                  </div>
                </div>

                {/* BLOCO 2: CARACTERIZAÇÃO DA EXPOSIÇÃO E SUTILEZA COPSOQ */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border">
                  <h4 className="font-bold text-indigo-600 uppercase tracking-wide border-b pb-1 text-[11px]">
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

                  <div className="bg-indigo-50 p-2.5 rounded border border-indigo-200">
                    <label className="font-bold text-indigo-950 uppercase block text-[9px]">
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

              {/* BLOCO 4: CALIBRAGEM DA MATRIZ UNIFICADA 5x5 DA EMPRESA */}
              <div className="p-4 bg-slate-900 text-white rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                  <label className="font-black text-amber-400 uppercase tracking-wide block mb-1">
                    Probabilidade Corporativa
                  </label>
                  <select
                    value={formProbability}
                    onChange={(e) => setFormProbability(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-white"
                  >
                    {PROBABILITY_SCALE.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-black text-amber-400 uppercase tracking-wide block mb-1">
                    Severidade Ocupacional
                  </label>
                  <select
                    value={formSeverity}
                    onChange={(e) => setFormSeverity(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-white"
                  >
                    {SEVERITY_SCALE.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-center bg-slate-800 p-2.5 rounded-lg border border-slate-700">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">
                    Nível de Risco Residual
                  </span>
                  <span className="text-sm font-black text-white uppercase block mt-1">
                    {calculateRiskLevel(formProbability, formSeverity)} (
                    {formProbability * formSeverity} / 25)
                  </span>
                </div>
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
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STYLING RULES */}
      <style>{`
        @media print {
          header, nav, button, input, select, textarea, .bg-slate-100 { display: none !important; }
          #print-area { box-shadow: none !important; border: none !important; padding: 0 !important; width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
