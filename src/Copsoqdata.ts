// @ts-nocheck — arquivo antigo, não é usado por nenhuma tela (substituído por Gestaopsicossocialdata.ts)
// ==========================================================================
// BANCO DE DADOS COPSOQ II — Copenhagen Psychosocial Questionnaire
// ==========================================================================
// Estrutura dos 8 domínios do COPSOQ II (versão média), cada um decomposto
// em suas dimensões oficiais. Por viabilidade de implementação em um único
// módulo corporativo, cada dimensão é representada aqui por 1 pergunta
// Likert de 5 pontos representativa do construto (em vez do conjunto
// completo de ~3-7 itens por dimensão do instrumento acadêmico original).
// Isso é suficiente para gestão corporativa de risco psicossocial e
// mantém a estrutura pronta para, no futuro, expandir cada dimensão para
// o conjunto completo de itens sem qualquer mudança de arquitetura —
// basta adicionar mais Perguntas com o mesmo `dominioId`.
// ==========================================================================

import type { Dominio, Pergunta, OpcaoResposta, Questionario } from "./Gestaopsicossocialtypes";

const ESCALA_FREQUENCIA: OpcaoResposta[] = [
  { id: "nunca", label: "Nunca/Quase nunca", valor: 0 },
  { id: "raramente", label: "Raramente", valor: 25 },
  { id: "as_vezes", label: "Às vezes", valor: 50 },
  { id: "frequentemente", label: "Frequentemente", valor: 75 },
  { id: "sempre", label: "Sempre", valor: 100 },
];

const ESCALA_CONCORDANCIA: OpcaoResposta[] = [
  { id: "discordo_totalmente", label: "Discordo totalmente", valor: 0 },
  { id: "discordo", label: "Discordo", valor: 25 },
  { id: "neutro", label: "Não concordo nem discordo", valor: 50 },
  { id: "concordo", label: "Concordo", valor: 75 },
  { id: "concordo_totalmente", label: "Concordo totalmente", valor: 100 },
];

const ESCALA_SATISFACAO: OpcaoResposta[] = [
  { id: "muito_insatisfeito", label: "Muito insatisfeito(a)", valor: 0 },
  { id: "insatisfeito", label: "Insatisfeito(a)", valor: 25 },
  { id: "indiferente", label: "Indiferente", valor: 50 },
  { id: "satisfeito", label: "Satisfeito(a)", valor: 75 },
  { id: "muito_satisfeito", label: "Muito satisfeito(a)", valor: 100 },
];

let contadorPergunta = 0;
const p = (
  dominioId: string,
  texto: string,
  escala: OpcaoResposta[] = ESCALA_FREQUENCIA,
  invertida = false
): Pergunta => {
  contadorPergunta += 1;
  return {
    id: `copsoq_p${contadorPergunta}`,
    dominioId,
    texto,
    tipo: "likert",
    obrigatoria: true,
    opcoes: escala,
    invertida,
  };
};

// ==========================================================================
// PERGUNTAS POR DOMÍNIO
// ==========================================================================

export const PERGUNTAS_EXIGENCIAS_LABORAIS: Pergunta[] = [
  p("dom_exigencias_laborais", "Com que frequência você não consegue acompanhar o volume de trabalho?"),
  p("dom_exigencias_laborais", "Com que frequência seu trabalho exige que você tome decisões rápidas?"),
  p("dom_exigencias_laborais", "Com que frequência seu trabalho exige memorizar muitas informações?"),
  p("dom_exigencias_laborais", "Seu trabalho exige que você esconda suas emoções diante de clientes/colegas?"),
  p("dom_exigencias_laborais", "Com que frequência seu trabalho é emocionalmente desgastante?"),
];

export const PERGUNTAS_ORGANIZACAO_TRABALHO: Pergunta[] = [
  p("dom_organizacao_trabalho", "Você tem influência sobre a quantidade de trabalho atribuída a você?", ESCALA_CONCORDANCIA, true),
  p("dom_organizacao_trabalho", "Seu trabalho oferece oportunidades de desenvolver novas habilidades?", ESCALA_CONCORDANCIA, true),
  p("dom_organizacao_trabalho", "Suas tarefas de trabalho variam de forma satisfatória?", ESCALA_CONCORDANCIA, true),
  p("dom_organizacao_trabalho", "Seu trabalho tem sentido/propósito para você?", ESCALA_CONCORDANCIA, true),
  p("dom_organizacao_trabalho", "Você recomendaria esta empresa como um bom lugar para trabalhar?", ESCALA_CONCORDANCIA, true),
];

export const PERGUNTAS_RELACOES_SOCIAIS: Pergunta[] = [
  p("dom_relacoes_sociais", "Você recebe informações necessárias com antecedência suficiente?", ESCALA_CONCORDANCIA, true),
  p("dom_relacoes_sociais", "Seu esforço no trabalho é reconhecido pela gestão?", ESCALA_CONCORDANCIA, true),
  p("dom_relacoes_sociais", "Seu trabalho tem exigências contraditórias ou incompatíveis entre si?"),
  p("dom_relacoes_sociais", "Sua liderança direta planeja bem o trabalho da equipe?", ESCALA_CONCORDANCIA, true),
  p("dom_relacoes_sociais", "Você recebe apoio da sua liderança quando precisa?", ESCALA_CONCORDANCIA, true),
  p("dom_relacoes_sociais", "Você recebe apoio dos seus colegas quando precisa?", ESCALA_CONCORDANCIA, true),
  p("dom_relacoes_sociais", "Existe um bom espírito de equipe no seu setor?", ESCALA_CONCORDANCIA, true),
];

export const PERGUNTAS_INTERFACE_TRABALHO_INDIVIDUO: Pergunta[] = [
  p("dom_interface_trabalho_individuo", "Você está preocupado(a) em perder o emprego?"),
  p("dom_interface_trabalho_individuo", "Você está preocupado(a) com mudanças indesejadas nas suas condições de trabalho?"),
  p("dom_interface_trabalho_individuo", "De forma geral, qual seu nível de satisfação com o trabalho atual?", ESCALA_SATISFACAO, true),
  p("dom_interface_trabalho_individuo", "As exigências do trabalho interferem na sua vida familiar/pessoal?"),
];

export const PERGUNTAS_VALORES: Pergunta[] = [
  p("dom_valores", "Os colegas de trabalho, em geral, confiam uns nos outros?", ESCALA_CONCORDANCIA, true),
  p("dom_valores", "A gestão confia nos trabalhadores para fazer bem o trabalho?", ESCALA_CONCORDANCIA, true),
  p("dom_valores", "Os conflitos são resolvidos de forma justa no seu setor?", ESCALA_CONCORDANCIA, true),
  p("dom_valores", "Você é tratado(a) com respeito pela liderança?", ESCALA_CONCORDANCIA, true),
];

export const PERGUNTAS_SAUDE: Pergunta[] = [
  p("dom_saude", "Como você avalia seu estado de saúde geral, de modo geral?", ESCALA_SATISFACAO, true),
  p("dom_saude", "Com que frequência você se sente esgotado(a) emocionalmente pelo trabalho?"),
  p("dom_saude", "Com que frequência você se sente estressado(a)?"),
  p("dom_saude", "Com que frequência você tem dificuldade para dormir por causa de preocupações com o trabalho?"),
  p("dom_saude", "Com que frequência você se sente triste ou desanimado(a) sem motivo aparente?"),
];

export const PERGUNTAS_PERSONALIDADE: Pergunta[] = [
  p("dom_personalidade", "Quando surge um problema no trabalho, você geralmente consegue resolvê-lo sozinho(a)?", ESCALA_CONCORDANCIA, true),
  p("dom_personalidade", "Você se sente capaz de lidar com situações inesperadas no trabalho?", ESCALA_CONCORDANCIA, true),
];

export const PERGUNTAS_COMPORTAMENTOS_OFENSIVOS: Pergunta[] = [
  p("dom_comportamentos_ofensivos", "Nos últimos 12 meses, você foi alvo de assédio moral no trabalho?"),
  p("dom_comportamentos_ofensivos", "Nos últimos 12 meses, você foi alvo de assédio sexual no trabalho?"),
  p("dom_comportamentos_ofensivos", "Nos últimos 12 meses, você sofreu ameaça de violência física no trabalho?"),
  p("dom_comportamentos_ofensivos", "Nos últimos 12 meses, você se sentiu discriminado(a) no trabalho?"),
];

export const TODAS_PERGUNTAS_COPSOQ: Pergunta[] = [
  ...PERGUNTAS_EXIGENCIAS_LABORAIS,
  ...PERGUNTAS_ORGANIZACAO_TRABALHO,
  ...PERGUNTAS_RELACOES_SOCIAIS,
  ...PERGUNTAS_INTERFACE_TRABALHO_INDIVIDUO,
  ...PERGUNTAS_VALORES,
  ...PERGUNTAS_SAUDE,
  ...PERGUNTAS_PERSONALIDADE,
  ...PERGUNTAS_COMPORTAMENTOS_OFENSIVOS,
];

// ==========================================================================
// DOMÍNIOS (faixas de classificação são cortes genéricos de visualização;
// recomenda-se calibrar com tabela normativa oficial quando disponível)
// ==========================================================================
export const DOMINIOS_COPSOQ: Dominio[] = [
  {
    id: "dom_exigencias_laborais",
    nome: "Exigências Laborais",
    descricao: "Exigências quantitativas, ritmo de trabalho, exigências cognitivas e emocionais.",
    perguntasIds: PERGUNTAS_EXIGENCIAS_LABORAIS.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_pior",
    faixaBaixo: 30,
    faixaModerado: 50,
    faixaAlto: 70,
    faixaMuitoAlto: 85,
  },
  {
    id: "dom_organizacao_trabalho",
    nome: "Organização do Trabalho e Conteúdo",
    descricao: "Influência, possibilidades de desenvolvimento, variação, significado e compromisso com o trabalho.",
    perguntasIds: PERGUNTAS_ORGANIZACAO_TRABALHO.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_melhor",
    faixaBaixo: 30,
    faixaModerado: 50,
    faixaAlto: 70,
    faixaMuitoAlto: 85,
  },
  {
    id: "dom_relacoes_sociais",
    nome: "Relações Sociais e Liderança",
    descricao: "Previsibilidade, reconhecimento, clareza/conflito de papel, liderança e apoio social.",
    perguntasIds: PERGUNTAS_RELACOES_SOCIAIS.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_melhor",
    faixaBaixo: 30,
    faixaModerado: 50,
    faixaAlto: 70,
    faixaMuitoAlto: 85,
  },
  {
    id: "dom_interface_trabalho_individuo",
    nome: "Interface Trabalho-Indivíduo",
    descricao: "Insegurança laboral, satisfação no trabalho e conflito trabalho-família.",
    perguntasIds: PERGUNTAS_INTERFACE_TRABALHO_INDIVIDUO.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_pior",
    faixaBaixo: 30,
    faixaModerado: 50,
    faixaAlto: 70,
    faixaMuitoAlto: 85,
  },
  {
    id: "dom_valores",
    nome: "Valores no Local de Trabalho",
    descricao: "Confiança horizontal e vertical, justiça e respeito.",
    perguntasIds: PERGUNTAS_VALORES.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_melhor",
    faixaBaixo: 30,
    faixaModerado: 50,
    faixaAlto: 70,
    faixaMuitoAlto: 85,
  },
  {
    id: "dom_saude",
    nome: "Saúde e Bem-Estar",
    descricao: "Saúde geral, burnout, estresse, sono e sintomas depressivos.",
    perguntasIds: PERGUNTAS_SAUDE.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_pior",
    faixaBaixo: 30,
    faixaModerado: 50,
    faixaAlto: 70,
    faixaMuitoAlto: 85,
  },
  {
    id: "dom_personalidade",
    nome: "Personalidade",
    descricao: "Autoeficácia e senso de domínio diante de situações de trabalho.",
    perguntasIds: PERGUNTAS_PERSONALIDADE.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_melhor",
    faixaBaixo: 30,
    faixaModerado: 50,
    faixaAlto: 70,
    faixaMuitoAlto: 85,
  },
  {
    id: "dom_comportamentos_ofensivos",
    nome: "Comportamentos Ofensivos",
    descricao: "Exposição a assédio moral, assédio sexual, violência física e discriminação.",
    perguntasIds: PERGUNTAS_COMPORTAMENTOS_OFENSIVOS.map((q) => q.id),
    peso: 1,
    metodoCalculo: "media_simples",
    orientacao: "maior_pior",
    faixaBaixo: 5,
    faixaModerado: 15,
    faixaAlto: 30,
    faixaMuitoAlto: 50,
  },
];

export const getDominioCopsoqById = (id: string): Dominio | undefined =>
  DOMINIOS_COPSOQ.find((d) => d.id === id);

export const getPerguntaCopsoqById = (id: string): Pergunta | undefined =>
  TODAS_PERGUNTAS_COPSOQ.find((q) => q.id === id);

export const getPerguntasDoDominio = (dominioId: string): Pergunta[] =>
  TODAS_PERGUNTAS_COPSOQ.filter((q) => q.dominioId === dominioId);

// ==========================================================================
// QUESTIONÁRIOS PRÉ-CONFIGURADOS
// ==========================================================================
export const QUESTIONARIO_COPSOQ_II: Questionario = {
  id: "quest_copsoq_ii",
  nome: "COPSOQ II — Versão Corporativa",
  origem: "copsoq_ii",
  descricao:
    "Questionário Psicossocial de Copenhague, versão II, com os 8 domínios oficiais adaptados para gestão corporativa de risco psicossocial conforme NR-01.",
  dominiosIds: DOMINIOS_COPSOQ.map((d) => d.id),
  perguntasAvulsasIds: [],
  ativo: true,
};

export const QUESTIONARIOS_PADRAO: Questionario[] = [QUESTIONARIO_COPSOQ_II];
