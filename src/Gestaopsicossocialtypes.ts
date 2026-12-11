// ============================================
// TIPOS DE DADOS - GESTÃO PSICOSSOCIAL CORPORATIVA
// ============================================

export const LIMITE_MINIMO_ANONIMIZACAO = 5;

// ---- Estrutura Organizacional ----
export interface UnidadeOrganizacional {
  id: string;
  nome: string;
  localizacao: string;
  responsavel: string;
  email: string;
  telefone: string;
  totalTrabalhadores: number;
  setoresFilhos?: string[]; // IDs dos setores subordinados
}

// Helper de criação — mesmo padrão usado em Empresa/Projeto/Cargo/Campanha
// no restante do sistema. Aceita valores iniciais opcionais para permitir
// pré-preencher com dados reais já cadastrados na Empresa (ver
// Gestaopsicossocial.tsx: botão "Usar dados da Empresa").
export const createEmptyUnidade = (
  valoresIniciais?: Partial<
    Pick<
      UnidadeOrganizacional,
      "nome" | "localizacao" | "responsavel" | "email" | "telefone"
    >
  >
): UnidadeOrganizacional => ({
  id: crypto.randomUUID(),
  nome: valoresIniciais?.nome || "",
  localizacao: valoresIniciais?.localizacao || "",
  responsavel: valoresIniciais?.responsavel || "",
  email: valoresIniciais?.email || "",
  telefone: valoresIniciais?.telefone || "",
  totalTrabalhadores: 0,
});

export interface Setor {
  id: string;
  nome: string;
  unidadeId: string;
  descricao: string;
  totalTrabalhadores: number;
  cargos?: string[]; // IDs dos cargos do setor
}

export interface Cargo {
  id: string;
  nome: string;
  setorId: string;
  descricao: string;
  quantidadePosicoes: number;
}

export interface Turno {
  id: string;
  nome: string;
  horarioInicio: string;
  horarioFim: string;
  descricao: string;
}

// ---- Participantes ----
export interface Participante {
  id: string;
  nome: string;
  email: string;
  cargoId: string;
  setorId: string;
  unidadeId: string;
  turnoId?: string;
  dataAdmissao: string; // ISO date
  ativo: boolean;
}

// ---- Campanhas COPSOQ II ----
export type StatusCampanha =
  | "planejamento"
  | "ativa"
  | "encerrada"
  | "analisada";

export interface Campanha {
  id: string;
  nome: string;
  descricao: string;
  unidadeId: string;
  dataInicio: string; // ISO date
  dataFim: string; // ISO date
  status: StatusCampanha;
  questionarioId: string;
  participantesConvidados: string[]; // IDs de Participantes
  participantesRespondentes: string[]; // IDs que responderam
  criadoEm: string; // ISO date
}

// Helper de criação — mesmo padrão usado em Empresa/Projeto/Cargo no restante
// do sistema (ver Empresatypes.ts, Projetotypes.ts, Cargotypes.ts).
export const createEmptyCampanha = (unidadeId: string): Campanha => ({
  id: crypto.randomUUID(),
  nome: "",
  descricao: "",
  unidadeId,
  dataInicio: new Date().toISOString().slice(0, 10),
  dataFim: "",
  status: "planejamento",
  questionarioId: "",
  participantesConvidados: [],
  participantesRespondentes: [],
  criadoEm: new Date().toISOString(),
});

export const STATUS_CAMPANHA_OPTIONS: StatusCampanha[] = [
  "planejamento",
  "ativa",
  "encerrada",
  "analisada",
];

// ---- Questionário COPSOQ II ----
export interface Dominio {
  id: string;
  nome: string;
  descricao: string;
  cor?: string; // ex: #3b82f6 para visual
}

export interface Pergunta {
  id: string;
  dominioId: string;
  numero: number;
  texto: string;
  tipo: "likert5" | "likert4" | "sim_nao";
  pontuacaoAzul?: number; // Fator de risco (maior = pior)
  // ========== ETAPA 11 — EXPANSÃO DE VERSÕES COPSOQ ==========
  // Campos opcionais (retrocompatíveis) para suportar questionários com
  // dimensões nomeadas e escalas de resposta próprias por bloco de pergunta.
  dimensaoNome?: string;
  escalaResposta?: string[]; // rótulos das 5 (ou 4) opções de resposta
  invertida?: boolean; // pontuação invertida (quanto maior a resposta, melhor)
}

export type RespostaPergunta = 1 | 2 | 3 | 4 | 5 | "sim" | "nao" | null;

export interface Questionario {
  id: string;
  nome: string;
  versao: string;
  descricao: string;
  dominios: Dominio[];
  perguntas: Pergunta[];
  criadoEm: string;
  // ========== ETAPA 11 ==========
  fonte?: string; // referência científica/autoria, exibida na plataforma
}

// ---- Respostas Individuais ----
export interface RespostaIndividual {
  id: string;
  campanhaId: string;
  participanteId: string;
  questionarioId: string;
  respostas: Map<string, RespostaPergunta>; // perguntaId -> resposta
  dataResposta: string; // ISO date
  tempoRespostaMinutos: number;
}

// ---- Classificação de Risco (Psicossocial) ----
export type NivelRiscoPsicossocial =
  | "verde"
  | "amarela"
  | "laranja"
  | "vermelho";

export interface ClassificacaoRisco {
  dominioId: string;
  dominioNome: string;
  escore: number; // 0-100
  nivelRisco: NivelRiscoPsicossocial;
  descricao: string;
}

// ---- Plano de Ação Psicossocial ----
export type StatusAcaoPsicossocial =
  | "pendente"
  | "em_andamento"
  | "concluido"
  | "atrasado";

export interface EventoHistoricoPsicossocial {
  id: string;
  data: string; // ISO date
  tipo: "criacao" | "status_mudanca" | "comentario" | "evidencia";
  usuario: string;
  descricao: string;
}

export interface AcaoPsicossocial {
  id: string;
  planejamentoId: string; // Referência ao Planejamento de Ações
  dominioId: string;
  dominioNome: string;
  titulo: string;
  descricao: string;
  responsavel: string; // nome ou ID do usuário
  prazo: string; // ISO date
  status: StatusAcaoPsicossocial;
  prioridade: "baixa" | "media" | "alta" | "critica";
  dataUltimaAtualizacao: string; // ISO date
  historico: EventoHistoricoPsicossocial[];
}

// ---- Biblioteca de Ações Recomendadas ----
export interface AcaoBiblioteca {
  id: string;
  titulo: string;
  descricao: string;
  dominiosAplicaveis: string[]; // IDs de domínios
  tipoIntervencao: "individual" | "coletiva" | "organizacional";
  esforcoImplementacao: "baixo" | "medio" | "alto";
  recursosNecessarios: string;
  efetividadeEstimada: "baixa" | "media" | "alta";
}

// ---- Plano de Ação Psicossocial (agregado) ----
export interface PlanoAcaoPsicossocial {
  id: string;
  campanhaId: string;
  unidadeId: string;
  dataGeracao: string; // ISO date
  nomeResponsavel: string;
  acoes: AcaoPsicossocial[];
  statusGeral:
    | "planejamento"
    | "em_andamento"
    | "parcialmente_concluido"
    | "concluido";
  dataVencimentoFinal?: string; // ISO date
}

// ---- Indicadores do Módulo Psicossocial ----
export interface IndicadoresModulo {
  totalEmpresas: number;
  totalSetores: number;
  totalParticipantes: number;
  totalCampanhas: number;
  campanhasAtivas: number;
  totalRespostas: number;
  taxaParticipacao: number; // 0-100
  dominiosComCriticidade: ClassificacaoRisco[];
  acaosPendentes: number;
  acõesAtrasadas: number;
  acoesConcluidas: number;
}

// ---- Helper: podeExibirAgregado ----
export function podeExibirAgregado(contagem: number): boolean {
  return contagem >= LIMITE_MINIMO_ANONIMIZACAO;
}

// ---- Tipos para Dashboard Executivo ----
export interface IndicadorAEP {
  nome: string;
  total: number;
  concluidas: number;
  emAndamento: number;
  pendentes: number;
  vencidas: number;
  ultimaAtualizacao: string; // ISO date
}

export type NivelMaturidade =
  | "incompleto"
  | "basico"
  | "defensavel"
  | "robusto";

export interface MaturidadeGestaoErgonomica {
  escore: number; // 0-100
  nivel: NivelMaturidade;
  diagnosticoInicial: { concluido: boolean; data?: string };
  inventarioErgonomico: { concluido: boolean; data?: string };
  aepsConcluidas: { concluido: boolean; percentual: number };
  planoDeAcao: { concluido: boolean; data?: string };
  reavaliacoes: { concluido: boolean; proxima?: string };
  monitoramento: { concluido: boolean; frequencia?: string };
  indicadores: { concluido: boolean; data?: string };
}

export interface AlertaInteligente {
  id: string;
  tipo: "info" | "warning" | "error";
  titulo: string;
  descricao: string;
  acao?: {
    texto: string;
    callback: () => void;
  };
  dataGerada: string; // ISO date
}

// ---- Inventário Ergonômico Agregado ----
export interface RiscosPorNatureza {
  biomecanicoQuantidade: number;
  organizacionalQuantidade: number;
  ambientalQuantidade: number;
  cognitivoQuantidade: number;
  psicossocialQuantidade: number;
}
