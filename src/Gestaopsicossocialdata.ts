import {
  UnidadeOrganizacional,
  Setor,
  Cargo,
  Turno,
  Questionario,
  Dominio,
  Pergunta,
  AcaoBiblioteca,
  Campanha,
  Participante,
  PlanoAcaoPsicossocial,
} from "./Gestaopsicossocialtypes";

// ============================================
// DADOS INICIAIS (SEEDS)
// ============================================

// ---- Estrutura Organizacional ----
export const UNIDADES_INICIAIS: UnidadeOrganizacional[] = [
  {
    id: "unidade_1",
    nome: "Matriz — São Paulo",
    localizacao: "Avenida Paulista, São Paulo — SP",
    responsavel: "Gerente de SST",
    email: "sst@empresa.com",
    telefone: "(11) 3000-0000",
    totalTrabalhadores: 250,
  },
  {
    id: "unidade_2",
    nome: "Filial — Rio de Janeiro",
    localizacao: "Av. Brasil, Rio de Janeiro — RJ",
    responsavel: "Coordenador de Segurança",
    email: "seguranca.rj@empresa.com",
    telefone: "(21) 3000-0000",
    totalTrabalhadores: 120,
  },
];

export const SETORES_INICIAIS: Setor[] = [
  {
    id: "setor_1",
    nome: "Produção — Linha A",
    unidadeId: "unidade_1",
    descricao: "Linha de montagem automática e semiautomática",
    totalTrabalhadores: 45,
  },
  {
    id: "setor_2",
    nome: "Produção — Linha B",
    unidadeId: "unidade_1",
    descricao: "Linha de acabamento e embalagem",
    totalTrabalhadores: 38,
  },
  {
    id: "setor_3",
    nome: "Administrativo",
    unidadeId: "unidade_1",
    descricao: "Escritório central",
    totalTrabalhadores: 52,
  },
  {
    id: "setor_4",
    nome: "Manutenção",
    unidadeId: "unidade_1",
    descricao: "Equipe de manutenção preventiva e corretiva",
    totalTrabalhadores: 28,
  },
];

export const CARGOS_INICIAIS = [
  {
    id: "cargo_1",
    nome: "Operador de Linha",
    setorId: "setor_1",
    descricao: "Operação de máquinas da linha A",
    quantidadePosicoes: 30,
  },
  {
    id: "cargo_2",
    nome: "Analista Administrativo",
    setorId: "setor_3",
    descricao: "Gestão administrativa e financeira",
    quantidadePosicoes: 15,
  },
  {
    id: "cargo_3",
    nome: "Mecânico de Manutenção",
    setorId: "setor_4",
    descricao: "Manutenção de equipamentos",
    quantidadePosicoes: 12,
  },
];

export const TURNOS_INICIAIS: Turno[] = [
  {
    id: "turno_1",
    nome: "Manhã",
    horarioInicio: "06:00",
    horarioFim: "14:00",
    descricao: "Turno da manhã",
  },
  {
    id: "turno_2",
    nome: "Tarde",
    horarioInicio: "14:00",
    horarioFim: "22:00",
    descricao: "Turno da tarde",
  },
  {
    id: "turno_3",
    nome: "Noite",
    horarioInicio: "22:00",
    horarioFim: "06:00",
    descricao: "Turno da noite",
  },
];

// ============================================
// QUESTIONÁRIO — VERSÃO SIMPLIFICADA (já existente, preservada)
// 8 Domínios Oficiais + 1 Pergunta por Domínio (simplificação documentada)
// ============================================
export const DOMINIOS_COPSOQ: Dominio[] = [
  {
    id: "dom_1",
    nome: "Exigências Laborais",
    descricao: "Demandas quantitativas, ritmo e volume de trabalho",
    cor: "#ef4444",
  },
  {
    id: "dom_2",
    nome: "Organização do Trabalho",
    descricao: "Clareza de papéis, autonomia, influência nas decisões",
    cor: "#f97316",
  },
  {
    id: "dom_3",
    nome: "Relações Sociais",
    descricao: "Apoio social, qualidade das relações interpessoais",
    cor: "#eab308",
  },
  {
    id: "dom_4",
    nome: "Interface Trabalho-Indivíduo",
    descricao: "Conflito entre demandas do trabalho e vida pessoal",
    cor: "#22c55e",
  },
  {
    id: "dom_5",
    nome: "Valores do Trabalho",
    descricao: "Alinhamento entre valores pessoais e organizacionais",
    cor: "#3b82f6",
  },
  {
    id: "dom_6",
    nome: "Saúde e Bem-estar",
    descricao: "Percepção de saúde, fadiga, satisfação",
    cor: "#06b6d4",
  },
  {
    id: "dom_7",
    nome: "Personalidade e Carreira",
    descricao: "Desenvolvimento, crescimento, oportunidades profissionais",
    cor: "#8b5cf6",
  },
  {
    id: "dom_8",
    nome: "Comportamentos Ofensivos",
    descricao: "Assédio, ameaça, discriminação",
    cor: "#ec4899",
  },
];

export const PERGUNTAS_COPSOQ: Pergunta[] = [
  {
    id: "p_1",
    dominioId: "dom_1",
    numero: 1,
    texto: "Seu trabalho exige que você trabalhe em um ritmo muito rápido?",
    tipo: "likert5",
    pontuacaoAzul: 1,
  },
  {
    id: "p_2",
    dominioId: "dom_2",
    numero: 2,
    texto:
      "Você tem uma influência clara em decisões relacionadas ao seu trabalho?",
    tipo: "likert5",
    pontuacaoAzul: -1,
  },
  {
    id: "p_3",
    dominioId: "dom_3",
    numero: 3,
    texto: "Você recebe apoio e ajuda dos seus colegas quando necessário?",
    tipo: "likert5",
    pontuacaoAzul: -1,
  },
  {
    id: "p_4",
    dominioId: "dom_4",
    numero: 4,
    texto: "Seu trabalho prejudica sua vida pessoal ou familiar?",
    tipo: "likert5",
    pontuacaoAzul: 1,
  },
  {
    id: "p_5",
    dominioId: "dom_5",
    numero: 5,
    texto: "Os valores da empresa correspondem aos seus valores pessoais?",
    tipo: "likert5",
    pontuacaoAzul: -1,
  },
  {
    id: "p_6",
    dominioId: "dom_6",
    numero: 6,
    texto: "Você se sente desgastado ou exaurido no seu trabalho?",
    tipo: "likert5",
    pontuacaoAzul: 1,
  },
  {
    id: "p_7",
    dominioId: "dom_7",
    numero: 7,
    texto: "Você tem oportunidades claras de desenvolvimento profissional?",
    tipo: "likert5",
    pontuacaoAzul: -1,
  },
  {
    id: "p_8",
    dominioId: "dom_8",
    numero: 8,
    texto:
      "Você foi alvo de assédio moral, violência ou discriminação no trabalho?",
    tipo: "likert5",
    pontuacaoAzul: 1,
  },
];

export const QUESTIONARIO_COPSOQ_II: Questionario = {
  id: "questao_copsoq_1",
  nome: "COPSOQ II — Versão Simplificada",
  versao: "Simplificado (8 domínios, 1 pergunta cada)",
  descricao:
    "Versão reduzida para triagem rápida — 1 pergunta por domínio. Recomendada apenas para demonstração; para campanhas reais use a Versão Curta ou Média abaixo.",
  dominios: DOMINIOS_COPSOQ,
  perguntas: PERGUNTAS_COPSOQ,
  criadoEm: new Date().toISOString(),
};

// ============================================
// HELPER — evita repetir a mesma forma de objeto centenas de vezes
// ============================================
const criarPergunta = (
  idPrefixo: string,
  numero: number,
  dominioId: string,
  dimensaoNome: string,
  texto: string,
  escalaResposta: string[],
  invertida = false
): Pergunta => ({
  id: `${idPrefixo}_${numero}`,
  dominioId,
  numero,
  texto,
  tipo: "likert5",
  dimensaoNome,
  escalaResposta,
  invertida,
});

const ESCALA_FREQUENCIA = [
  "Nunca/quase nunca",
  "Raramente",
  "Às vezes",
  "Frequentemente",
  "Sempre",
];
const ESCALA_EXTENSAO = [
  "Nada/quase nada",
  "Um pouco",
  "Moderadamente",
  "Muito",
  "Extremamente",
];
const ESCALA_SAUDE = [
  "Excelente",
  "Muito boa",
  "Boa",
  "Razoável",
  "Deficitária/Ruim",
];
const ESCALA_SATISFACAO_4 = [
  "Muito insatisfeito",
  "Insatisfeito",
  "Satisfeito",
  "Muito satisfeito",
];

// ============================================
// QUESTIONÁRIO — VERSÃO CURTA (BRASIL)
// COPSOQ II-Br — adaptação transcultural e validação: Gonçalves JS,
// Moriguchi CS, Chaves TC, Sato TO (2021). Rev Saúde Pública 2021;55:69.
// Artigo publicado em acesso aberto (CC-BY). 7 domínios, 11 dimensões, 40 itens.
// ============================================
export const DOMINIOS_COPSOQ_CURTA_BR: Dominio[] = [
  {
    id: "dcbr_1",
    nome: "Demandas no Trabalho",
    descricao: "Ritmo, volume e exigência emocional das tarefas",
    cor: "#ef4444",
  },
  {
    id: "dcbr_2",
    nome: "Organização e Conteúdo do Trabalho",
    descricao: "Influência, desenvolvimento, significado e compromisso",
    cor: "#f97316",
  },
  {
    id: "dcbr_3",
    nome: "Relações Interpessoais e Liderança",
    descricao:
      "Previsibilidade, reconhecimento, justiça e qualidade da liderança",
    cor: "#eab308",
  },
  {
    id: "dcbr_4",
    nome: "Interface Trabalho-Indivíduo",
    descricao: "Satisfação no trabalho e conflito trabalho-família",
    cor: "#22c55e",
  },
  {
    id: "dcbr_5",
    nome: "Valores no Local de Trabalho",
    descricao: "Confiança e justiça organizacional",
    cor: "#3b82f6",
  },
  {
    id: "dcbr_6",
    nome: "Saúde e Bem-Estar",
    descricao: "Saúde geral, burnout e estresse",
    cor: "#06b6d4",
  },
  {
    id: "dcbr_7",
    nome: "Comportamentos Ofensivos",
    descricao: "Assédio, ameaças e violência no trabalho",
    cor: "#ec4899",
  },
];

export const PERGUNTAS_COPSOQ_CURTA_BR: Pergunta[] = [
  // Domínio 1 — Demandas no Trabalho (6 itens)
  criarPergunta(
    "pcbr",
    1,
    "dcbr_1",
    "Demandas no Trabalho",
    "Você atrasa a entrega do seu trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    2,
    "dcbr_1",
    "Demandas no Trabalho",
    "O tempo para realizar as suas tarefas no trabalho é suficiente?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    3,
    "dcbr_1",
    "Demandas no Trabalho",
    "É necessário manter um ritmo acelerado no trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    4,
    "dcbr_1",
    "Demandas no Trabalho",
    "Você trabalha em ritmo acelerado ao longo de toda a jornada?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    5,
    "dcbr_1",
    "Demandas no Trabalho",
    "Seu trabalho coloca você em situações emocionalmente desgastantes?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    6,
    "dcbr_1",
    "Demandas no Trabalho",
    "Você tem que lidar com os problemas pessoais de outras pessoas como parte do seu trabalho?",
    ESCALA_FREQUENCIA
  ),

  // Domínio 2 — Organização e Conteúdo do Trabalho (8 itens: Influência e Desenvolvimento + Significado e Compromisso)
  criarPergunta(
    "pcbr",
    7,
    "dcbr_2",
    "Influência e Desenvolvimento",
    "Você tem um alto grau de influência nas decisões sobre o seu trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    8,
    "dcbr_2",
    "Influência e Desenvolvimento",
    "Você pode interferir na quantidade de trabalho atribuída a você?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    9,
    "dcbr_2",
    "Influência e Desenvolvimento",
    "Você tem a possibilidade de aprender coisas novas através do seu trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    10,
    "dcbr_2",
    "Influência e Desenvolvimento",
    "O seu trabalho exige que você tome iniciativas?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    11,
    "dcbr_2",
    "Significado e Compromisso",
    "O seu trabalho é significativo?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    12,
    "dcbr_2",
    "Significado e Compromisso",
    "Você sente que o trabalho que você faz é importante?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    13,
    "dcbr_2",
    "Significado e Compromisso",
    "Você sente que o seu local de trabalho é muito importante para você?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    14,
    "dcbr_2",
    "Significado e Compromisso",
    "Você recomendaria a um amigo que se candidatasse a uma vaga no seu local de trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),

  // Domínio 3 — Relações Interpessoais e Liderança (10 itens: Relações Interpessoais + Liderança)
  criarPergunta(
    "pcbr",
    15,
    "dcbr_3",
    "Relações Interpessoais",
    "No seu local de trabalho, você é informado antecipadamente sobre decisões importantes, mudanças ou planos para o futuro?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    16,
    "dcbr_3",
    "Relações Interpessoais",
    "Você recebe toda a informação necessária para fazer bem o seu trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    17,
    "dcbr_3",
    "Relações Interpessoais",
    "O seu trabalho é reconhecido e valorizado pelos seus superiores?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    18,
    "dcbr_3",
    "Relações Interpessoais",
    "Você é tratado de forma justa no seu local de trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    19,
    "dcbr_3",
    "Relações Interpessoais",
    "O seu trabalho tem objetivos/metas claros(as)?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    20,
    "dcbr_3",
    "Relações Interpessoais",
    "Você sabe exatamente o que se espera de você no trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    21,
    "dcbr_3",
    "Liderança",
    "Você diria que o seu superior imediato dá alta prioridade para a satisfação com o trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    22,
    "dcbr_3",
    "Liderança",
    "Você diria que o seu superior é bom no planejamento do trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    23,
    "dcbr_3",
    "Liderança",
    "Com que frequência o seu superior imediato está disposto a ouvir os seus problemas no trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    24,
    "dcbr_3",
    "Liderança",
    "Com que frequência você recebe ajuda e suporte do seu superior imediato?",
    ESCALA_FREQUENCIA,
    true
  ),

  // Domínio 4 — Interface Trabalho-Indivíduo (3 itens: Satisfação + Conflito Família-Trabalho)
  criarPergunta(
    "pcbr",
    25,
    "dcbr_4",
    "Satisfação no Trabalho",
    "Qual o seu nível de satisfação com o seu trabalho como um todo, considerando todos os aspectos?",
    ESCALA_SATISFACAO_4,
    true
  ),
  criarPergunta(
    "pcbr",
    26,
    "dcbr_4",
    "Conflitos Família e Trabalho",
    "Você sente que o seu trabalho consome tanto a sua energia que ele tem um efeito negativo na sua vida particular?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    27,
    "dcbr_4",
    "Conflitos Família e Trabalho",
    "Você sente que o seu trabalho ocupa tanto tempo que ele tem um efeito negativo na sua vida particular?",
    ESCALA_FREQUENCIA
  ),

  // Domínio 5 — Valores no Local de Trabalho (4 itens)
  criarPergunta(
    "pcbr",
    28,
    "dcbr_5",
    "Valores no Local de Trabalho",
    "Você pode confiar nas informações que vêm dos seus superiores?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    29,
    "dcbr_5",
    "Valores no Local de Trabalho",
    "Os seus superiores confiam que os funcionários farão bem seu trabalho?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    30,
    "dcbr_5",
    "Valores no Local de Trabalho",
    "Os conflitos são resolvidos de forma justa?",
    ESCALA_FREQUENCIA,
    true
  ),
  criarPergunta(
    "pcbr",
    31,
    "dcbr_5",
    "Valores no Local de Trabalho",
    "O seu trabalho é distribuído de forma justa?",
    ESCALA_FREQUENCIA,
    true
  ),

  // Domínio 6 — Saúde e Bem-Estar (5 itens: Saúde Geral + Burnout e Estresse)
  criarPergunta(
    "pcbr",
    32,
    "dcbr_6",
    "Saúde Geral",
    "Em geral, você diria que a sua saúde é:",
    ESCALA_SAUDE,
    true
  ),
  criarPergunta(
    "pcbr",
    33,
    "dcbr_6",
    "Burnout e Estresse",
    "Com que frequência você tem se sentido fisicamente esgotado?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    34,
    "dcbr_6",
    "Burnout e Estresse",
    "Com que frequência você tem se sentido emocionalmente esgotado?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    35,
    "dcbr_6",
    "Burnout e Estresse",
    "Com que frequência você tem se sentido estressado?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    36,
    "dcbr_6",
    "Burnout e Estresse",
    "Com que frequência você tem se sentido irritado?",
    ESCALA_FREQUENCIA
  ),

  // Domínio 7 — Comportamentos Ofensivos (4 itens)
  criarPergunta(
    "pcbr",
    37,
    "dcbr_7",
    "Comportamentos Ofensivos",
    "Você foi exposto a atenção sexual indesejada no seu local de trabalho durante os últimos 12 meses?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    38,
    "dcbr_7",
    "Comportamentos Ofensivos",
    "Você foi exposto a ameaças de violência no seu local de trabalho nos últimos 12 meses?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    39,
    "dcbr_7",
    "Comportamentos Ofensivos",
    "Você foi exposto a violência física em seu local de trabalho nos últimos 12 meses?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pcbr",
    40,
    "dcbr_7",
    "Comportamentos Ofensivos",
    'Você foi exposto a "bullying" no seu local de trabalho nos últimos 12 meses?',
    ESCALA_FREQUENCIA
  ),
];

export const QUESTIONARIO_COPSOQ_CURTA_BR: Questionario = {
  id: "questao_copsoq_curta_br",
  nome: "COPSOQ II-Br — Versão Curta",
  versao: "40 itens — validada para o Brasil",
  descricao:
    "Adaptação transcultural e validação psicométrica brasileira, com 7 domínios, 11 dimensões e 40 itens.",
  fonte:
    "Gonçalves JS, Moriguchi CS, Chaves TC, Sato TO. Cross-cultural adaptation and psychometric properties of the short version of COPSOQ II Brazil. Rev Saúde Pública. 2021;55:69. (CC-BY, acesso aberto)",
  dominios: DOMINIOS_COPSOQ_CURTA_BR,
  perguntas: PERGUNTAS_COPSOQ_CURTA_BR,
  criadoEm: new Date().toISOString(),
};

// ============================================
// QUESTIONÁRIO — VERSÃO MÉDIA (PORTUGAL) — CORRIGIDA
// ============================================
// COPSOQ II — Versão Média (Kristensen T., 2001). Tradução e adaptação
// portuguesa: Silva C, et al. Manual de COPSOQ II — Versão Portuguesa
// (2013), COPSOQ International Network.
// Fonte primária consultada e usada para validar esta estrutura:
// https://www.copsoq-network.org/assets/Uploads/COPSOQ-Manual-Portugal2013.pdf
//
// ATUALIZAÇÃO (correção de conformidade metodológica): o agrupamento de
// domínios/subescalas e a regra de inversão abaixo foram realinhados à
// secção "Versão Média com designação das subescalas" do manual oficial:
//   - 76 itens organizados em 29 subescalas, dentro de 8 domínios oficiais
//     (Exigências Laborais / Organização do Trabalho e Conteúdo / Relações
//     Sociais e Liderança / Valores no Local de Trabalho / Interface
//     Trabalho-Indivíduo / Personalidade / Saúde e Bem-Estar /
//     Comportamentos Ofensivos).
//   - Regra de inversão: SOMENTE os itens 42 e 45 são matematicamente
//     invertidos antes do cálculo de qualquer média — nenhum outro item.
//     ("Os únicos itens invertidos na versão média são o 42 e 45" — manual
//     oficial.) Uma versão anterior deste arquivo invertia dezenas de itens
//     adicionalmente, o que não corresponde ao método oficial de cotação.
// O texto de cada item e as escalas de resposta (ESCALA_FREQUENCIA,
// ESCALA_EXTENSAO, ESCALA_SAUDE) permanecem inalterados — já estavam
// corretos e batem com o manual, item a item.
// ============================================
export const DOMINIOS_COPSOQ_MEDIA_PT: Dominio[] = [
  {
    id: "dmpt_1",
    nome: "Exigências Laborais",
    descricao:
      "Exigências quantitativas, ritmo de trabalho, exigências cognitivas e emocionais.",
    cor: "#ef4444",
  },
  {
    id: "dmpt_2",
    nome: "Organização do Trabalho e Conteúdo",
    descricao:
      "Influência no trabalho, possibilidades de desenvolvimento, significado do trabalho e compromisso com o local de trabalho.",
    cor: "#f97316",
  },
  {
    id: "dmpt_3",
    nome: "Relações Sociais e Liderança",
    descricao:
      "Previsibilidade, transparência do papel laboral, recompensas, conflitos laborais, apoio social de colegas e superiores, e qualidade da liderança.",
    cor: "#eab308",
  },
  {
    id: "dmpt_4",
    nome: "Valores no Local de Trabalho",
    descricao:
      "Comunidade social no trabalho, confiança horizontal e vertical, justiça e respeito.",
    cor: "#3b82f6",
  },
  {
    id: "dmpt_5",
    nome: "Interface Trabalho-Indivíduo",
    descricao:
      "Satisfação no trabalho, insegurança laboral e conflito trabalho-família.",
    cor: "#22c55e",
  },
  {
    id: "dmpt_6",
    nome: "Saúde e Bem-Estar",
    descricao:
      "Saúde geral, problemas em dormir, burnout, stress e sintomas depressivos.",
    cor: "#06b6d4",
  },
  {
    id: "dmpt_7",
    nome: "Personalidade",
    descricao: "Autoeficácia.",
    cor: "#a855f7",
  },
  {
    id: "dmpt_8",
    nome: "Comportamentos Ofensivos",
    descricao: "Insultos, assédio, ameaças e violência no trabalho.",
    cor: "#ec4899",
  },
];

// Sentido de cada subescala — determina, junto com os tercis oficiais
// (2,33 e 3,66 numa escala 1-5), a direção do semáforo em GestaoPsicossocial.tsx.
// "negativo" = fator de risco (quanto maior a média, pior).
// "positivo" = fator de proteção (quanto maior a média, melhor).
export const SENTIDO_SUBESCALAS_MEDIA_PT: Record<
  string,
  "positivo" | "negativo"
> = {
  "Exigências Quantitativas": "negativo",
  "Ritmo de Trabalho": "negativo",
  "Exigências Cognitivas": "negativo",
  "Exigências Emocionais": "negativo",
  "Influência no Trabalho": "positivo",
  "Possibilidades de Desenvolvimento": "positivo",
  Previsibilidade: "positivo",
  "Transparência do Papel Laboral": "positivo",
  Recompensas: "positivo",
  "Conflitos Laborais": "negativo",
  "Apoio Social de Colegas": "positivo",
  "Apoio Social de Superiores": "positivo",
  "Qualidade da Liderança": "positivo",
  "Comunidade Social no Trabalho": "positivo",
  "Confiança Horizontal": "positivo",
  "Confiança Vertical": "positivo",
  "Justiça e Respeito": "positivo",
  "Significado do Trabalho": "positivo",
  "Compromisso com o Local de Trabalho": "positivo",
  "Satisfação no Trabalho": "positivo",
  "Insegurança Laboral": "negativo",
  "Conflito Trabalho-Família": "negativo",
  "Saúde Geral": "negativo", // escala do item 61 é Excelente→Deficitária; ver nota no PR
  "Problemas em Dormir": "negativo",
  Burnout: "negativo",
  Stress: "negativo",
  "Sintomas Depressivos": "negativo",
  Autoeficácia: "positivo",
  "Comportamentos Ofensivos": "negativo",
};

// Severidade padrão sugerida (escala 1-Trivial a 5-Crítica, a mesma da AEP)
// quando uma subescala é convertida automaticamente em Perigo dentro da AEP
// (ver psicossocialParaAep.ts). São só valores de partida — o ergonomista
// ajusta caso a caso antes de concluir a AEP.
export const SEVERIDADE_PADRAO_SUBESCALAS_MEDIA_PT: Record<string, number> = {
  "Exigências Quantitativas": 3,
  "Ritmo de Trabalho": 3,
  "Exigências Cognitivas": 2,
  "Exigências Emocionais": 3,
  "Influência no Trabalho": 2,
  "Possibilidades de Desenvolvimento": 2,
  Previsibilidade: 2,
  "Transparência do Papel Laboral": 2,
  Recompensas: 3,
  "Conflitos Laborais": 3,
  "Apoio Social de Colegas": 3,
  "Apoio Social de Superiores": 3,
  "Qualidade da Liderança": 3,
  "Comunidade Social no Trabalho": 2,
  "Confiança Horizontal": 2,
  "Confiança Vertical": 3,
  "Justiça e Respeito": 3,
  "Significado do Trabalho": 2,
  "Compromisso com o Local de Trabalho": 2,
  "Satisfação no Trabalho": 3,
  "Insegurança Laboral": 4,
  "Conflito Trabalho-Família": 3,
  "Saúde Geral": 3,
  "Problemas em Dormir": 3,
  Burnout: 4,
  Stress: 3,
  "Sintomas Depressivos": 4,
  Autoeficácia: 2,
  "Comportamentos Ofensivos": 5,
};

// Texto padrão de agravos/consequências possíveis por subescala, usado como
// ponto de partida no campo "possibleInjuries" do Perigo sugerido. Redigido
// em termos genéricos e amplamente aceitos em saúde ocupacional — não é
// conteúdo do instrumento COPSOQ em si (que continua intocado acima), é
// texto de apoio do próprio produto, sempre editável pelo ergonomista.
export const AGRAVOS_PADRAO_SUBESCALAS_MEDIA_PT: Record<string, string> = {
  "Exigências Quantitativas":
    "Fadiga, sobrecarga de trabalho, erros por pressão de tempo.",
  "Ritmo de Trabalho":
    "Fadiga física e mental, aumento do risco de acidentes por ritmo acelerado.",
  "Exigências Cognitivas":
    "Fadiga mental, dificuldade de concentração, erros operacionais.",
  "Exigências Emocionais": "Desgaste emocional, esgotamento, absenteísmo.",
  "Influência no Trabalho":
    "Desmotivação, sensação de perda de controle sobre o próprio trabalho.",
  "Possibilidades de Desenvolvimento":
    "Desmotivação, estagnação profissional, redução de engajamento.",
  Previsibilidade: "Ansiedade, insegurança quanto ao futuro no trabalho.",
  "Transparência do Papel Laboral": "Confusão de papéis, retrabalho, estresse.",
  Recompensas: "Desmotivação, ressentimento, redução de comprometimento.",
  "Conflitos Laborais": "Estresse, desgaste nas relações de trabalho.",
  "Apoio Social de Colegas":
    "Isolamento, sobrecarga individual, redução de suporte em situações críticas.",
  "Apoio Social de Superiores":
    "Insegurança, falta de orientação, aumento de erros.",
  "Qualidade da Liderança":
    "Desmotivação, desorganização, conflitos não resolvidos.",
  "Comunidade Social no Trabalho":
    "Isolamento social, clima organizacional desfavorável.",
  "Confiança Horizontal":
    "Clima de desconfiança entre colegas, comunicação prejudicada.",
  "Confiança Vertical": "Desconfiança na gestão, redução de engajamento.",
  "Justiça e Respeito": "Percepção de injustiça, ressentimento, conflitos.",
  Autoeficácia:
    "Insegurança, redução da capacidade de enfrentamento de problemas.",
  "Significado do Trabalho": "Desmotivação, alienação em relação ao trabalho.",
  "Compromisso com o Local de Trabalho":
    "Baixo engajamento, maior propensão a turnover.",
  "Satisfação no Trabalho": "Desmotivação, turnover, queda de produtividade.",
  "Insegurança Laboral":
    "Ansiedade, estresse crônico relacionado à estabilidade no emprego.",
  "Saúde Geral": "Impacto direto na saúde física e mental, absenteísmo.",
  "Conflito Trabalho-Família":
    "Desgaste na vida pessoal e familiar, estresse crônico.",
  "Problemas em Dormir": "Fadiga, redução de atenção, risco de acidentes.",
  Burnout: "Síndrome de Burnout, exaustão física e emocional, absenteísmo.",
  Stress: "Ansiedade, irritabilidade, impacto na saúde física e mental.",
  "Sintomas Depressivos":
    "Risco de transtornos depressivos, redução de produtividade e bem-estar.",
  "Comportamentos Ofensivos":
    "Trauma psicológico, afastamento, risco legal para a empresa (assédio/violência).",
};

export const PERGUNTAS_COPSOQ_MEDIA_PT: Pergunta[] = [
  // ---- Exigências Laborais (dmpt_1) ----
  criarPergunta(
    "pmpt",
    1,
    "dmpt_1",
    "Exigências Quantitativas",
    "A sua carga de trabalho acumula-se por ser mal distribuída?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    2,
    "dmpt_1",
    "Exigências Quantitativas",
    "Com que frequência não tem tempo para completar todas as tarefas do seu trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    3,
    "dmpt_1",
    "Exigências Quantitativas",
    "Precisa fazer horas-extra?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    4,
    "dmpt_1",
    "Ritmo de Trabalho",
    "Precisa trabalhar muito rapidamente?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    5,
    "dmpt_1",
    "Exigências Cognitivas",
    "O seu trabalho exige a sua atenção constante?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    6,
    "dmpt_1",
    "Exigências Cognitivas",
    "O seu trabalho requer que seja bom a propor novas ideias?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    7,
    "dmpt_1",
    "Exigências Cognitivas",
    "O seu trabalho exige que tome decisões difíceis?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    8,
    "dmpt_1",
    "Exigências Emocionais",
    "O seu trabalho exige emocionalmente de si?",
    ESCALA_FREQUENCIA
  ),

  // ---- Organização do Trabalho e Conteúdo (dmpt_2) ----
  criarPergunta(
    "pmpt",
    9,
    "dmpt_2",
    "Influência no Trabalho",
    "Tem um elevado grau de influência no seu trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    10,
    "dmpt_2",
    "Influência no Trabalho",
    "Participa na escolha das pessoas com quem trabalha?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    11,
    "dmpt_2",
    "Influência no Trabalho",
    "Pode influenciar a quantidade de trabalho que lhe compete a si?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    12,
    "dmpt_2",
    "Influência no Trabalho",
    "Tem alguma influência sobre o tipo de tarefas que faz?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    13,
    "dmpt_2",
    "Possibilidades de Desenvolvimento",
    "O seu trabalho exige que tenha iniciativa?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    14,
    "dmpt_2",
    "Possibilidades de Desenvolvimento",
    "O seu trabalho permite-lhe aprender coisas novas?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    15,
    "dmpt_2",
    "Possibilidades de Desenvolvimento",
    "O seu trabalho permite-lhe usar as suas habilidades ou perícias?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    51,
    "dmpt_2",
    "Significado do Trabalho",
    "O seu trabalho tem algum significado para si?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    52,
    "dmpt_2",
    "Significado do Trabalho",
    "Sente que o seu trabalho é importante?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    53,
    "dmpt_2",
    "Significado do Trabalho",
    "Sente-se motivado e envolvido com o seu trabalho?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    54,
    "dmpt_2",
    "Compromisso com o Local de Trabalho",
    "Gosta de falar com os outros sobre o seu local de trabalho?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    55,
    "dmpt_2",
    "Compromisso com o Local de Trabalho",
    "Sente que os problemas do seu local de trabalho são seus também?",
    ESCALA_EXTENSAO
  ),

  // ---- Relações Sociais e Liderança (dmpt_3) ----
  criarPergunta(
    "pmpt",
    16,
    "dmpt_3",
    "Previsibilidade",
    "No seu local de trabalho, é informado com antecedência sobre decisões importantes, mudanças ou planos para o futuro?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    17,
    "dmpt_3",
    "Previsibilidade",
    "Recebe toda a informação de que necessita para fazer bem o seu trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    18,
    "dmpt_3",
    "Transparência do Papel Laboral",
    "O seu trabalho apresenta objectivos claros?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    19,
    "dmpt_3",
    "Transparência do Papel Laboral",
    "Sabe exactamente quais as suas responsabilidades?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    20,
    "dmpt_3",
    "Transparência do Papel Laboral",
    "Sabe exactamente o que é esperado de si?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    21,
    "dmpt_3",
    "Recompensas",
    "O seu trabalho é reconhecido e apreciado pela gerência?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    22,
    "dmpt_3",
    "Recompensas",
    "A gerência do seu local de trabalho respeita-o?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    23,
    "dmpt_3",
    "Recompensas",
    "É tratado de forma justa no seu local de trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    24,
    "dmpt_3",
    "Conflitos Laborais",
    "Faz coisas no seu trabalho que uns concordam mas outros não?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    25,
    "dmpt_3",
    "Conflitos Laborais",
    "Por vezes tem que fazer coisas que deveriam ser feitas de outra maneira?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    26,
    "dmpt_3",
    "Conflitos Laborais",
    "Por vezes tem que fazer coisas que considera desnecessárias?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    27,
    "dmpt_3",
    "Apoio Social de Colegas",
    "Com que frequência tem ajuda e apoio dos seus colegas de trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    28,
    "dmpt_3",
    "Apoio Social de Colegas",
    "Com que frequência os seus colegas estão dispostos a ouvi-lo(a) sobre os seus problemas de trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    29,
    "dmpt_3",
    "Apoio Social de Colegas",
    "Com que frequência os seus colegas falam consigo acerca do seu desempenho laboral?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    30,
    "dmpt_3",
    "Apoio Social de Superiores",
    "Com que frequência o seu superior imediato fala consigo sobre como está a decorrer o seu trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    31,
    "dmpt_3",
    "Apoio Social de Superiores",
    "Com que frequência tem ajuda e apoio do seu superior imediato?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    32,
    "dmpt_3",
    "Apoio Social de Superiores",
    "Com que frequência é que o seu superior imediato fala consigo em relação ao seu desempenho laboral?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    36,
    "dmpt_3",
    "Qualidade da Liderança",
    "A chefia directa oferece aos indivíduos e ao grupo boas oportunidades de desenvolvimento?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    37,
    "dmpt_3",
    "Qualidade da Liderança",
    "A chefia directa dá prioridade à satisfação no trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    38,
    "dmpt_3",
    "Qualidade da Liderança",
    "A chefia directa é boa no planeamento do trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    39,
    "dmpt_3",
    "Qualidade da Liderança",
    "A chefia directa é boa a resolver conflitos?",
    ESCALA_FREQUENCIA
  ),

  // ---- Valores no Local de Trabalho (dmpt_4) ----
  criarPergunta(
    "pmpt",
    33,
    "dmpt_4",
    "Comunidade Social no Trabalho",
    "Existe um bom ambiente de trabalho entre si e os seus colegas?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    34,
    "dmpt_4",
    "Comunidade Social no Trabalho",
    "Existe uma boa cooperação entre os colegas de trabalho?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    35,
    "dmpt_4",
    "Comunidade Social no Trabalho",
    "No seu local de trabalho sente-se parte de uma comunidade?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    40,
    "dmpt_4",
    "Confiança Horizontal",
    "Os funcionários ocultam informações uns dos outros?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    41,
    "dmpt_4",
    "Confiança Horizontal",
    "Os funcionários ocultam informação à gerência?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    42,
    "dmpt_4",
    "Confiança Horizontal",
    "Os funcionários confiam uns nos outros de um modo geral?",
    ESCALA_FREQUENCIA,
    true // único item invertido nesta subescala, conforme manual oficial
  ),
  criarPergunta(
    "pmpt",
    43,
    "dmpt_4",
    "Confiança Vertical",
    "A gerência confia nos seus funcionários para fazerem o seu trabalho bem?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    44,
    "dmpt_4",
    "Confiança Vertical",
    "Confia na informação que lhe é transmitida pela gerência?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    45,
    "dmpt_4",
    "Confiança Vertical",
    "A gerência oculta informação aos seus funcionários?",
    ESCALA_FREQUENCIA,
    true // único outro item invertido, conforme manual oficial
  ),
  criarPergunta(
    "pmpt",
    46,
    "dmpt_4",
    "Justiça e Respeito",
    "Os conflitos são resolvidos de uma forma justa?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    47,
    "dmpt_4",
    "Justiça e Respeito",
    "As sugestões dos funcionários são tratadas de forma séria pela gerência?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    48,
    "dmpt_4",
    "Justiça e Respeito",
    "O trabalho é igualmente distribuído pelos funcionários?",
    ESCALA_FREQUENCIA
  ),

  // ---- Interface Trabalho-Indivíduo (dmpt_5) ----
  criarPergunta(
    "pmpt",
    56,
    "dmpt_5",
    "Satisfação no Trabalho",
    "Quão satisfeito está com as suas perspectivas de trabalho?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    57,
    "dmpt_5",
    "Satisfação no Trabalho",
    "Quão satisfeito está com as condições físicas do seu local de trabalho?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    58,
    "dmpt_5",
    "Satisfação no Trabalho",
    "Quão satisfeito está com a forma como as suas capacidades são utilizadas?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    59,
    "dmpt_5",
    "Satisfação no Trabalho",
    "Quão satisfeito está com o seu trabalho de uma forma global?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    60,
    "dmpt_5",
    "Insegurança Laboral",
    "Sente-se preocupado em ficar desempregado?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    62,
    "dmpt_5",
    "Conflito Trabalho-Família",
    "Sente que o seu trabalho lhe exige muita energia que acaba por afectar a sua vida privada negativamente?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    63,
    "dmpt_5",
    "Conflito Trabalho-Família",
    "Sente que o seu trabalho lhe exige muito tempo que acaba por afectar a sua vida privada negativamente?",
    ESCALA_EXTENSAO
  ),
  criarPergunta(
    "pmpt",
    64,
    "dmpt_5",
    "Conflito Trabalho-Família",
    "A sua família e os seus amigos dizem-lhe que trabalha demais?",
    ESCALA_EXTENSAO
  ),

  // ---- Saúde e Bem-Estar (dmpt_6) ----
  criarPergunta(
    "pmpt",
    61,
    "dmpt_6",
    "Saúde Geral",
    "Em geral, sente que a sua saúde é:",
    ESCALA_SAUDE
  ),
  criarPergunta(
    "pmpt",
    65,
    "dmpt_6",
    "Problemas em Dormir",
    "Teve dificuldade em adormecer?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    66,
    "dmpt_6",
    "Problemas em Dormir",
    "Acordou várias vezes durante a noite e depois não conseguia adormecer novamente?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    67,
    "dmpt_6",
    "Burnout",
    "Sentiu-se fisicamente exausto?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    68,
    "dmpt_6",
    "Burnout",
    "Sentiu-se emocionalmente exausto?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    69,
    "dmpt_6",
    "Stress",
    "Sentiu-se irritado?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    70,
    "dmpt_6",
    "Stress",
    "Sentiu-se ansioso?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    71,
    "dmpt_6",
    "Sintomas Depressivos",
    "Sentiu-se triste?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    72,
    "dmpt_6",
    "Sintomas Depressivos",
    "Sentiu falta de interesse por coisas quotidianas?",
    ESCALA_FREQUENCIA
  ),

  // ---- Personalidade (dmpt_7) ----
  criarPergunta(
    "pmpt",
    49,
    "dmpt_7",
    "Autoeficácia",
    "Sou sempre capaz de resolver problemas, se tentar o suficiente.",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    50,
    "dmpt_7",
    "Autoeficácia",
    "É-me fácil seguir os meus planos e atingir os meus objectivos.",
    ESCALA_FREQUENCIA
  ),

  // ---- Comportamentos Ofensivos (dmpt_8) ----
  criarPergunta(
    "pmpt",
    73,
    "dmpt_8",
    "Comportamentos Ofensivos",
    "Tem sido alvo de insultos ou provocações verbais?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    74,
    "dmpt_8",
    "Comportamentos Ofensivos",
    "Tem sido exposto a assédio sexual indesejado?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    75,
    "dmpt_8",
    "Comportamentos Ofensivos",
    "Tem sido exposto a ameaças de violência?",
    ESCALA_FREQUENCIA
  ),
  criarPergunta(
    "pmpt",
    76,
    "dmpt_8",
    "Comportamentos Ofensivos",
    "Tem sido exposto a violência física?",
    ESCALA_FREQUENCIA
  ),
];

export const QUESTIONARIO_COPSOQ_MEDIA_PT: Questionario = {
  id: "questao_copsoq_media_pt",
  nome: "COPSOQ II — Versão Média",
  versao:
    "76 itens — adaptação portuguesa, 8 domínios / 29 subescalas oficiais",
  descricao:
    "Tradução e adaptação portuguesa (Silva C. et al., 2011/2013) do instrumento original de Kristensen (2001), com 76 itens organizados nos 8 domínios e 29 subescalas oficiais do manual. Cotação: apenas os itens 42 e 45 são invertidos; classificação de risco pelos tercis oficiais (2,33 e 3,66, numa escala 1-5).",
  fonte:
    "Kristensen TS. Copenhagen Psychosocial Questionnaire (COPSOQ II). Silva C, et al. Manual COPSOQ II — Versão Portuguesa (2013), COPSOQ International Network. Disponível em: https://www.copsoq-network.org/assets/Uploads/COPSOQ-Manual-Portugal2013.pdf",
  dominios: DOMINIOS_COPSOQ_MEDIA_PT,
  perguntas: PERGUNTAS_COPSOQ_MEDIA_PT,
  criadoEm: new Date().toISOString(),
};

// ============================================
// QUESTIONÁRIO — HSE MANAGEMENT STANDARDS INDICATOR TOOL (REINO UNIDO)
// Desenvolvido pela Health and Safety Executive (HSE), órgão do governo
// britânico. 35 itens, 7 domínios (Demand, Control, Manager Support, Peer
// Support, Relationships, Role, Change). Material de Crown Copyright,
// distribuído gratuitamente pelo HSE para uso organizacional em avaliação
// de riscos psicossociais — mesma finalidade desta plataforma.
//
// IMPORTANTE: os itens permanecem no idioma original (inglês). Não existe,
// até onde foi possível confirmar, uma tradução brasileira oficialmente
// validada deste instrumento (diferente do COPSOQ, que tem versões PT-BR
// validadas e citadas nesta mesma base). Traduzir por conta própria
// invalidaria psicometricamente o instrumento — por isso o texto original
// foi preservado, seguindo a mesma regra já aplicada aos questionários
// COPSOQ nesta base: nunca parafrasear conteúdo de instrumento validado.
//
// Fonte: Health and Safety Executive. HSE Management Standards Indicator
// Tool. Disponível em: https://www.hse.gov.uk/stress/standards/downloads.htm
// (Crown Copyright — uso livre para fins de avaliação organizacional).
// ============================================

const ESCALA_FREQUENCIA_EN = [
  "Never",
  "Seldom",
  "Sometimes",
  "Often",
  "Always",
];
const ESCALA_CONCORDANCIA_EN = [
  "Strongly disagree",
  "Disagree",
  "Neutral",
  "Agree",
  "Strongly agree",
];

export const DOMINIOS_HSE_MSIT: Dominio[] = [
  {
    id: "hse_demand",
    nome: "Demand",
    descricao: "Carga de trabalho, padrão de trabalho e ambiente de trabalho",
    cor: "#ef4444",
  },
  {
    id: "hse_control",
    nome: "Control",
    descricao: "Autonomia sobre como o trabalho é realizado",
    cor: "#f97316",
  },
  {
    id: "hse_manager_support",
    nome: "Manager Support",
    descricao: "Encorajamento, patrocínio e recursos oferecidos pela chefia",
    cor: "#eab308",
  },
  {
    id: "hse_peer_support",
    nome: "Peer Support",
    descricao: "Encorajamento e recursos oferecidos pelos colegas",
    cor: "#a3e635",
  },
  {
    id: "hse_relationships",
    nome: "Relationships",
    descricao:
      "Promoção de trabalho positivo para evitar conflito e lidar com comportamento inaceitável",
    cor: "#22c55e",
  },
  {
    id: "hse_role",
    nome: "Role",
    descricao:
      "Clareza sobre o papel no trabalho e ausência de conflito de papéis",
    cor: "#3b82f6",
  },
  {
    id: "hse_change",
    nome: "Change",
    descricao: "Como mudanças organizacionais são geridas e comunicadas",
    cor: "#8b5cf6",
  },
];

// Mapeamento pergunta → domínio confirmado via HSE User Manual e literatura
// acadêmica (Oxford Academic, Occupational Medicine): Manager Support = 5
// itens, Peer Support = 4 itens. A polaridade (invertida ou não) segue
// exatamente a chave de pontuação oficial do HSE (colunas "1 2 3 4 5" vs
// "5 4 3 2 1" impressas no próprio instrumento).
export const PERGUNTAS_HSE_MSIT: Pergunta[] = [
  criarPergunta(
    "phse",
    1,
    "hse_role",
    "Role",
    "I am clear what is expected of me at work",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    2,
    "hse_control",
    "Control",
    "I can decide when to take a break",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    3,
    "hse_demand",
    "Demand",
    "Different groups at work demand things from me that are hard to combine",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    4,
    "hse_role",
    "Role",
    "I know how to go about getting my job done",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    5,
    "hse_relationships",
    "Relationships",
    "I am subject to personal harassment in the form of unkind words or behaviour",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    6,
    "hse_demand",
    "Demand",
    "I have unachievable deadlines",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    7,
    "hse_peer_support",
    "Peer Support",
    "If work gets difficult, my colleagues will help me",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    8,
    "hse_manager_support",
    "Manager Support",
    "I am given supportive feedback on the work I do",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    9,
    "hse_demand",
    "Demand",
    "I have to work very intensively",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    10,
    "hse_control",
    "Control",
    "I have a say in my own work speed",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    11,
    "hse_role",
    "Role",
    "I am clear what my duties and responsibilities are",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    12,
    "hse_demand",
    "Demand",
    "I have to neglect some tasks because I have too much to do",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    13,
    "hse_role",
    "Role",
    "I am clear about the goals and objectives for my department",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    14,
    "hse_relationships",
    "Relationships",
    "There is friction or anger between colleagues",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    15,
    "hse_control",
    "Control",
    "I have a choice in deciding how I do my work",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    16,
    "hse_demand",
    "Demand",
    "I am unable to take sufficient breaks",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    17,
    "hse_role",
    "Role",
    "I understand how my work fits into the overall aim of the organisation",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    18,
    "hse_demand",
    "Demand",
    "I am pressured to work long hours",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    19,
    "hse_control",
    "Control",
    "I have a choice in deciding what I do at work",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    20,
    "hse_demand",
    "Demand",
    "I have to work very fast",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    21,
    "hse_relationships",
    "Relationships",
    "I am subject to bullying at work",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    22,
    "hse_demand",
    "Demand",
    "I have unrealistic time pressures",
    ESCALA_FREQUENCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    23,
    "hse_manager_support",
    "Manager Support",
    "I can rely on my line manager to help me out with a work problem",
    ESCALA_FREQUENCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    24,
    "hse_peer_support",
    "Peer Support",
    "I get help and support I need from colleagues",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    25,
    "hse_control",
    "Control",
    "I have some say over the way I work",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    26,
    "hse_change",
    "Change",
    "I have sufficient opportunities to question managers about change at work",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    27,
    "hse_peer_support",
    "Peer Support",
    "I receive the respect at work I deserve from my colleagues",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    28,
    "hse_change",
    "Change",
    "Staff are always consulted about change at work",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    29,
    "hse_manager_support",
    "Manager Support",
    "I can talk to my line manager about something that has upset or annoyed me about work",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    30,
    "hse_control",
    "Control",
    "My working time can be flexible",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    31,
    "hse_peer_support",
    "Peer Support",
    "My colleagues are willing to listen to my work-related problems",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    32,
    "hse_change",
    "Change",
    "When changes are made at work, I am clear how they will work out in practice",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    33,
    "hse_manager_support",
    "Manager Support",
    "I am supported through emotionally demanding work",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
  criarPergunta(
    "phse",
    34,
    "hse_relationships",
    "Relationships",
    "Relationships at work are strained",
    ESCALA_CONCORDANCIA_EN,
    false
  ),
  criarPergunta(
    "phse",
    35,
    "hse_manager_support",
    "Manager Support",
    "My line manager encourages me at work",
    ESCALA_CONCORDANCIA_EN,
    true
  ),
];

export const QUESTIONARIO_HSE_MSIT: Questionario = {
  id: "questionario_hse_msit",
  nome: "HSE Management Standards Indicator Tool",
  versao: "35 itens — 7 domínios (Reino Unido, texto original em inglês)",
  descricao:
    "Instrumento desenvolvido pela Health and Safety Executive (HSE) do Reino Unido para avaliação de riscos psicossociais no trabalho. Organiza-se em 7 domínios: Demand, Control, Manager Support, Peer Support, Relationships, Role e Change. Texto mantido no idioma original por não haver tradução brasileira oficialmente validada até o momento.",
  fonte:
    "Health and Safety Executive (HSE). HSE Management Standards Indicator Tool. Crown Copyright. Disponível em: https://www.hse.gov.uk/stress/standards/downloads.htm",
  dominios: DOMINIOS_HSE_MSIT,
  perguntas: PERGUNTAS_HSE_MSIT,
  criadoEm: new Date().toISOString(),
};

// ============================================
// LISTA DE QUESTIONÁRIOS DISPONÍVEIS NA PLATAFORMA
// ============================================
export const QUESTIONARIOS_DISPONIVEIS: Questionario[] = [
  QUESTIONARIO_COPSOQ_CURTA_BR,
  QUESTIONARIO_COPSOQ_MEDIA_PT,
  QUESTIONARIO_COPSOQ_II,
  QUESTIONARIO_HSE_MSIT,
];

// ---- Biblioteca de Ações Recomendadas ----
export const BIBLIOTECA_ACOES: AcaoBiblioteca[] = [
  {
    id: "acao_1",
    titulo: "Implementar Pausa Estruturada",
    descricao: "Estabelecer pausas regulares de 10 minutos a cada 2 horas",
    dominiosAplicaveis: ["dom_1", "dom_6"],
    tipoIntervencao: "organizacional",
    esforcoImplementacao: "medio",
    recursosNecessarios: "Comunicação interna, ajuste de processos",
    efetividadeEstimada: "alta",
  },
  {
    id: "acao_2",
    titulo: "Círculo de Diálogo com Trabalhadores",
    descricao:
      "Criar espaço permanente de escuta e participação sobre organização do trabalho",
    dominiosAplicaveis: ["dom_2", "dom_3"],
    tipoIntervencao: "coletiva",
    esforcoImplementacao: "baixo",
    recursosNecessarios: "Agendamento de reuniões, facilitador",
    efetividadeEstimada: "media",
  },
  {
    id: "acao_3",
    titulo: "Programa de Flexibilidade de Horários",
    descricao:
      "Permitir arranjos de trabalho que permitam melhor conciliação trabalho-vida",
    dominiosAplicaveis: ["dom_4"],
    tipoIntervencao: "organizacional",
    esforcoImplementacao: "alto",
    recursosNecessarios: "Sistema de agendamento, reconfiguração de processos",
    efetividadeEstimada: "alta",
  },
  {
    id: "acao_4",
    titulo: "Treinamento de Lideranças em Comunicação",
    descricao:
      "Capacitar líderes a comunicarem com clareza e escutarem ativamente",
    dominiosAplicaveis: ["dom_2", "dom_3", "dom_5"],
    tipoIntervencao: "coletiva",
    esforcoImplementacao: "medio",
    recursosNecessarios: "Consultor de treinamento, 16h de capacitação",
    efetividadeEstimada: "media",
  },
  {
    id: "acao_5",
    titulo: "Protocolo de Denúncia de Assédio",
    descricao:
      "Implementar canal claro e protegido para denúncias de assédio moral/discriminação",
    dominiosAplicaveis: ["dom_8"],
    tipoIntervencao: "organizacional",
    esforcoImplementacao: "medio",
    recursosNecessarios:
      "Sistema de denúncia, treinamento de investigadores, conformidade legal",
    efetividadeEstimada: "alta",
  },
  {
    id: "acao_6",
    titulo: "Programa de Desenvolvimento Individual",
    descricao:
      "Criar plano de carreira transparente para cada colaborador com metas e prazos",
    dominiosAplicaveis: ["dom_7"],
    tipoIntervencao: "individual",
    esforcoImplementacao: "alto",
    recursosNecessarios: "Gestor de talentos, sistema de gestão de carreira",
    efetividadeEstimada: "media",
  },
  {
    id: "acao_7",
    titulo: "Ginástica Laboral Adaptada",
    descricao:
      "Programa de exercícios no local de trabalho para alívio de tensão e fadiga",
    dominiosAplicaveis: ["dom_1", "dom_6"],
    tipoIntervencao: "coletiva",
    esforcoImplementacao: "baixo",
    recursosNecessarios: "Profissional de educação física, espaço disponível",
    efetividadeEstimada: "baixa",
  },
  {
    id: "acao_8",
    titulo: "Reavaliação de Redistribuição de Tarefas",
    descricao:
      "Analisar e otimizar distribuição de tarefas conforme competência e capacidade",
    dominiosAplicaveis: ["dom_1", "dom_2", "dom_4"],
    tipoIntervencao: "organizacional",
    esforcoImplementacao: "media",
    recursosNecessarios: "Análise de processos, mapeamento de competências",
    efetividadeEstimada: "alta",
  },
];

// ============================================
// FUNÇÕES HELPER
// ============================================

/**
 * Calcular escore de um domínio a partir de respostas
 * (Simplificado: média das respostas ajustada por peso)
 */
export function calcularScoreDominio(
  respostas: Map<string, number>,
  dominioId: string
): number {
  const perguntasDomin = PERGUNTAS_COPSOQ.filter(
    (p) => p.dominioId === dominioId
  );
  if (perguntasDomin.length === 0) return 0;

  let soma = 0;
  let contagem = 0;
  for (const pergunta of perguntasDomin) {
    const resposta = respostas.get(pergunta.id);
    if (resposta !== undefined && resposta !== null) {
      let valorAjustado = resposta;
      if (pergunta.pontuacaoAzul && pergunta.pontuacaoAzul < 0) {
        // Inverter: 1→5, 2→4, 3→3, 4→2, 5→1
        valorAjustado = 6 - resposta;
      }
      soma += valorAjustado;
      contagem++;
    }
  }

  if (contagem === 0) return 0;
  const media = soma / contagem;
  // Normalizar para 0-100
  return Math.round(((media - 1) / 4) * 100);
}

/**
 * Classificar nível de risco baseado em escore
 */
export function classificarNivelRisco(
  escore: number
): "verde" | "amarela" | "laranja" | "vermelho" {
  if (escore <= 25) return "verde";
  if (escore <= 50) return "amarela";
  if (escore <= 75) return "laranja";
  return "vermelho";
}

/**
 * Criar ação de biblioteca como nova ação de plano
 */
export function criarAcaoDoPlano(
  acaoBib: AcaoBiblioteca,
  planejamentoId: string,
  dominioId: string
) {
  return {
    id: `acao_${Date.now()}`,
    planejamentoId,
    dominioId,
    dominioNome: DOMINIOS_COPSOQ.find((d) => d.id === dominioId)?.nome || "",
    titulo: acaoBib.titulo,
    descricao: acaoBib.descricao,
    responsavel: "",
    prazo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    status: "pendente" as const,
    prioridade: "media" as const,
    dataUltimaAtualizacao: new Date().toISOString(),
    historico: [
      {
        id: `evento_${Date.now()}`,
        data: new Date().toISOString(),
        tipo: "criacao" as const,
        usuario: "Sistema",
        descricao: "Ação criada automaticamente a partir da Biblioteca",
      },
    ],
  };
}

/**
 * Calcular status efetivo de uma ação (se passou do prazo, marcar como atrasada)
 */
export function calcularStatusEfetivoAcao(acao: {
  status: string;
  prazo: string;
}): string {
  if (acao.status === "concluido") return "concluido";
  const hoje = new Date().toISOString().split("T")[0];
  if (acao.prazo < hoje) return "atrasado";
  return acao.status;
}
