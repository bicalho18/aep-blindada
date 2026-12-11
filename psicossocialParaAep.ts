import {
  QUESTIONARIO_COPSOQ_MEDIA_PT,
  SEVERIDADE_PADRAO_SUBESCALAS_MEDIA_PT,
  AGRAVOS_PADRAO_SUBESCALAS_MEDIA_PT,
} from "./Gestaopsicossocialdata";
import { calcularEscoresPorSubescalaMediaPT } from "./copsoqCalculo";
import { buscarPerigoPorCodigo } from "./TaxonomiaPerigosAEP";
import { Nota1a5, calcularProbabilidade } from "./matrizRiscoAEP";

// ==========================================================================
// INTEGRAÇÃO: ACHADOS PSICOSSOCIAIS → PERIGOS DA AEP
//
// Pega o resultado de uma campanha COPSOQ II — Versão Média e devolve
// sugestões de Perigo, uma por subescala em faixa intermediária ou de risco.
// O ergonomista escolhe quais importar e ajusta Exigência, Eficácia e
// Severidade antes de confirmar. Nada é gravado sozinho.
//
// Retorna um tipo próprio (não o AEPEntry do App.tsx) para não gerar import
// circular: App.tsx monta o AEPEntry final a partir desta sugestão.
//
// REGRAS APLICADAS (modelo PCRE)
//
// 1. O instrumento é TRIAGEM, não avaliação. Ele orienta onde olhar; a
//    caracterização do risco é feita pela AEP. Por isso tudo aqui é sugestão.
//
// 2. Subescala de instrumento NUNCA é perigo. Cada subescala organizacional é
//    convertida no perigo nominado da Taxonomia (ex.: "Influência no
//    trabalho" → OT-06). A subescala de origem fica registrada na fonte
//    geradora e no indicador de percepção, para rastreabilidade.
//
// 3. Das 29 subescalas, 22 são fatores organizacionais e podem originar
//    perigo. 7 NÃO geram perigo: 6 são efeito ou desfecho de saúde (Saúde
//    geral, Stress, Burnout, Problemas em dormir, Sintomas depressivos,
//    Satisfação laboral) e 1 é moderador individual (Auto-eficácia). Efeito
//    não é causa, e característica individual não é condição de trabalho.
//    Elas continuam sendo calculadas e saem por `gerarSinaisDeEfeito...`,
//    para repasse agregado e anonimizado ao serviço médico ocupacional.
//
// 4. Limiar de amostra: resultado com menos de 15 respondentes é INDÍCIO,
//    nunca caracterização. A sugestão sai marcada e o texto registra isso.
//
// 5. Nível de agregação declarado: toda sugestão registra a campanha, o
//    número de respondentes e a data de corte do dado, para que a avaliação
//    seja reproduzível depois que a base for atualizada.
//
// ⚠️ SOBRE O MAPEAMENTO SUBESCALA → CÓDIGO
// O documento de referência (PCRE) fixa explicitamente parte das conversões
// (Influência no trabalho → OT-06; Insegurança laboral e Conflito
// trabalho/família → OT-10; Comportamentos ofensivos → OT-13; Exigências
// cognitivas → OT-05). As demais foram atribuídas pelo perigo da Taxonomia de
// conteúdo mais próximo. É um ponto de partida revisável: o ergonomista pode
// trocar o perigo depois de importado, editando o lançamento.
// ==========================================================================

/** Limiar mínimo de respondentes para tratar o resultado como caracterização. */
export const LIMIAR_AMOSTRA_PSICOSSOCIAL = 15;

/**
 * Normaliza o nome da subescala para comparação: minúsculas, sem acento, sem
 * pontuação. Protege o mapeamento contra pequenas variações de redação
 * ("Conflito trabalho/família" × "Conflito trabalho-família").
 */
const normalizarNome = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// ==========================================================================
// SUBESCALAS QUE NÃO GERAM PERIGO (7)
// Reconhecidas por palavra-chave, no nome normalizado.
// ==========================================================================

interface SubescalaNaoPerigo {
  chave: string;
  natureza: "efeito" | "moderador_individual";
}

const SUBESCALAS_NAO_PERIGO: SubescalaNaoPerigo[] = [
  { chave: "saude geral", natureza: "efeito" },
  { chave: "stress", natureza: "efeito" },
  { chave: "estresse", natureza: "efeito" },
  { chave: "burnout", natureza: "efeito" },
  { chave: "dormir", natureza: "efeito" },
  { chave: "sono", natureza: "efeito" },
  { chave: "depressiv", natureza: "efeito" },
  { chave: "satisfacao", natureza: "efeito" },
  { chave: "auto eficacia", natureza: "moderador_individual" },
  { chave: "autoeficacia", natureza: "moderador_individual" },
];

const naturezaNaoPerigo = (
  nomeSubescala: string
): SubescalaNaoPerigo["natureza"] | null => {
  const n = normalizarNome(nomeSubescala);
  const achado = SUBESCALAS_NAO_PERIGO.find((x) => n.includes(x.chave));
  return achado ? achado.natureza : null;
};

// ==========================================================================
// MAPEAMENTO DAS 22 SUBESCALAS ORGANIZACIONAIS → CÓDIGO DA TAXONOMIA
// Ordem importa: a primeira palavra-chave encontrada vence. As mais
// específicas vêm antes (ex.: "conflito trabalho familia" antes de
// "conflito").
// ==========================================================================

interface RegraMapeamento {
  chave: string;
  codigo: string;
  /** true quando a conversão está explícita no documento de referência. */
  fixadaNoPCRE: boolean;
  /**
   * Exigência inerente à atividade (camada C1 do modelo interpretativo):
   * exigência elevada não é, por si, fator de risco confirmado. O que se
   * avalia é se a organização oferece condições para sustentá-la.
   */
  exigenciaInerente?: boolean;
}

const MAPEAMENTO_SUBESCALA_TAXONOMIA: RegraMapeamento[] = [
  // Exigências laborais
  { chave: "exigencias quantitativas", codigo: "OT-01", fixadaNoPCRE: false },
  { chave: "ritmo", codigo: "OT-01", fixadaNoPCRE: false },
  {
    chave: "exigencias cognitivas",
    codigo: "OT-05",
    fixadaNoPCRE: true,
    exigenciaInerente: true,
  },
  {
    chave: "exigencias emocionais",
    codigo: "OT-09",
    fixadaNoPCRE: false,
    exigenciaInerente: true,
  },

  // Organização do trabalho e conteúdo
  { chave: "influencia", codigo: "OT-06", fixadaNoPCRE: true },
  { chave: "desenvolvimento", codigo: "OT-04", fixadaNoPCRE: false },
  { chave: "significado", codigo: "OT-04", fixadaNoPCRE: false },
  { chave: "compromisso", codigo: "OT-12", fixadaNoPCRE: false },

  // Interface trabalho-indivíduo (antes de "conflito" genérico)
  { chave: "trabalho familia", codigo: "OT-10", fixadaNoPCRE: true },
  { chave: "inseguranca", codigo: "OT-10", fixadaNoPCRE: true },

  // Relações sociais e liderança
  { chave: "previsibilidade", codigo: "OT-14", fixadaNoPCRE: false },
  { chave: "transparencia", codigo: "OT-07", fixadaNoPCRE: false },
  { chave: "conflito", codigo: "OT-07", fixadaNoPCRE: false },
  { chave: "recompensa", codigo: "OT-12", fixadaNoPCRE: false },
  { chave: "apoio social", codigo: "OT-11", fixadaNoPCRE: false },
  { chave: "comunidade social", codigo: "OT-11", fixadaNoPCRE: false },
  { chave: "lideranca", codigo: "OT-11", fixadaNoPCRE: false },

  // Valores no local de trabalho
  { chave: "confianca horizontal", codigo: "OT-11", fixadaNoPCRE: false },
  { chave: "confianca vertical", codigo: "OT-12", fixadaNoPCRE: false },
  { chave: "justica", codigo: "OT-12", fixadaNoPCRE: false },

  // Comportamentos ofensivos
  { chave: "ofensiv", codigo: "OT-13", fixadaNoPCRE: true },
  { chave: "assedio", codigo: "OT-13", fixadaNoPCRE: true },
  { chave: "bullying", codigo: "OT-13", fixadaNoPCRE: true },
  { chave: "violencia", codigo: "OT-13", fixadaNoPCRE: true },
];

const mapearSubescala = (nomeSubescala: string): RegraMapeamento | null => {
  const n = normalizarNome(nomeSubescala);
  return MAPEAMENTO_SUBESCALA_TAXONOMIA.find((r) => n.includes(r.chave)) || null;
};

// ==========================================================================
// TIPOS DE SAÍDA
// ==========================================================================

export interface SugestaoPerigoPsicossocial {
  subescala: string;
  dominioNome: string;
  nivelRisco: "amarela" | "vermelho";
  mediaBruta: number; // 1-5, pra transparência com o ergonomista
  totalRespostas: number;

  /**
   * Código da Taxonomia correspondente. Vazio quando a subescala não tem
   * correspondência — nesse caso a sugestão NÃO deve ser importada; o
   * ergonomista cadastra manualmente escolhendo o perigo.
   */
  perigoCodigo: string;
  /** true quando a conversão subescala → código está explícita no PCRE. */
  mapeamentoFixadoNoPCRE: boolean;
  /** Exigência inerente à atividade (C1) — ver regra no mapeamento. */
  exigenciaInerente: boolean;
  /** Menos de 15 respondentes: indício, não caracterização. */
  abaixoLimiarAmostra: boolean;

  hazard: string;
  possibleInjuries: string;
  sourceCircumstance: string;
  exposedGroup: string;
  exposedCount: number;
  activityRequirements: string;
  currentControlsEfficacy: string;
  perceptionIndicators: string;

  /** Ponto de partida da régua — o ergonomista revisa antes de importar. */
  exigenciaSugerida: Nota1a5;
  eficaciaSugerida: Nota1a5;
  /** Derivada de exigência × eficácia. Mantida por compatibilidade. */
  probabilidadeSugerida: number;
  /** Nunca abaixo da severidade-âncora do perigo da Taxonomia. */
  severidadeSugerida: number;
}

export interface SinalDeEfeitoPsicossocial {
  subescala: string;
  dominioNome: string;
  natureza: "efeito" | "moderador_individual";
  nivelRisco: string;
  mediaBruta: number;
  totalRespostas: number;
  abaixoLimiarAmostra: boolean;
  destinacao: string;
}

// ==========================================================================
// PONTO DE PARTIDA DA RÉGUA EXIGÊNCIA × EFICÁCIA
//
// O COPSOQ mede PERCEPÇÃO, não percentual de jornada exposta — que é o
// critério da escala de Exigência. Então a nota sugerida é apenas uma
// tradução inicial da intensidade do sinal, a ser confirmada em campo:
//   faixa intermediária (amarela)        → Exigência 2 (Leve)
//   faixa de risco (vermelha)            → Exigência 4 (Alta)
//   faixa de risco com sinal muito forte → Exigência 5 (Extrema)
//
// Eficácia sugerida = 1 (Inexistente). Não é afirmação de que não há medida:
// é que nenhuma medida foi VERIFICADA ainda, e medida não verificada não
// reduz a probabilidade ("existência de medida não é eficácia de medida").
// O ergonomista eleva a nota quando confirmar o controle em campo.
// ==========================================================================

const exigenciaSugeridaPorSinal = (
  escore0a100: number,
  sentido: "positivo" | "negativo"
): Nota1a5 => {
  // Normaliza pra "quanto maior, mais risco" (mesmo truque do rollup por
  // domínio em copsoqCalculo.ts).
  const riscoNormalizado =
    sentido === "negativo" ? escore0a100 : 100 - escore0a100;
  if (riscoNormalizado > 85) return 5;
  if (riscoNormalizado > 66.5) return 4;
  return 2;
};

const EFICACIA_SUGERIDA_SEM_VERIFICACAO: Nota1a5 = 1;

// ==========================================================================
// SUGESTÕES DE PERIGO (22 subescalas organizacionais)
// ==========================================================================

export function gerarSugestoesPsicossociaisParaAEP(
  respostasBrutas: Record<string, number>[],
  nomeCampanha: string
): SugestaoPerigoPsicossocial[] {
  const escoresPorSubescala = calcularEscoresPorSubescalaMediaPT(
    respostasBrutas,
    QUESTIONARIO_COPSOQ_MEDIA_PT
  );
  const dataCorte = new Date().toLocaleDateString("pt-BR");

  return escoresPorSubescala
    .filter(
      (e) =>
        (e.nivelRisco === "amarela" || e.nivelRisco === "vermelho") &&
        e.totalRespostas > 0 &&
        // Efeito/desfecho e moderador individual nunca viram perigo.
        naturezaNaoPerigo(e.nomeSubescala) === null
    )
    .map((e) => {
      const regra = mapearSubescala(e.nomeSubescala);
      const perigo = regra ? buscarPerigoPorCodigo(regra.codigo) : undefined;
      const abaixoLimiar = e.totalRespostas < LIMIAR_AMOSTRA_PSICOSSOCIAL;

      // Severidade: parte da âncora do perigo e só pode subir. Se a tabela
      // padrão da subescala sugerir valor maior, prevalece o maior.
      const severidadePadraoSubescala =
        SEVERIDADE_PADRAO_SUBESCALAS_MEDIA_PT[e.nomeSubescala] ?? 3;
      const severidade = Math.max(
        perigo?.severidadeAncora ?? 1,
        severidadePadraoSubescala
      );

      const exigencia = exigenciaSugeridaPorSinal(e.escore0a100, e.sentido);
      const eficacia = EFICACIA_SUGERIDA_SEM_VERIFICACAO;

      const faixa =
        e.nivelRisco === "vermelho" ? "risco para a saúde" : "intermediária";
      const avisoAmostra = abaixoLimiar
        ? ` ATENÇÃO: ${e.totalRespostas} respondente(s), abaixo do limiar de ${LIMIAR_AMOSTRA_PSICOSSOCIAL} — resultado tratado como indício, não como caracterização; a identificação deve ser conduzida prioritariamente por observação, análise da atividade e diálogo.`
        : "";
      const avisoInerente = regra?.exigenciaInerente
        ? " Exigência potencialmente inerente à atividade: exigência elevada não é, por si, fator de risco confirmado — avaliar em campo se a organização oferece condições para sustentá-la, regulá-la e recuperá-la (informação, autonomia, suporte, pausas, dimensionamento)."
        : "";

      return {
        subescala: e.nomeSubescala,
        dominioNome: e.dominioNome,
        nivelRisco: e.nivelRisco as "amarela" | "vermelho",
        mediaBruta: Math.round(e.mediaBruta * 100) / 100,
        totalRespostas: e.totalRespostas,

        perigoCodigo: perigo?.codigo || "",
        mapeamentoFixadoNoPCRE: !!regra?.fixadaNoPCRE,
        exigenciaInerente: !!regra?.exigenciaInerente,
        abaixoLimiarAmostra: abaixoLimiar,

        // O nome do perigo é o da Taxonomia — nunca o nome da subescala.
        hazard:
          perigo?.nome ||
          `Sem correspondência na Taxonomia (subescala ${e.nomeSubescala}) — cadastrar manualmente.`,
        possibleInjuries:
          perigo?.danosPossiveis ||
          AGRAVOS_PADRAO_SUBESCALAS_MEDIA_PT[e.nomeSubescala] ||
          "Agravos psicossociais a serem avaliados pelo profissional responsável.",
        sourceCircumstance: `Sinal de triagem psicossocial na subescala "${e.nomeSubescala}" (domínio ${e.dominioNome}), campanha "${nomeCampanha}". Fonte geradora específica a ser confirmada e redigida em campo: o resultado indica onde olhar, não caracteriza o posto.`,
        exposedGroup: "Participantes da campanha psicossocial",
        exposedCount: e.totalRespostas,
        activityRequirements:
          "Caracterização da exposição (tempo, frequência, intensidade) a confirmar em campo. Detalhamento da campanha na aba Gestão Psicossocial.",
        currentControlsEfficacy:
          "Nenhuma medida verificada ainda — eficácia a confirmar pelo ergonomista em campo.",
        perceptionIndicators:
          `COPSOQ II — Versão Média. Subescala "${e.nomeSubescala}" (domínio ${e.dominioNome}): média ${e.mediaBruta.toFixed(2)}/5, faixa ${faixa} (tercis 2,33/3,66). ` +
          `Nível de agregação: campanha "${nomeCampanha}", ${e.totalRespostas} respondente(s), data de corte ${dataCorte}. ` +
          `Indicador de contexto coletivo — não caracteriza o cargo isoladamente.` +
          avisoAmostra +
          avisoInerente,

        exigenciaSugerida: exigencia,
        eficaciaSugerida: eficacia,
        probabilidadeSugerida: calcularProbabilidade(exigencia, eficacia),
        severidadeSugerida: severidade,
      };
    });
}

// ==========================================================================
// SINAIS DE EFEITO (7 subescalas que NÃO geram perigo)
//
// Continuam sendo coletadas por integridade do instrumento e por seu valor
// como sinal de alerta agregado. Um resultado desfavorável aqui PRIORIZA a
// leitura das subescalas organizacionais do mesmo grupo — não sustenta,
// sozinho, lançamento de perigo.
// ==========================================================================

export function gerarSinaisDeEfeitoPsicossociais(
  respostasBrutas: Record<string, number>[]
): SinalDeEfeitoPsicossocial[] {
  const escoresPorSubescala = calcularEscoresPorSubescalaMediaPT(
    respostasBrutas,
    QUESTIONARIO_COPSOQ_MEDIA_PT
  );

  return escoresPorSubescala
    .filter(
      (e) => e.totalRespostas > 0 && naturezaNaoPerigo(e.nomeSubescala) !== null
    )
    .map((e) => {
      const natureza = naturezaNaoPerigo(e.nomeSubescala)!;
      return {
        subescala: e.nomeSubescala,
        dominioNome: e.dominioNome,
        natureza,
        nivelRisco: e.nivelRisco,
        mediaBruta: Math.round(e.mediaBruta * 100) / 100,
        totalRespostas: e.totalRespostas,
        abaixoLimiarAmostra: e.totalRespostas < LIMIAR_AMOSTRA_PSICOSSOCIAL,
        destinacao:
          natureza === "efeito"
            ? "Efeito/desfecho de saúde: repasse agregado e anonimizado ao serviço médico ocupacional. Não é lançado como perigo."
            : "Moderador individual: contexto analítico. Não integra o inventário, que trata de condições objetivas de trabalho.",
      };
    });
}