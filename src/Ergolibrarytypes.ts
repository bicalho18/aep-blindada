import type { MacroAreaId } from "./Macroareas";

// ==========================================================================
// BIBLIOTECA DE EXPOSIÇÕES ERGONÔMICAS — MODELO DE DADOS (v2)
// ==========================================================================
// Arquitetura de 5 níveis, organizada pela NATUREZA TÉCNICA da exposição
// (não pelos capítulos da NR-17):
//
//   Natureza  →  Classe  →  Subclasse  →  Perigo  →  Ficha Técnica
//
// A NR-17 deixou de ser o eixo estrutural. Ela agora aparece apenas como
// `mapeamentoNR17` dentro de cada Ficha Técnica — um mapeamento legal
// (multivalorado, pois um mesmo perigo pode se relacionar a mais de um
// item da norma), preservando rastreabilidade para auditoria sem forçar
// a lógica ergonômica a seguir a redação da norma.
//
// Terminologia alinhada à NR-01: Perigo, Fonte, Circunstância, Agravo.
// O termo "Fenômeno" NÃO existe como entidade neste sistema.
// ==========================================================================

export type NaturezaId = "organizacional" | "cognitivo" | "biomecanico" | "ambiental";

export interface Natureza {
  id: NaturezaId;
  nome: string;
  descricao: string;
}

// ---- Classe (nível 2) ----
export interface Classe {
  id: string;
  naturezaId: NaturezaId;
  nome: string;
  descricao: string;
}

// ---- Subclasse (nível 3) — agrupa perigos correlatos ----
export interface Subclasse {
  id: string;
  classeId: string;
  nome: string;
  descricao: string;
}

// ---- Fonte da exposição (o que gera o perigo) — catálogo próprio ----
export interface FonteExposicao {
  id: string;
  nome: string;
}

// ---- Circunstância da exposição (situação em que ela ocorre) — catálogo próprio ----
// Fonte e Circunstância são conceitos distintos na NR-01: a Fonte é o agente causador
// (ex.: "ferramenta vibratória"), a Circunstância é o contexto de ocorrência
// (ex.: "durante o acionamento contínuo por mais de 1h"). Modelar como catálogos
// separados evita duplicar texto e permite reaproveitamento entre perigos.
export interface CircunstanciaExposicao {
  id: string;
  nome: string;
}

// ---- Controle ergonômico reutilizável — prepara o "banco de controles" ----
// Segue a hierarquia de prevenção da NR-01 (17.5.5.1.1): eliminação > engenharia
// (proteção coletiva) > administrativo/organização > EPI, nessa ordem de prioridade.
export type TipoHierarquiaControle = "eliminacao" | "engenharia" | "administrativo" | "epi";

export interface ControleErgonomico {
  id: string;
  nome: string;
  tipoHierarquia: TipoHierarquiaControle;
}

// ---- Métodos ergonômicos (referência cruzada, sem acoplar aos engines de cálculo) ----
export type MetodoErgonomicoId =
  | "RULA"
  | "REBA"
  | "OCRA"
  | "NIOSH"
  | "COPSOQ"
  | "NASA_TLX"
  | "HSE"
  | "MOORE_GARG"
  | "RODGERS";

export const METODO_LABELS: Record<MetodoErgonomicoId, string> = {
  RULA: "RULA",
  REBA: "REBA",
  OCRA: "OCRA (Check-list OCRA)",
  NIOSH: "Equação NIOSH",
  COPSOQ: "COPSOQ",
  NASA_TLX: "NASA-TLX",
  HSE: "HSE Management Standards",
  MOORE_GARG: "Moore & Garg (Índice de Esforço)",
  RODGERS: "Suzanne Rodgers (Fadiga Muscular)",
};

// ---- Ficha Técnica do Perigo (nível 4/5) — objeto central, reutilizável ----
// Campos conforme especificação, com 3 adições justificadas (ver observações
// de cada campo) e SEM o campo "Fenômeno".
export interface FichaTecnicaPerigo {
  id: string;
  subclasseId: string;

  // "Perigo" — nome do fator de risco ocupacional em si (terminologia NR-01)
  perigo: string;
  descricaoTecnica: string;

  // Guardam apenas IDs; nomes resolvidos via getFonteNome()/getCircunstanciaNome()
  // nos catálogos próprios — evita duplicação de dado (mesma fonte/circunstância
  // é reaproveitada por dezenas de perigos diferentes).
  fontesFrequentes: string[];
  circunstanciasFrequentes: string[];

  agravosTeoricos: string[];
  metodosRecomendados: MetodoErgonomicoId[];

  // Texto livre por enquanto (fácil de editar sem UI própria); quando o banco
  // de controles reutilizáveis crescer, `controlesRecomendados` (ids) passa a
  // ser a fonte preferencial e este campo vira apenas complemento textual.
  medidasPreventivas: string[];
  controlesRecomendados?: string[]; // ids de ControleErgonomico — preparado, opcional

  referenciasTecnicas: string[];
  palavrasChave: string[];

  // Mapeamento legal — não estrutural. Um perigo pode mapear para mais de
  // uma macroárea da NR-17 simultaneamente.
  mapeamentoNR17: MacroAreaId[];

  // Dois campos adicionais mantidos da v1 por valor técnico comprovado para
  // auditoria e caracterização de exposição (não estavam na lista pedida,
  // mas "Caso identifique estrutura melhor, utilize" — critérios objetivos
  // de caracterização são o que um auditor do MTE de fato verifica em campo).
  criteriosCaracterizacao: string[];

  // Enriquecimento de busca — termos alternativos e marcadores livres,
  // além de palavrasChave. Usados por searchFichas() em Ergolibrarydata.ts.
  sinonimos?: string[];
  tags?: string[];
  exemplos: string[];

  observacoesTecnicas: string;

  // Granularidade futura sem reescrever o sistema (ex.: níveis de severidade
  // dentro do mesmo perigo).
  subniveis?: FichaTecnicaPerigo[];
}

// ---- Estrutura combinada usada pela busca (mantém o caminho completo) ----
export interface FichaComCaminho {
  ficha: FichaTecnicaPerigo;
  subclasse: Subclasse;
  classe: Classe;
  naturezaId: NaturezaId;
}

// ==========================================================================
// PREPARAÇÃO PARA SISTEMA ESPECIALISTA (arquitetura, sem IA implementada)
// ==========================================================================
// Estas interfaces não são usadas em runtime ainda — existem para que o
// pipeline Atividade → Fontes → Circunstâncias → Perigos → Métodos →
// Avaliação → Risco → Plano de Ação → Relatório possa ser implementado
// futuramente sem redesenhar o modelo de dados.

export interface SugestaoAutomatica {
  fichaId: string;
  origem: "fonte" | "circunstancia" | "palavra_chave" | "metodo_ja_usado";
  confianca: number; // 0-1, reservado para ranqueamento futuro por IA
}

export interface AtividadeObservada {
  id: string;
  descricao: string;
  fontesIdentificadas: string[]; // ids de FonteExposicao
  circunstanciasIdentificadas: string[]; // ids de CircunstanciaExposicao
  fichasSugeridas?: SugestaoAutomatica[]; // preenchido futuramente por motor de recomendação
}
