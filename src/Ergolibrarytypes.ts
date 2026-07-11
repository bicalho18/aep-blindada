import type { MacroAreaId } from "./Macroareas";

// ==========================================================================
// BIBLIOTECA DE EXPOSIÇÕES ERGONÔMICAS — MODELO DE DADOS
// ==========================================================================
// Arquitetura de 5 níveis, preparada para décadas de expansão:
//
//   Macroárea NR-17  →  Subcategoria  →  Tipo de Exposição  →  Perigo  →  Ficha Técnica
//
// A NR-17 é usada apenas como macroestrutura (nível 1). Toda a organização
// interna a partir do nível 2 segue lógica ergonômica, não a redação literal
// da norma (ex.: "Demandas Cognitivas" e "Demandas Psicossociais" são
// categorias independentes, mesmo não existindo essa distinção na NR-17).
//
// Cada Perigo é um OBJETO reutilizável (não texto solto), pensado para
// alimentar futuramente: AEP, AET, Inventário de Riscos, PGR, dashboards,
// motor de recomendação por IA, relatórios e indicadores estatísticos.
// ==========================================================================

// ---- Subcategoria (nível 2) ----
export interface Subcategoria {
  id: string;
  macroAreaId: MacroAreaId;
  nome: string;
  descricao: string;
}

// ---- Tipo de Exposição (nível 3) — agrupa perigos correlatos ----
export interface TipoExposicao {
  id: string;
  subcategoriaId: string;
  nome: string;
  descricao: string;
}

// ---- Origem da Exposição (causa) ----
// Separada da NATUREZA do perigo por design: a origem explica o "porquê",
// nunca substitui o perigo em si. Uma mesma origem (ex.: "Layout inadequado")
// pode ser reaproveitada por dezenas de perigos diferentes — por isso é
// modelada como catálogo próprio (evita duplicação de dados, objetivo 9).
export interface OrigemExposicao {
  id: string;
  nome: string;
}

// ---- Métodos ergonômicos que podem avaliar o perigo (referência cruzada) ----
// Somente a referência é armazenada aqui; a lógica de cálculo de cada método
// já existe nos engines próprios (rulaEngine.ts, nioshEngine.ts, etc.).
// Isso prepara o terreno para o motor de recomendação futuro sem acoplar
// a biblioteca aos módulos de cálculo.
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

// ---- Ficha Técnica do Perigo (nível 4/5) — objeto central da biblioteca ----
// Todos os campos pedidos existem desde já na arquitetura, mesmo que hoje
// alguns fiquem vazios (string vazia / array vazio) para itens ainda não
// detalhados. Isso evita reescrever o modelo de dados no futuro.
export interface FichaTecnicaPerigo {
  id: string;
  tipoExposicaoId: string;

  nome: string;
  descricaoTecnica: string;

  criteriosCaracterizacao: string[];
  exemplos: string[];
  agravosTeoricos: string[];

  metodosRecomendados: MetodoErgonomicoId[];
  normasRelacionadas: string[];
  palavrasChave: string[];

  // Guarda apenas os IDs; o nome é resolvido via getOrigemNome() no
  // catálogo de OrigemExposicao — evita duplicar texto (objetivo 9).
  origensFrequentes: string[];

  medidasPreventivas: string[];
  observacoesTecnicas: string;
  bibliografia: string[];

  // Preparado para granularidade futura (objetivo 7) sem precisar
  // reestruturar o sistema — ex.: níveis "Leve / Moderada / Severa"
  // dentro do mesmo perigo. Opcional: a maioria das fichas não usa ainda.
  subniveis?: FichaTecnicaPerigo[];
}

// ---- Estrutura combinada usada pela busca (mantém o caminho completo) ----
export interface FichaComCaminho {
  ficha: FichaTecnicaPerigo;
  tipoExposicao: TipoExposicao;
  subcategoria: Subcategoria;
  macroAreaId: MacroAreaId;
}
