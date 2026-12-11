// ==========================================================================
// TIPOS — AET (Análise Ergonômica do Trabalho)
// Etapa 9: estrutura própria (não é cópia da AEP), baseada em modelo real de
// laudo pericial NR-17, com múltiplas "Atividades Avaliadas" repetíveis
// dentro de uma mesma AET.
// ==========================================================================

export interface AETEquipamento {
  id: string;
  nome: string;
  finalidade: string;
}

export const createEmptyAETEquipamento = (): AETEquipamento => ({
  id: "aeteq_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  nome: "",
  finalidade: "",
});

// 4.2 Organização do Trabalho — os 12 subtemas fixos do modelo.
export interface AETOrganizacaoTrabalho {
  horarioJornada: string;
  conteudoTarefa: string;
  controleAutonomia: string;
  cargaRitmoTrabalho: string;
  ambienteEquipamentos: string;
  relacoesInterpessoais: string;
  treinamentoQualificacao: string;
  equilibrioTrabalhoVidaPessoal: string;
  previsibilidadeSeguranca: string;
  cargaEmocional: string;
  trabalhoRemotoIsolamento: string;
  comunicacaoOrganizacional: string;
}

export const createEmptyOrganizacaoTrabalho = (): AETOrganizacaoTrabalho => ({
  horarioJornada: "",
  conteudoTarefa: "",
  controleAutonomia: "",
  cargaRitmoTrabalho: "",
  ambienteEquipamentos: "",
  relacoesInterpessoais: "",
  treinamentoQualificacao: "",
  equilibrioTrabalhoVidaPessoal: "",
  previsibilidadeSeguranca: "",
  cargaEmocional: "",
  trabalhoRemotoIsolamento: "",
  comunicacaoOrganizacional: "",
});

export const ORGANIZACAO_TRABALHO_LABELS: Record<
  keyof AETOrganizacaoTrabalho,
  { titulo: string; ajuda: string }
> = {
  horarioJornada: {
    titulo: "Horário e Jornada de Trabalho",
    ajuda:
      "Estrutura da jornada, duração, rigidez dos horários, turnos, horas extras, pausas e descansos.",
  },
  conteudoTarefa: {
    titulo: "Conteúdo da Tarefa",
    ajuda:
      "Tipo de atividade, complexidade, variedade, repetitividade e competências exigidas.",
  },
  controleAutonomia: {
    titulo: "Controle e Autonomia",
    ajuda:
      "Grau de liberdade e participação do trabalhador nas decisões sobre método e ritmo.",
  },
  cargaRitmoTrabalho: {
    titulo: "Carga de Trabalho e Ritmo de Trabalho",
    ajuda: "Volume de trabalho, complexidade das demandas, velocidade exigida.",
  },
  ambienteEquipamentos: {
    titulo: "Ambiente e Equipamentos",
    ajuda:
      "Condições físicas/ambientais e adequação ergonômica de mobiliário/layout.",
  },
  relacoesInterpessoais: {
    titulo: "Relações Interpessoais e Assédio",
    ajuda:
      "Suporte social, relacionamento entre colegas/lideranças, conflitos/assédio.",
  },
  treinamentoQualificacao: {
    titulo: "Treinamento e Qualificação",
    ajuda:
      "Adequação das competências às exigências e oportunidades de desenvolvimento.",
  },
  equilibrioTrabalhoVidaPessoal: {
    titulo: "Equilíbrio Trabalho-Vida Pessoal",
    ajuda:
      "Capacidade de harmonizar demandas profissionais e vida pessoal/familiar.",
  },
  previsibilidadeSeguranca: {
    titulo: "Previsibilidade e Segurança no Emprego",
    ajuda:
      "Clareza das mudanças organizacionais e percepção de estabilidade no cargo.",
  },
  cargaEmocional: {
    titulo: "Carga Emocional",
    ajuda:
      "Esforço psicológico para lidar com público, responsabilidades ou situações de sofrimento/violência.",
  },
  trabalhoRemotoIsolamento: {
    titulo: "Trabalho Remoto e Isolamento",
    ajuda:
      "Aplicável a funções não presenciais — risco de isolamento e condições fora da sede.",
  },
  comunicacaoOrganizacional: {
    titulo: "Comunicação Organizacional",
    ajuda:
      "Fluxos de informação formais/informais, clareza e qualidade do diálogo entre níveis.",
  },
};

// ---- Evidência fotográfica + análise biomecânica (repetível, por atividade) ----
export interface AETEvidenciaFotografica {
  id: string;
  foto?: string;
  descricao: string;
  analiseBiomecanica: string;
}

export const createEmptyEvidencia = (): AETEvidenciaFotografica => ({
  id: "aetev_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  descricao: "",
  analiseBiomecanica: "",
});

// ---- Pré-diagnóstico (4 blocos fixos, por atividade) ----
export interface AETPreDiagnostico {
  exigenciaBiomecanica: string;
  exigenciaOrganizacional: string;
  exigenciaAmbiental: string;
  exigenciaPsicossocialCognitiva: string;
}

export const createEmptyPreDiagnostico = (): AETPreDiagnostico => ({
  exigenciaBiomecanica: "",
  exigenciaOrganizacional: "",
  exigenciaAmbiental: "",
  exigenciaPsicossocialCognitiva: "",
});

// ---- Ferramenta/Metodologia complementar aplicada dentro de uma atividade ----
// Pode referenciar uma avaliação já existente na plataforma (RULA/NIOSH/...)
// ou ser um método totalmente personalizado (PREMAPA, ERGOTACOS, ou qualquer
// outro que o ergonomista queira registrar livremente).
export type FerramentaPlataformaId =
  | "RULA"
  | "NIOSH"
  | "NASA_TLX"
  | "MOORE_GARG"
  | "RODGERS"
  | "NHO11";

export const FERRAMENTAS_PLATAFORMA_LABELS: Record<
  FerramentaPlataformaId,
  string
> = {
  RULA: "RULA",
  NIOSH: "NIOSH (Levantamento de Cargas)",
  NASA_TLX: "NASA-TLX (Carga Mental)",
  MOORE_GARG: "Moore & Garg (Índice de Esforço)",
  RODGERS: "Suzanne Rodgers (Fadiga Muscular)",
  NHO11: "NHO 11 (Iluminamento)",
};

export interface AETMetodologiaAplicada {
  id: string;
  origem: "plataforma" | "personalizado";
  ferramentaPlataforma?: FerramentaPlataformaId;
  entryIdReferenciado?: string; // id da avaliação já cadastrada na aba Ferramentas
  metodologia: string; // nome exibido no laudo
  condicaoAvaliada: string;
  resultado: string;
}

export const createEmptyMetodologiaAplicada = (): AETMetodologiaAplicada => ({
  id: "aetmet_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  origem: "personalizado",
  metodologia: "",
  condicaoAvaliada: "",
  resultado: "",
});

// ---- Atividade Avaliada (repetível dentro da AET) ----
export interface AETAtividade {
  id: string;
  nome: string; // ex: "Manutenção Corretiva/Preventiva"
  analiseTarefaPrescrito: string;
  analiseAtividadeReal: string;
  evidencias: AETEvidenciaFotografica[];
  preDiagnostico: AETPreDiagnostico;
  metodologiasAplicadas: AETMetodologiaAplicada[];
}

export const createEmptyAtividade = (): AETAtividade => ({
  id: "aetativ_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  nome: "",
  analiseTarefaPrescrito: "",
  analiseAtividadeReal: "",
  evidencias: [],
  preDiagnostico: createEmptyPreDiagnostico(),
  metodologiasAplicadas: [],
});

// ---- Recomendação de melhoria (tabela final) ----
export interface AETRecomendacao {
  id: string;
  atividade: string;
  riscoErgonomico: string;
  recomendacoes: string;
}

export const createEmptyRecomendacao = (): AETRecomendacao => ({
  id: "aetrec_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  atividade: "",
  riscoErgonomico: "",
  recomendacoes: "",
});

// ==========================================================================
// AET COMPLETA (documento em elaboração, um por vez, isolado por projeto)
// ==========================================================================
export interface AETEntry {
  id: string;
  projetoId: string;

  // Cabeçalho
  unidadeOperacional: string;
  emissao: string;

  // Identificação do documento e da equipe técnica
  empresa: string;
  cnpj: string;
  unidade: string;
  endereco: string;
  funcaoAvaliada: string;
  areaLinha: string;
  numeroEmpregadosFuncao: number;
  periodoColetaInicio: string;
  periodoColetaFim: string;
  dataEmissao: string;
  responsavelTecnica: string;
  validacaoTecnica: string;

  // 1. Introdução / Análise da Demanda
  analiseDemanda: string;

  // 2. Análise Global da Empresa / 2.1 Dados Gerais da Unidade
  analiseGlobalEmpresa: string;
  cnae: string;
  posicionamentoMercado: string;
  sobreUnidade: string;
  turnos: string;

  // 3. População Geral da Planta
  analisePopulacaoGeral: string;

  // 4. Dados Gerais da Condição de Trabalho
  operacao: string;
  mixPecasProdutos: string;
  avaliador: string;
  formacaoAvaliador: string;
  equipamentos: AETEquipamento[];
  organizacaoTrabalho: AETOrganizacaoTrabalho;
  analiseAmbiental: string;

  // 5+. Atividades avaliadas (repetível)
  atividades: AETAtividade[];

  // 7. Conclusão/Diagnóstico
  conclusaoDiagnostico: string;

  // 8. Recomendações de melhorias
  recomendacoes: AETRecomendacao[];

  criadoEm: string;
  atualizadoEm: string;
}

export const createEmptyAETEntry = (
  projetoId: string,
  empresaNome?: string,
  responsavelOuConsultor?: string
): AETEntry => ({
  id: "aet_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  projetoId,
  unidadeOperacional: "",
  emissao: new Date().toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  }),
  empresa: empresaNome || "",
  cnpj: "",
  unidade: "",
  endereco: "",
  funcaoAvaliada: "",
  areaLinha: "",
  numeroEmpregadosFuncao: 1,
  periodoColetaInicio: "",
  periodoColetaFim: "",
  dataEmissao: new Date().toISOString().slice(0, 10),
  responsavelTecnica: responsavelOuConsultor || "",
  validacaoTecnica: "",
  analiseDemanda: "",
  analiseGlobalEmpresa: "",
  cnae: "",
  posicionamentoMercado: "",
  sobreUnidade: "",
  turnos: "",
  analisePopulacaoGeral: "",
  operacao: "",
  mixPecasProdutos: "",
  avaliador: "",
  formacaoAvaliador: "",
  equipamentos: [],
  organizacaoTrabalho: createEmptyOrganizacaoTrabalho(),
  analiseAmbiental: "",
  atividades: [],
  conclusaoDiagnostico: "",
  recomendacoes: [],
  criadoEm: new Date().toISOString(),
  atualizadoEm: new Date().toISOString(),
});

// ==========================================================================
// AET CONCLUÍDA (snapshot fechado, histórico consultável/reeditável/imprimível)
// ==========================================================================
export interface AETConcluida {
  id: string;
  projetoId: string;
  documento: AETEntry;
  criadoEm: string;
  concluidoEm: string;
}

export const createAETConcluida = (
  projetoId: string,
  documento: AETEntry,
  idExistente?: string,
  criadoEmExistente?: string
): AETConcluida => ({
  id:
    idExistente ||
    "aetc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  projetoId,
  documento,
  criadoEm: criadoEmExistente || new Date().toISOString(),
  concluidoEm: new Date().toISOString(),
});
