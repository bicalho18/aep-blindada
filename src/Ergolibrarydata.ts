import type { MacroAreaId } from "./Macroareas";
import type {
  Subcategoria,
  TipoExposicao,
  OrigemExposicao,
  FichaTecnicaPerigo,
  FichaComCaminho,
} from "./Ergolibrarytypes";

// ==========================================================================
// CATÁLOGO DE ORIGENS (causas) — reutilizável por qualquer perigo
// ==========================================================================
export const ORIGENS: OrigemExposicao[] = [
  { id: "origem_bancada_baixa", nome: "Bancada ou plano de trabalho baixo" },
  { id: "origem_ferramenta_inadequada", nome: "Ferramenta inadequada ao punho/tarefa" },
  { id: "origem_levantamento_manual", nome: "Levantamento manual de cargas" },
  { id: "origem_layout_inadequado", nome: "Layout do posto inadequado" },
  { id: "origem_interrupcoes", nome: "Múltiplas interrupções durante a tarefa" },
  { id: "origem_sistema_complexo", nome: "Sistema ou processo complexo" },
  { id: "origem_excesso_informacao", nome: "Excesso de informações simultâneas" },
  { id: "origem_falta_treinamento", nome: "Falta de treinamento ou capacitação" },
  { id: "origem_meta_producao", nome: "Metas de produção elevadas" },
  { id: "origem_falta_pausas", nome: "Ausência de pausas programadas" },
  { id: "origem_lideranca_ausente", nome: "Ausência de suporte da liderança" },
  { id: "origem_pressao_temporal", nome: "Pressão temporal / ritmo imposto" },
  { id: "origem_equipamento_desgastado", nome: "Equipamento desgastado ou mal conservado" },
  { id: "origem_projeto_posto_inadequado", nome: "Projeto do posto sem base antropométrica" },
  { id: "origem_ausencia_rodizio", nome: "Ausência de rodízio entre postos" },
  { id: "origem_iluminacao_deficiente", nome: "Projeto de iluminação deficiente" },
  { id: "origem_fonte_ruido_proxima", nome: "Fonte de ruído próxima ao posto" },
];

export const getOrigemNome = (id: string): string =>
  ORIGENS.find((o) => o.id === id)?.nome ?? id;

// ==========================================================================
// SUBCATEGORIAS (nível 2)
// ==========================================================================
export const SUBCATEGORIAS: Subcategoria[] = [
  { id: "sub_ritmo_carga", macroAreaId: "organizacao", nome: "Ritmo e Carga", descricao: "Cadência de produção, volume e sobrecarga de tarefas." },
  { id: "sub_jornada", macroAreaId: "organizacao", nome: "Jornada", descricao: "Duração, turnos e desalinhamento circadiano." },
  { id: "sub_organizacao_atividade", macroAreaId: "organizacao", nome: "Organização da Atividade", descricao: "Estrutura, previsibilidade e sequenciamento das tarefas." },
  { id: "sub_demandas_cognitivas", macroAreaId: "organizacao", nome: "Demandas Cognitivas", descricao: "Atenção, memória, tomada de decisão e carga informacional." },
  { id: "sub_demandas_psicossociais", macroAreaId: "organizacao", nome: "Demandas Psicossociais", descricao: "Controle, autonomia, reconhecimento e recompensa." },
  { id: "sub_relacoes_trabalho", macroAreaId: "organizacao", nome: "Relações de Trabalho", descricao: "Suporte social entre pares e liderança." },
  { id: "sub_violencia_assedio", macroAreaId: "organizacao", nome: "Violência e Assédio", descricao: "Assédio moral, violência verbal e eventos traumáticos." },

  { id: "sub_posturas", macroAreaId: "movimentacao", nome: "Posturas", descricao: "Posições corporais adotadas durante a tarefa, por segmento." },
  { id: "sub_forca_esforco", macroAreaId: "movimentacao", nome: "Força e Esforço", descricao: "Aplicação de força manual, estática ou dinâmica." },
  { id: "sub_movimentos_repetitivos", macroAreaId: "movimentacao", nome: "Movimentos Repetitivos", descricao: "Repetitividade de padrão de movimento em ciclos curtos." },
  { id: "sub_levantamento_transporte", macroAreaId: "movimentacao", nome: "Levantamento e Transporte de Cargas", descricao: "Manuseio manual de materiais." },

  { id: "sub_bancadas_superficies", macroAreaId: "mobiliario", nome: "Bancadas e Superfícies de Trabalho", descricao: "Altura e dimensionamento de planos de trabalho." },
  { id: "sub_assentos", macroAreaId: "mobiliario", nome: "Assentos e Apoios", descricao: "Cadeiras, apoios de pé e superfícies de descanso." },
  { id: "sub_alcances_dimensionamento", macroAreaId: "mobiliario", nome: "Alcances e Dimensionamento", descricao: "Zonas de alcance e compatibilidade antropométrica do posto." },

  { id: "sub_vibracao", macroAreaId: "maquinas", nome: "Vibração", descricao: "Vibração transmitida ao corpo via ferramentas ou máquinas." },
  { id: "sub_acionadores_comandos", macroAreaId: "maquinas", nome: "Acionadores e Comandos", descricao: "Interfaces de acionamento manual de máquinas." },
  { id: "sub_protecoes_seguranca", macroAreaId: "maquinas", nome: "Proteções e Interface de Segurança", descricao: "Barreiras físicas e interface homem-máquina." },

  { id: "sub_iluminamento", macroAreaId: "conforto", nome: "Iluminamento", descricao: "Níveis e qualidade de iluminação do posto." },
  { id: "sub_ruido", macroAreaId: "conforto", nome: "Ruído", descricao: "Ruído de fundo com potencial de incômodo ou interferência." },
  { id: "sub_conforto_termico", macroAreaId: "conforto", nome: "Conforto Térmico", descricao: "Exposição a calor ou frio fora da zona de conforto." },
];

export const getSubcategorias = (macroAreaId: MacroAreaId): Subcategoria[] =>
  SUBCATEGORIAS.filter((s) => s.macroAreaId === macroAreaId);

export const getSubcategoriaById = (id: string): Subcategoria | undefined =>
  SUBCATEGORIAS.find((s) => s.id === id);

// ==========================================================================
// TIPOS DE EXPOSIÇÃO (nível 3)
// ==========================================================================
export const TIPOS_EXPOSICAO: TipoExposicao[] = [
  { id: "tipo_atencao", subcategoriaId: "sub_demandas_cognitivas", nome: "Atenção", descricao: "Exigência de atenção sustentada ou dividida." },
  { id: "tipo_memoria_decisao", subcategoriaId: "sub_demandas_cognitivas", nome: "Memória e Tomada de Decisão", descricao: "Retenção de informação e decisões sob pressão." },
  { id: "tipo_carga_informacional", subcategoriaId: "sub_demandas_cognitivas", nome: "Carga Informacional", descricao: "Volume e complexidade de informação processada." },

  { id: "tipo_ritmo_imposto", subcategoriaId: "sub_ritmo_carga", nome: "Ritmo Imposto pelo Processo", descricao: "Cadência determinada por máquina ou linha." },
  { id: "tipo_volume_tarefas", subcategoriaId: "sub_ritmo_carga", nome: "Volume de Tarefas", descricao: "Quantidade de tarefas atribuídas por período." },

  { id: "tipo_duracao_jornada", subcategoriaId: "sub_jornada", nome: "Duração da Jornada", descricao: "Extensão do período de trabalho contínuo." },
  { id: "tipo_trabalho_turnos", subcategoriaId: "sub_jornada", nome: "Trabalho em Turnos e Noturno", descricao: "Alternância de turnos e trabalho noturno." },

  { id: "tipo_previsibilidade", subcategoriaId: "sub_organizacao_atividade", nome: "Previsibilidade da Tarefa", descricao: "Grau de imprevisibilidade na sequência de trabalho." },

  { id: "tipo_controle_autonomia", subcategoriaId: "sub_demandas_psicossociais", nome: "Controle e Autonomia", descricao: "Grau de controle do trabalhador sobre o próprio processo." },
  { id: "tipo_reconhecimento", subcategoriaId: "sub_demandas_psicossociais", nome: "Reconhecimento e Recompensa", descricao: "Equilíbrio entre esforço e reconhecimento recebido." },

  { id: "tipo_suporte_social", subcategoriaId: "sub_relacoes_trabalho", nome: "Suporte Social", descricao: "Apoio recebido de líderes e colegas." },

  { id: "tipo_assedio_moral", subcategoriaId: "sub_violencia_assedio", nome: "Assédio Moral", descricao: "Condutas reiteradas de humilhação ou constrangimento." },
  { id: "tipo_violencia_verbal", subcategoriaId: "sub_violencia_assedio", nome: "Violência Verbal e Eventos Traumáticos", descricao: "Agressão verbal ou exposição a eventos críticos." },

  { id: "tipo_postura_tronco", subcategoriaId: "sub_posturas", nome: "Tronco", descricao: "Posturas do tronco: flexão, rotação, inclinação lateral." },
  { id: "tipo_postura_pescoco", subcategoriaId: "sub_posturas", nome: "Pescoço", descricao: "Posturas de flexão, extensão ou rotação cervical." },
  { id: "tipo_postura_ombros_bracos", subcategoriaId: "sub_posturas", nome: "Ombros e Braços", descricao: "Elevação e abdução de ombros e braços." },
  { id: "tipo_postura_punhos_maos", subcategoriaId: "sub_posturas", nome: "Punhos e Mãos", descricao: "Desvios de punho e preensão manual." },

  { id: "tipo_forca_manual", subcategoriaId: "sub_forca_esforco", nome: "Aplicação de Força Manual", descricao: "Força estática ou dinâmica exercida pelas mãos/braços." },

  { id: "tipo_repetitividade_mmss", subcategoriaId: "sub_movimentos_repetitivos", nome: "Repetitividade de Membros Superiores", descricao: "Repetição de ciclo curto de movimento." },

  { id: "tipo_levantamento_manual", subcategoriaId: "sub_levantamento_transporte", nome: "Levantamento Manual de Cargas", descricao: "Levantamento manual de peso do solo ou entre alturas." },

  { id: "tipo_altura_bancada", subcategoriaId: "sub_bancadas_superficies", nome: "Altura de Bancada/Plano de Trabalho", descricao: "Compatibilidade da altura do plano com a tarefa e o operador." },

  { id: "tipo_assento_inadequado", subcategoriaId: "sub_assentos", nome: "Assento Sem Regulagem", descricao: "Ausência de ajuste de altura, encosto ou apoio." },

  { id: "tipo_alcance_excessivo", subcategoriaId: "sub_alcances_dimensionamento", nome: "Alcance Excessivo", descricao: "Necessidade de alcance além da zona de conforto." },

  { id: "tipo_vibracao_maos_bracos", subcategoriaId: "sub_vibracao", nome: "Vibração de Mãos e Braços (VMB)", descricao: "Vibração transmitida via empunhadura de ferramentas." },

  { id: "tipo_forca_acionamento", subcategoriaId: "sub_acionadores_comandos", nome: "Força de Acionamento de Comandos", descricao: "Resistência excessiva em botões, alavancas e pedais." },

  { id: "tipo_interface_insegura", subcategoriaId: "sub_protecoes_seguranca", nome: "Interface Homem-Máquina Insegura", descricao: "Ausência ou falha de barreiras e proteções coletivas." },

  { id: "tipo_iluminamento_insuficiente", subcategoriaId: "sub_iluminamento", nome: "Iluminamento Insuficiente", descricao: "Nível de lux abaixo do recomendado para a tarefa." },

  { id: "tipo_ruido_excessivo", subcategoriaId: "sub_ruido", nome: "Ruído Excessivo", descricao: "Nível de pressão sonora acima do confortável." },

  { id: "tipo_desconforto_termico", subcategoriaId: "sub_conforto_termico", nome: "Desconforto Térmico", descricao: "Exposição a calor ou frio fora da zona de conforto." },
];

export const getTiposExposicao = (subcategoriaId: string): TipoExposicao[] =>
  TIPOS_EXPOSICAO.filter((t) => t.subcategoriaId === subcategoriaId);

export const getTipoExposicaoById = (id: string): TipoExposicao | undefined =>
  TIPOS_EXPOSICAO.find((t) => t.id === id);

// ==========================================================================
// FICHAS TÉCNICAS DE PERIGO (nível 4/5) — objetos completos e reutilizáveis
// ==========================================================================
export const FICHAS: FichaTecnicaPerigo[] = [
  {
    id: "ficha_atencao_sustentada",
    tipoExposicaoId: "tipo_atencao",
    nome: "Necessidade de Atenção Sustentada Durante Toda a Jornada",
    descricaoTecnica:
      "Exigência contínua de vigilância ativa sobre um processo, painel ou fluxo, sem intervalos de recuperação cognitiva compatíveis com a duração da tarefa.",
    criteriosCaracterizacao: [
      "Tarefa exige monitoramento contínuo por período superior a 50 minutos sem pausa cognitiva",
      "Falha de atenção gera risco direto à qualidade, segurança ou continuidade do processo",
    ],
    exemplos: [
      "Monitoramento de painel de controle em sala de operação",
      "Inspeção visual contínua de itens em linha de produção",
    ],
    agravosTeoricos: [
      "Fadiga mental",
      "Redução da capacidade de resposta a estímulos",
      "Erros operacionais por lapso de atenção",
    ],
    metodosRecomendados: ["NASA_TLX", "COPSOQ", "HSE"],
    normasRelacionadas: ["NR-17 (17.6)", "NR-01 (PGR)"],
    palavrasChave: ["atenção", "vigilância", "monitoramento", "carga mental"],
    origensFrequentes: ["origem_falta_pausas", "origem_sistema_complexo", "origem_meta_producao"],
    medidasPreventivas: [
      "Instituir pausas cognitivas programadas",
      "Alternância de tarefas para reduzir monotonia da vigilância",
    ],
    observacoesTecnicas:
      "Diferenciar da Carga Informacional: aqui o problema é a duração da vigilância, não o volume de dados processados por vez.",
    bibliografia: ["ISO 10075 — Ergonomic principles related to mental workload"],
  },
  {
    id: "ficha_carga_informacional_excesso",
    tipoExposicaoId: "tipo_carga_informacional",
    nome: "Excesso de Informações Simultâneas para Processamento",
    descricaoTecnica:
      "Volume ou complexidade de informações apresentadas ao trabalhador excede a capacidade de processamento compatível com o tempo disponível para decisão.",
    criteriosCaracterizacao: [
      "Múltiplas fontes de informação exigem análise simultânea",
      "Tempo de decisão incompatível com a complexidade da informação recebida",
    ],
    exemplos: [
      "Operador monitorando múltiplos sistemas/telas simultaneamente",
      "Atendimento com múltiplos canais de comunicação abertos ao mesmo tempo",
    ],
    agravosTeoricos: ["Sobrecarga cognitiva", "Estresse ocupacional", "Erros de decisão"],
    metodosRecomendados: ["NASA_TLX", "COPSOQ"],
    normasRelacionadas: ["NR-17 (17.6)"],
    palavrasChave: ["carga informacional", "multitarefa", "sobrecarga cognitiva"],
    origensFrequentes: ["origem_sistema_complexo", "origem_excesso_informacao", "origem_interrupcoes"],
    medidasPreventivas: [
      "Redesenho da interface para hierarquizar informações críticas",
      "Redistribuição de canais de atendimento entre operadores",
    ],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_ritmo_linha_automatizada",
    tipoExposicaoId: "tipo_ritmo_imposto",
    nome: "Cadência de Produção Ditada de Forma Inflexível pela Linha Automatizada",
    descricaoTecnica:
      "O ritmo de trabalho é determinado externamente por equipamento ou processo automatizado, sem margem de ajuste pelo trabalhador.",
    criteriosCaracterizacao: [
      "Trabalhador não possui controle sobre a velocidade do ciclo",
      "Cadência imposta é constante ao longo de todo o turno",
    ],
    exemplos: ["Esteira de triagem com velocidade fixa", "Linha de montagem com tempo de ciclo travado"],
    agravosTeoricos: ["Fadiga neuropsíquica", "Ansiedade ocupacional", "Redução da capacidade de atenção"],
    metodosRecomendados: ["NASA_TLX", "COPSOQ"],
    normasRelacionadas: ["NR-17 (17.6)", "NR-01 (PGR)"],
    palavrasChave: ["ritmo", "cadência", "linha automatizada", "pressão temporal"],
    origensFrequentes: ["origem_pressao_temporal", "origem_meta_producao", "origem_falta_pausas"],
    medidasPreventivas: [
      "Implementar variadores de velocidade conforme fluxo de entrada",
      "Oficializar rodízio estruturado entre postos",
    ],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_volume_excessivo_tarefas",
    tipoExposicaoId: "tipo_volume_tarefas",
    nome: "Sobrecarga Quantitativa por Volume Excessivo de Tarefas",
    descricaoTecnica: "Quantidade de tarefas atribuídas no período de trabalho excede a capacidade de execução dentro do tempo disponível.",
    criteriosCaracterizacao: ["Volume de tarefas medido é superior à média de referência do posto"],
    exemplos: ["Acúmulo de demandas em picos de produção sem reforço de equipe"],
    agravosTeoricos: ["Sobrecarga neuropsíquica", "Redução da capacidade de concentração", "Burnout"],
    metodosRecomendados: ["NASA_TLX", "COPSOQ"],
    normasRelacionadas: ["NR-17 (17.6)"],
    palavrasChave: ["sobrecarga", "volume de tarefas", "produtividade"],
    origensFrequentes: ["origem_meta_producao", "origem_falta_treinamento"],
    medidasPreventivas: ["Redimensionar quadro de pessoal em picos de demanda"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_jornada_prolongada",
    tipoExposicaoId: "tipo_duracao_jornada",
    nome: "Jornada Prolongada de Trabalho",
    descricaoTecnica: "Extensão da jornada além do período recomendável para manutenção do desempenho e recuperação.",
    criteriosCaracterizacao: ["Jornada habitual acima de 8-9h diárias sem compensação adequada de descanso"],
    exemplos: ["Prorrogação sistemática de turno por falta de substituto"],
    agravosTeoricos: ["Fadiga física", "Fadiga mental", "Distúrbios cardiovasculares"],
    metodosRecomendados: ["COPSOQ"],
    normasRelacionadas: ["NR-17", "CLT (limites de jornada)"],
    palavrasChave: ["jornada", "hora extra", "fadiga"],
    origensFrequentes: ["origem_ausencia_rodizio", "origem_meta_producao"],
    medidasPreventivas: ["Controle rígido de horas extras", "Planejamento de escala com folga compensatória"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_trabalho_noturno",
    tipoExposicaoId: "tipo_trabalho_turnos",
    nome: "Trabalho Noturno ou em Turnos com Desalinhamento Circadiano",
    descricaoTecnica: "Exposição a horários de trabalho que conflitam com o ritmo biológico natural de vigília/sono.",
    criteriosCaracterizacao: ["Trabalho regular no período entre 22h e 5h", "Alternância frequente de turnos sem tempo de readaptação"],
    exemplos: ["Turno noturno fixo em operação contínua"],
    agravosTeoricos: ["Alterações do ritmo circadiano", "Distúrbios do sono", "Aumento do risco de acidentes"],
    metodosRecomendados: ["COPSOQ"],
    normasRelacionadas: ["NR-17"],
    palavrasChave: ["turno noturno", "circadiano", "sono"],
    origensFrequentes: ["origem_ausencia_rodizio"],
    medidasPreventivas: ["Escalas com sentido de rotação horária favorável", "Ambiente de repouso adequado entre turnos"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_baixo_controle_atividade",
    tipoExposicaoId: "tipo_controle_autonomia",
    nome: "Baixo Controle Sobre a Forma de Execução das Atividades",
    descricaoTecnica: "Trabalhador não possui margem de decisão sobre método, sequência ou ritmo de execução da própria tarefa.",
    criteriosCaracterizacao: ["Procedimentos rigidamente padronizados sem espaço de adaptação"],
    exemplos: ["Script obrigatório em atendimento sem margem de adaptação ao cliente"],
    agravosTeoricos: ["Estresse ocupacional", "Baixa motivação", "Burnout"],
    metodosRecomendados: ["COPSOQ"],
    normasRelacionadas: ["NR-17"],
    palavrasChave: ["autonomia", "controle", "job strain"],
    origensFrequentes: ["origem_sistema_complexo", "origem_falta_treinamento"],
    medidasPreventivas: ["Ampliar margem de decisão dentro de limites seguros de processo"],
    observacoesTecnicas: "Baseado no modelo Demanda-Controle (Karasek): alta demanda + baixo controle caracteriza job strain.",
    bibliografia: ["Karasek RA (1979) — Job Demands, Job Decision Latitude, and Mental Strain"],
  },
  {
    id: "ficha_falta_suporte_lideranca",
    tipoExposicaoId: "tipo_suporte_social",
    nome: "Falta de Suporte da Liderança Imediata",
    descricaoTecnica: "Ausência de orientação, retorno ou apoio da chefia direta diante de dificuldades operacionais.",
    criteriosCaracterizacao: ["Relatos consistentes de ausência de suporte em pesquisas de clima"],
    exemplos: ["Liderança inacessível para dúvidas operacionais"],
    agravosTeoricos: ["Estresse ocupacional", "Exaustão emocional", "Burnout"],
    metodosRecomendados: ["COPSOQ"],
    normasRelacionadas: ["NR-17"],
    palavrasChave: ["liderança", "suporte social", "clima organizacional"],
    origensFrequentes: ["origem_lideranca_ausente", "origem_falta_treinamento"],
    medidasPreventivas: ["Capacitação de lideranças em gestão de pessoas", "Canais formais de suporte técnico"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_assedio_moral",
    tipoExposicaoId: "tipo_assedio_moral",
    nome: "Exposição a Assédio Moral",
    descricaoTecnica: "Condutas reiteradas e prolongadas de humilhação, constrangimento ou desqualificação no ambiente de trabalho.",
    criteriosCaracterizacao: ["Recorrência e caráter sistemático da conduta", "Impacto identificável sobre a saúde mental do trabalhador"],
    exemplos: ["Humilhação pública recorrente por parte de superior hierárquico"],
    agravosTeoricos: ["Sofrimento psíquico", "Transtorno de ansiedade", "Transtorno de estresse pós-traumático"],
    metodosRecomendados: ["COPSOQ"],
    normasRelacionadas: ["NR-01 (fatores psicossociais)", "Lei 14.457/2022"],
    palavrasChave: ["assédio moral", "humilhação", "violência psicológica"],
    origensFrequentes: ["origem_lideranca_ausente"],
    medidasPreventivas: ["Canal de denúncia com sigilo garantido", "Política formal de prevenção ao assédio"],
    observacoesTecnicas: "Requer articulação com RH/Compliance; não é tratável apenas por medida ergonômica.",
    bibliografia: [],
  },
  {
    id: "ficha_flexao_tronco",
    tipoExposicaoId: "tipo_postura_tronco",
    nome: "Flexão do Tronco",
    descricaoTecnica:
      "Inclinação anterior do tronco em relação à posição ereta neutra, mantida ou repetida durante a execução da tarefa.",
    criteriosCaracterizacao: [
      "Ângulo de flexão do tronco em relação à vertical",
      "Duração e frequência da postura mantida por ciclo de trabalho",
    ],
    exemplos: ["Inclinação para alcançar objetos em superfície baixa", "Flexão prolongada durante inspeção de itens no solo"],
    agravosTeoricos: ["Lombalgia mecânica", "Sobrecarga discal", "Fadiga da musculatura paravertebral"],
    metodosRecomendados: ["RULA", "REBA", "RODGERS"],
    normasRelacionadas: ["NR-17 (17.5)"],
    palavrasChave: ["tronco", "flexão", "postura", "coluna lombar"],
    origensFrequentes: ["origem_bancada_baixa", "origem_projeto_posto_inadequado", "origem_layout_inadequado"],
    medidasPreventivas: ["Adequação da altura do plano de trabalho", "Uso de suporte/apoio para itens no solo"],
    observacoesTecnicas:
      "Critérios quantitativos de severidade (graus de flexão) são detalhados nos subníveis desta ficha, evitando repetir itens no primeiro nível de navegação.",
    bibliografia: ["McAtamney L, Corlett EN (1993) — RULA: a survey method"],
    subniveis: [
      {
        id: "ficha_flexao_tronco_leve",
        tipoExposicaoId: "tipo_postura_tronco",
        nome: "Flexão Leve (até 20°)",
        descricaoTecnica: "Inclinação anterior discreta do tronco, compatível com pequenos ajustes posturais pontuais.",
        criteriosCaracterizacao: ["Flexão de até 20° em relação à vertical"],
        exemplos: [],
        agravosTeoricos: ["Desconforto postural leve"],
        metodosRecomendados: ["RULA", "REBA"],
        normasRelacionadas: [],
        palavrasChave: ["flexão leve"],
        origensFrequentes: [],
        medidasPreventivas: [],
        observacoesTecnicas: "",
        bibliografia: [],
      },
      {
        id: "ficha_flexao_tronco_moderada",
        tipoExposicaoId: "tipo_postura_tronco",
        nome: "Flexão Moderada (20° a 60°)",
        descricaoTecnica: "Inclinação intermediária, já associada a aumento perceptível de carga na coluna lombar.",
        criteriosCaracterizacao: ["Flexão entre 20° e 60° em relação à vertical"],
        exemplos: [],
        agravosTeoricos: ["Fadiga da musculatura paravertebral", "Desconforto lombar"],
        metodosRecomendados: ["RULA", "REBA", "RODGERS"],
        normasRelacionadas: [],
        palavrasChave: ["flexão moderada"],
        origensFrequentes: [],
        medidasPreventivas: [],
        observacoesTecnicas: "",
        bibliografia: [],
      },
      {
        id: "ficha_flexao_tronco_severa",
        tipoExposicaoId: "tipo_postura_tronco",
        nome: "Flexão Severa (acima de 60°)",
        descricaoTecnica: "Inclinação acentuada do tronco, com alta sobrecarga mecânica sobre a coluna vertebral.",
        criteriosCaracterizacao: ["Flexão superior a 60° em relação à vertical", "Frequente associação com aplicação de força concomitante"],
        exemplos: [],
        agravosTeoricos: ["Lombalgia mecânica aguda", "Risco de herniação discal por compressão"],
        metodosRecomendados: ["RULA", "REBA", "NIOSH", "RODGERS"],
        normasRelacionadas: [],
        palavrasChave: ["flexão severa"],
        origensFrequentes: [],
        medidasPreventivas: [],
        observacoesTecnicas: "",
        bibliografia: [],
      },
    ],
  },
  {
    id: "ficha_desvio_punho",
    tipoExposicaoId: "tipo_postura_punhos_maos",
    nome: "Desvio de Punho com Aplicação de Força",
    descricaoTecnica: "Postura de flexão, extensão ou desvio radial/ulnar do punho combinada a preensão com força.",
    criteriosCaracterizacao: ["Ângulo de desvio do punho fora da posição neutra", "Presença concomitante de força de preensão"],
    exemplos: ["Digitação com plano de trabalho acima da linha dos antebraços"],
    agravosTeoricos: ["Tenossinovite de punho", "Síndrome do túnel do carpo"],
    metodosRecomendados: ["RULA", "OCRA"],
    normasRelacionadas: ["NR-17 (17.5)"],
    palavrasChave: ["punho", "desvio ulnar", "preensão"],
    origensFrequentes: ["origem_ferramenta_inadequada", "origem_projeto_posto_inadequado"],
    medidasPreventivas: ["Adequação da altura do plano de digitação", "Uso de ferramentas com cabo ergonômico"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_forca_manual_elevada",
    tipoExposicaoId: "tipo_forca_manual",
    nome: "Aplicação de Força Manual Elevada e Sustentada",
    descricaoTecnica: "Exigência de força manual acima da capacidade confortável de exercício, mantida por tempo relevante do ciclo.",
    criteriosCaracterizacao: ["Percentual da força máxima voluntária exigido pela tarefa", "Duração da aplicação de força por ciclo"],
    exemplos: ["Aperto manual de componentes sem auxílio mecânico"],
    agravosTeoricos: ["Fadiga muscular localizada", "Tendinopatias de membro superior"],
    metodosRecomendados: ["MOORE_GARG", "RODGERS", "OCRA"],
    normasRelacionadas: ["NR-17 (17.5)"],
    palavrasChave: ["força manual", "esforço estático", "fadiga muscular"],
    origensFrequentes: ["origem_ferramenta_inadequada", "origem_equipamento_desgastado"],
    medidasPreventivas: ["Introdução de auxílio mecânico/pneumático", "Redimensionamento do esforço por rodízio"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_repetitividade_ciclo_curto",
    tipoExposicaoId: "tipo_repetitividade_mmss",
    nome: "Ciclos de Trabalho Curtos com Repetição de Padrão de Movimento",
    descricaoTecnica: "Execução do mesmo padrão de movimento de membros superiores em ciclos de duração muito curta, repetidos ao longo da jornada.",
    criteriosCaracterizacao: ["Duração do ciclo de trabalho inferior a 30 segundos", "Repetição do mesmo padrão de movimento em mais de 50% do ciclo"],
    exemplos: ["Montagem de componente repetido a cada poucos segundos"],
    agravosTeoricos: ["Distúrbios osteomusculares relacionados ao trabalho (DORT)", "Tendinopatias"],
    metodosRecomendados: ["OCRA", "RULA"],
    normasRelacionadas: ["NR-17 (17.5)"],
    palavrasChave: ["repetitividade", "ciclo curto", "DORT"],
    origensFrequentes: ["origem_meta_producao", "origem_ausencia_rodizio"],
    medidasPreventivas: ["Rodízio de postos", "Pausas de recuperação muscular programadas"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_levantamento_acima_niosh",
    tipoExposicaoId: "tipo_levantamento_manual",
    nome: "Levantamento Manual Acima dos Limites da Equação NIOSH",
    descricaoTecnica: "Levantamento manual de carga cujo peso ou condições de manuseio excedem o Limite de Peso Recomendado (RWL).",
    criteriosCaracterizacao: ["Índice de Levantamento (IL) calculado acima de 1,0"],
    exemplos: ["Levantamento de sacaria com origem próxima ao solo e destino acima dos ombros"],
    agravosTeoricos: ["Lombalgia mecânica aguda", "Herniação discal por compressão"],
    metodosRecomendados: ["NIOSH"],
    normasRelacionadas: ["NR-17 (17.5)"],
    palavrasChave: ["levantamento manual", "NIOSH", "RWL"],
    origensFrequentes: ["origem_levantamento_manual", "origem_layout_inadequado"],
    medidasPreventivas: ["Mecanização do transporte", "Redução do peso unitário da carga"],
    observacoesTecnicas: "",
    bibliografia: ["Waters TR et al. (1993) — Revised NIOSH lifting equation"],
  },
  {
    id: "ficha_bancada_altura_incompativel",
    tipoExposicaoId: "tipo_altura_bancada",
    nome: "Plano de Trabalho Fixo Incompatível com a Antropometria do Operador",
    descricaoTecnica: "Altura fixa da bancada não permite ajuste à estatura ou à natureza da tarefa executada.",
    criteriosCaracterizacao: ["Ausência de regulagem de altura", "Divergência entre altura do plano e linha de cotovelo do operador"],
    exemplos: ["Bancada de digitação fixa usada por operadores de estaturas distintas"],
    agravosTeoricos: ["Tenossinovite de punho", "Contratura de trapézio por elevação escapular"],
    metodosRecomendados: ["RULA", "REBA"],
    normasRelacionadas: ["NR-17 (17.3)"],
    palavrasChave: ["bancada", "altura", "antropometria"],
    origensFrequentes: ["origem_projeto_posto_inadequado"],
    medidasPreventivas: ["Instalação de bancadas com ajuste de altura", "Uso de plataformas de compensação"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_assento_sem_regulagem",
    tipoExposicaoId: "tipo_assento_inadequado",
    nome: "Assento Sem Ajuste de Altura ou Encosto",
    descricaoTecnica: "Cadeira de trabalho sem regulagens básicas necessárias à adaptação postural individual.",
    criteriosCaracterizacao: ["Ausência de regulagem de altura do assento", "Ausência de apoio lombar ajustável"],
    exemplos: ["Cadeira fixa em posto de checkout"],
    agravosTeoricos: ["Lombalgia postural", "Desconforto musculoesquelético generalizado"],
    metodosRecomendados: ["RULA"],
    normasRelacionadas: ["NR-17 (17.3)"],
    palavrasChave: ["assento", "cadeira", "apoio lombar"],
    origensFrequentes: ["origem_equipamento_desgastado", "origem_projeto_posto_inadequado"],
    medidasPreventivas: ["Substituição por assento com regulagem completa"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_vibracao_maos_bracos",
    tipoExposicaoId: "tipo_vibracao_maos_bracos",
    nome: "Exposição Contínua a Vibração de Mãos e Braços via Empunhadura Deficiente",
    descricaoTecnica: "Transmissão de vibração mecânica da ferramenta para o sistema mão-braço durante o uso contínuo.",
    criteriosCaracterizacao: ["Nível de aceleração vibratória (m/s²) acima do limite de ação", "Tempo diário de exposição à ferramenta vibratória"],
    exemplos: ["Uso de parafusadeira pneumática por longos períodos"],
    agravosTeoricos: ["Síndrome de Raynaud ocupacional (dedos brancos)", "Neuropatia periférica compressiva"],
    metodosRecomendados: ["HSE"],
    normasRelacionadas: ["NR-15 (Anexo 8)", "NR-17"],
    palavrasChave: ["vibração", "VMB", "dedos brancos"],
    origensFrequentes: ["origem_equipamento_desgastado", "origem_ferramenta_inadequada"],
    medidasPreventivas: ["Manutenção preventiva de ferramentas vibratórias", "Limitação do tempo diário de exposição"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_iluminamento_insuficiente",
    tipoExposicaoId: "tipo_iluminamento_insuficiente",
    nome: "Nível de Iluminamento Abaixo do Mínimo para Tarefas de Inspeção Visual",
    descricaoTecnica: "Iluminância no plano de trabalho inferior ao valor recomendado para o tipo de tarefa visual executada.",
    criteriosCaracterizacao: ["Medição de iluminância (lux) abaixo do valor de referência da NBR ISO/CIE 8995-1 para a tarefa"],
    exemplos: ["Posto de inspeção visual de peças com iluminação geral insuficiente"],
    agravosTeoricos: ["Astenopia (fadiga ocular)", "Cefaleia tensional"],
    metodosRecomendados: ["HSE"],
    normasRelacionadas: ["NR-17 (17.7)", "NBR ISO/CIE 8995-1"],
    palavrasChave: ["iluminamento", "lux", "fadiga visual"],
    origensFrequentes: ["origem_iluminacao_deficiente"],
    medidasPreventivas: ["Complementação com iluminação localizada na tarefa"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
  {
    id: "ficha_ruido_excessivo",
    tipoExposicaoId: "tipo_ruido_excessivo",
    nome: "Exposição a Níveis de Ruído Acima do Limite de Conforto",
    descricaoTecnica: "Nível de pressão sonora no posto de trabalho gera desconforto ou interferência na comunicação/concentração, independentemente de configurar risco auditivo.",
    criteriosCaracterizacao: ["Nível de ruído medido acima do critério de conforto para o tipo de atividade"],
    exemplos: ["Ruído de fundo constante em ambiente administrativo aberto"],
    agravosTeoricos: ["Irritabilidade", "Dificuldade de concentração", "Fadiga mental"],
    metodosRecomendados: ["HSE"],
    normasRelacionadas: ["NR-17 (17.7)"],
    palavrasChave: ["ruído", "conforto acústico"],
    origensFrequentes: ["origem_fonte_ruido_proxima", "origem_layout_inadequado"],
    medidasPreventivas: ["Isolamento acústico de fontes de ruído", "Reorganização do layout"],
    observacoesTecnicas: "Distinto do ruído ocupacional de risco auditivo (tratado sob NR-15); foco aqui é conforto conforme NR-17.",
    bibliografia: [],
  },
  {
    id: "ficha_desconforto_termico",
    tipoExposicaoId: "tipo_desconforto_termico",
    nome: "Exposição a Calor ou Frio Fora da Zona de Conforto Térmico",
    descricaoTecnica: "Condições térmicas do ambiente de trabalho fora da faixa de conforto para a atividade metabólica exigida.",
    criteriosCaracterizacao: ["Índice de conforto térmico fora da faixa recomendada para o tipo de atividade e vestimenta"],
    exemplos: ["Posto próximo a fonte de calor industrial sem climatização adequada"],
    agravosTeoricos: ["Desconforto térmico", "Redução do desempenho cognitivo e motor"],
    metodosRecomendados: ["HSE"],
    normasRelacionadas: ["NR-17 (17.7)"],
    palavrasChave: ["conforto térmico", "calor", "frio"],
    origensFrequentes: ["origem_layout_inadequado"],
    medidasPreventivas: ["Climatização localizada", "Barreiras de radiação térmica"],
    observacoesTecnicas: "",
    bibliografia: [],
  },
];

export const getFichas = (tipoExposicaoId: string): FichaTecnicaPerigo[] =>
  FICHAS.filter((f) => f.tipoExposicaoId === tipoExposicaoId);

export const getFichaById = (id: string): FichaTecnicaPerigo | undefined => {
  for (const f of FICHAS) {
    if (f.id === id) return f;
    if (f.subniveis) {
      const found = f.subniveis.find((s: FichaTecnicaPerigo) => s.id === id);
      if (found) return found;
    }
  }
  return undefined;
};

// ==========================================================================
// BUSCA — atravessa toda a árvore e devolve o caminho completo de cada match
// ==========================================================================
export const searchFichas = (query: string): FichaComCaminho[] => {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const resultados: FichaComCaminho[] = [];

  for (const ficha of FICHAS) {
    const matches =
      ficha.nome.toLowerCase().includes(q) ||
      ficha.palavrasChave.some((k: string) => k.toLowerCase().includes(q)) ||
      ficha.descricaoTecnica.toLowerCase().includes(q);

    if (matches) {
      const tipo = getTipoExposicaoById(ficha.tipoExposicaoId);
      if (!tipo) continue;
      const sub = getSubcategoriaById(tipo.subcategoriaId);
      if (!sub) continue;
      resultados.push({ ficha, tipoExposicao: tipo, subcategoria: sub, macroAreaId: sub.macroAreaId });
    }
  }

  return resultados;
};
