export interface Method {
  id: string;
  nome: string;
  sigla: string;
  categoria:
    | "postural"
    | "repetitividade"
    | "movimentacao"
    | "mental"
    | "percepcao"
    | "organizacao"
    | "instrumentacao";
  descricao: string;
  objetivo: string;
}

export const CATEGORIES = {
  postural: { label: "Avaliação Postural", icon: "📌" },
  movimentacao: { label: "Movimentação Manual de Cargas", icon: "📦" },
  repetitividade: { label: "Repetitividade", icon: "🔁" },
  mental: { label: "Carga Mental", icon: "🧠" },
  percepcao: { label: "Percepção do Trabalhador", icon: "💪" },
  organizacao: { label: "Organização do Trabalho", icon: "📊" },
  instrumentacao: { label: "Instrumentação", icon: "📈" },
};

export const ergoMethods: Method[] = [
  // --- Avaliação Postural ---
  // OBS: O método RULA foi removido desta lista genérica porque agora
  // possui sua própria calculadora interativa (ver componente RulaMethod.tsx),
  // exibida sempre no topo da aba "Análise de Ferramentas".
  {
    id: "reba",
    sigla: "REBA",
    nome: "Rapid Entire Body Assessment",
    categoria: "postural",
    descricao: "Avaliação rápida de todo o corpo.",
    objetivo: "",
  },
  {
    id: "owas",
    sigla: "OWAS",
    nome: "Ovako Working Posture Analysis System",
    categoria: "postural",
    descricao: "Identificação de posturas desconfortáveis de trabalho.",
    objetivo: "",
  },
  {
    id: "rosa",
    sigla: "ROSA",
    nome: "Rapid Office Strain Assessment",
    categoria: "postural",
    descricao: "Avaliação ergonômica de postos administrativos.",
    objetivo: "",
  },
  {
    id: "qec",
    sigla: "QEC",
    nome: "Quick Exposure Check",
    categoria: "postural",
    descricao: "Avaliação rápida de exposição a riscos biomecânicos.",
    objetivo: "",
  },
  {
    id: "art",
    sigla: "ART",
    nome: "Assessment of Repetitive Tasks",
    categoria: "postural",
    descricao: "Avaliação de tarefas repetitivas de membros superiores.",
    objetivo: "",
  },
  {
    id: "plibel",
    sigla: "PLIBEL",
    nome: "Method for Identification of Musculoskeletal Risks",
    categoria: "postural",
    descricao: "Identificação de riscos musculoesqueléticos por questionário.",
    objetivo: "",
  },
  {
    id: "mantra",
    sigla: "ManTRA",
    nome: "Manual Tasks Risk Assessment",
    categoria: "postural",
    descricao: "Avaliação de risco em tarefas manuais complexas.",
    objetivo: "",
  },
  {
    id: "harm",
    sigla: "HARM",
    nome: "Hand Arm Risk Assessment Method",
    categoria: "postural",
    descricao: "Método de avaliação de risco para mãos e braços.",
    objetivo: "",
  },
  {
    id: "kim",
    sigla: "KIM",
    nome: "Key Indicator Method",
    categoria: "postural",
    descricao: "Método de indicadores chave para posturas e esforços.",
    objetivo: "",
  },

  // --- Repetitividade ---
  {
    id: "ocra_chk",
    sigla: "OCRA Checklist",
    nome: "Occupational Repetitive Actions Checklist",
    categoria: "repetitividade",
    descricao: "Triagem e avaliação do risco por repetitividade.",
    objetivo: "",
  },
  {
    id: "ocra_idx",
    sigla: "OCRA Index",
    nome: "Occupational Repetitive Actions Index",
    categoria: "repetitividade",
    descricao: "Cálculo complexo do índice de exposição à repetitividade.",
    objetivo: "",
  },
  {
    id: "hal_acgih",
    sigla: "HAL (ACGIH)",
    nome: "Hand Activity Level",
    categoria: "repetitividade",
    descricao: "Nível de atividade manual e força compressiva.",
    objetivo: "",
  },
  // OBS: O Strain Index (Moore & Garg) foi removido desta lista genérica
  // porque agora possui sua própria calculadora interativa
  // (ver componente MooreGargMethod.tsx).

  // --- Movimentação Manual ---
  // OBS: A Equação NIOSH foi removida desta lista genérica porque agora
  // possui sua própria calculadora interativa (ver componente NioshMethod.tsx).
  {
    id: "snook_ciriello",
    sigla: "Snook & Ciriello",
    nome: "Tabelas de Snook & Ciriello",
    categoria: "movimentacao",
    descricao:
      "Avaliação psicofísica de empurre, puxou, levantamento e transporte.",
    objetivo: "",
  },
  {
    id: "mac_tool",
    sigla: "MAC Tool",
    nome: "Manual Handling Assessment Charts",
    categoria: "movimentacao",
    descricao: "Ferramenta de triagem do HSE para levantamento e transporte.",
    objetivo: "",
  },
  {
    id: "rapp_tool",
    sigla: "RAPP Tool",
    nome: "Risk Assessment of Pushing and Pulling",
    categoria: "movimentacao",
    descricao: "Avaliação de risco para empurrar e puxar cargas.",
    objetivo: "",
  },
  {
    id: "mapo",
    sigla: "MAPO",
    nome: "Movement and Assistance of Hospital Patients",
    categoria: "movimentacao",
    descricao: "Avaliação de risco na movimentação de pacientes.",
    objetivo: "",
  },
  {
    id: "iso11228",
    sigla: "ISO 11228",
    nome: "Ergonomics - Manual handling",
    categoria: "movimentacao",
    descricao:
      "Normas internacionais para levantamento, transporte, empurre e puxou.",
    objetivo: "",
  },

  // --- Carga Mental ---
  // OBS: O NASA-TLX foi removido desta lista genérica porque agora possui
  // sua própria calculadora interativa (ver componente NasaTlxMethod.tsx).
  {
    id: "copsoq",
    sigla: "COPSOQ",
    nome: "Copenhagen Psychosocial Questionnaire",
    categoria: "mental",
    descricao: "Avaliação de fatores psicossociais no trabalho.",
    objetivo: "",
  },
  {
    id: "jcq",
    sigla: "JCQ",
    nome: "Job Content Questionnaire",
    categoria: "mental",
    descricao: "Modelo Demanda-Controle de Karasek.",
    objetivo: "",
  },
  {
    id: "eri",
    sigla: "ERI",
    nome: "Effort-Reward Imbalance",
    categoria: "mental",
    descricao: "Avaliação de desequilíbrio entre esforço e recompensa.",
    objetivo: "",
  },
  {
    id: "hse_standards",
    sigla: "HSE Management Standards",
    nome: "HSE Stress Indicator Tool",
    categoria: "mental",
    descricao: "Indicadores de estresse organizacional do Reino Unido.",
    objetivo: "",
  },

  // --- Percepção do Trabalhador ---
  {
    id: "borg_cr10",
    sigla: "Escala Borg CR10",
    nome: "Escala de Categoria-Razão de Borg",
    categoria: "percepcao",
    descricao: "Quantificação subjetiva da percepção de esforço e dor.",
    objetivo: "",
  },
  {
    id: "borg_620",
    sigla: "Escala Borg 6-20",
    nome: "Escala de Esforço Percebido Original",
    categoria: "percepcao",
    descricao: "Percepção de esforço baseada na frequência cardíaca.",
    objetivo: "",
  },
  {
    id: "eva",
    sigla: "EVA",
    nome: "Escala Visual Analógica",
    categoria: "percepcao",
    descricao: "Medição linear da intensidade da dor percebida.",
    objetivo: "",
  },
  {
    id: "corlett",
    sigla: "Corlett",
    nome: "Diagrama de Corlett & Bishop",
    categoria: "percepcao",
    descricao: "Mapeamento topográfico de desconforto e dor postural.",
    objetivo: "",
  },
  {
    id: "nmq",
    sigla: "NMQ",
    nome: "Nordic Musculoskeletal Questionnaire",
    categoria: "percepcao",
    descricao: "Questionário Nórdico de sintomas osteomusculares.",
    objetivo: "",
  },

  // --- Organização do Trabalho ---
  {
    id: "cronoanalise",
    sigla: "Cronoanálise",
    nome: "Estudo de Tempos e Métodos",
    categoria: "organizacao",
    descricao: "Mapeamento de tempos operacionais e micro-pausas.",
    objetivo: "",
  },
  {
    id: "mtm",
    sigla: "MTM",
    nome: "Methods-Time Measurement",
    categoria: "organizacao",
    descricao: "Sistema de tempos predeterminados para movimentos básicos.",
    objetivo: "",
  },
  {
    id: "most",
    sigla: "MOST",
    nome: "Maynard Operation Sequence Technique",
    categoria: "organizacao",
    descricao: "Cálculo simplificado de tempos operacionais sequenciais.",
    objetivo: "",
  },
  {
    id: "work_sampling",
    sigla: "Work Sampling",
    nome: "Aostragem do Trabalho",
    categoria: "organizacao",
    descricao: "Análise estatística de atividades e tempos ociosos.",
    objetivo: "",
  },

  // --- Instrumentação ---
  {
    id: "goniometria",
    sigla: "Goniometria",
    nome: "Mensuração de Ângulos Articulares",
    categoria: "instrumentacao",
    descricao: "Medição dos arcos de movimento articular.",
    objetivo: "",
  },
  {
    id: "dinamometria",
    sigla: "Dinamometria",
    nome: "Mensuração de Força Muscular",
    categoria: "instrumentacao",
    descricao: "Medição objetiva de forças de tração e preensão.",
    objetivo: "",
  },
  {
    id: "inclinometria",
    sigla: "Inclinometria",
    nome: "Medição de Inclinação Angular",
    categoria: "instrumentacao",
    descricao: "Monitoramento contínuo de ângulos de segmentos corporais.",
    objetivo: "",
  },
  {
    id: "eletromiografia",
    sigla: "Eletromiografia",
    nome: "EMG de Superfície",
    categoria: "instrumentacao",
    descricao: "Análise da atividade elétrica e fadiga muscular.",
    objetivo: "",
  },
  {
    id: "motion_capture",
    sigla: "Captura de Movimento",
    nome: "Cinematometria / MoCap",
    categoria: "instrumentacao",
    descricao: "Rastreamento tridimensional computadorizado de movimentos.",
    objetivo: "",
  },
  {
    id: "baropodometria",
    sigla: "Baropodometria",
    nome: "Análise de Pressão Plantar",
    categoria: "instrumentacao",
    descricao: "Estudo das pressões e distribuição do peso corporal.",
    objetivo: "",
  },
  {
    id: "luximetria",
    sigla: "Luximetria",
    nome: "Avaliação de Iluminamento",
    categoria: "instrumentacao",
    descricao: "Medição de níveis de iluminância do posto de trabalho.",
    objetivo: "",
  },
  {
    id: "decibelimetria",
    sigla: "Decibelimetria",
    nome: "Medição de Nível de Pressão Sonora",
    categoria: "instrumentacao",
    descricao: "Avaliação pontual de ruído ambiente.",
    objetivo: "",
  },
  {
    id: "dosimetria",
    sigla: "Dosimetria",
    nome: "Dosimetria de Ruído",
    categoria: "instrumentacao",
    descricao: "Avaliação da dose de ruído acumulada na jornada.",
    objetivo: "",
  },
  {
    id: "vibracao",
    sigla: "Vibração",
    nome: "Vibração de Corpo Inteiro / VMB",
    categoria: "instrumentacao",
    descricao: "Medição de aceleração de vibrações nas mãos/braços ou corpo.",
    objetivo: "",
  },
  {
    id: "ibutg",
    sigla: "IBUTG",
    nome: "Sobrecarga Térmica",
    categoria: "instrumentacao",
    descricao: "Avaliação do índice de calor em ambientes de trabalho.",
    objetivo: "",
  },
  {
    id: "anemometria",
    sigla: "Anemometria",
    nome: "Velocidade do Ar",
    categoria: "instrumentacao",
    descricao: "Medição de correntes de ar e conforto térmico.",
    objetivo: "",
  },
];
