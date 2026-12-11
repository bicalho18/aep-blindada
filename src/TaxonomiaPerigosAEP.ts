import { MacroAreaId } from "./Macroareas";
import { Nota1a5 } from "./matrizRiscoAEP";

// ==========================================================================
// TAXONOMIA DE PERIGOS ERGONÔMICOS — vocabulário fechado
//
// Lista fechada dos perigos ergonômicos reconhecidos. Substitui o campo de
// texto livre onde o ergonomista digitava o nome do perigo.
//
// POR QUE FECHAR O VOCABULÁRIO
// Nome de perigo digitado livremente produz inventário não agregável: o mesmo
// perigo aparece com cinco redações diferentes entre cargos, e não há como
// somar, comparar ou priorizar. Fechando o nome e mantendo a FONTE GERADORA
// livre, o sistema padroniza a forma e obriga a variação do conteúdo — que é
// exatamente onde a especificidade tem valor técnico.
//
// REGRAS DE USO
//   1. Nenhum perigo é lançado no inventário com denominação estranha a esta
//      lista.
//   2. Quando a AEP identificar condição sem correspondência, a taxonomia é
//      formalmente ampliada, com registro da inclusão e da fundamentação, e a
//      nova entrada passa a valer para todas as avaliações subsequentes.
//   3. Nome de domínio ou de subescala de instrumento (COPSOQ) NUNCA é
//      perigo. O que se lança é o perigo nominado desta lista, com fonte
//      geradora própria da situação avaliada.
//
// ⚠️ SOBRE AS SEVERIDADES-ÂNCORA
// A severidade-âncora é a severidade padrão de cada perigo, que o ergonomista
// pode ELEVAR mediante justificativa técnica, NUNCA REDUZIR. Os valores aqui
// são padrões de partida, derivados da leitura ergonômica da escala de
// severidade (LER/DORT inicial → 3; hérnia com radiculopatia ou transtorno
// mental com afastamento → 4; incapacidade permanente → 5). Devem ser
// revisados e homologados pelo responsável técnico de cada organização antes
// do uso em documento oficial — não são valor normativo.
//
// ⚠️ SOBRE OS POSSÍVEIS DANOS
// Registrados EM DESCRIÇÃO, SEM CID. O lançamento de CID no campo de possíveis
// danos do inventário de riscos é vedado: o inventário registra o dano
// possível em descrição, como exige a alínea "d" do subitem 1.5.7.3.2 da NR-1,
// e não diagnóstico. Diagnóstico e nexo causal são competência médica.
// ==========================================================================

/** As quatro categorias do vocabulário. */
export type CategoriaTaxonomia = "OT" | "BM" | "MM" | "CA";

export interface CategoriaTaxonomiaInfo {
  id: CategoriaTaxonomia;
  nome: string;
  descricao: string;
}

export const CATEGORIAS_TAXONOMIA: Record<
  CategoriaTaxonomia,
  CategoriaTaxonomiaInfo
> = {
  OT: {
    id: "OT",
    nome: "Organização do trabalho, aspectos cognitivos e fatores psicossociais",
    descricao:
      "Ritmo e carga; jornada, turnos e trabalho noturno; pausas e recuperação; organização e conteúdo da tarefa; exigências cognitivas; autonomia e controle; papéis e responsabilidades; capacitação e suporte; exigências emocionais; interface trabalho-família e insegurança laboral; relações sociais e liderança; reconhecimento e justiça organizacional; violência e assédio. É nesta categoria que se alojam os fatores de risco psicossociais.",
  },
  BM: {
    id: "BM",
    nome: "Biomecânicos",
    descricao:
      "Posturas; movimentos repetitivos; aplicação de força; movimentação manual de materiais; alcance e espaço de trabalho; contato mecânico; vibração.",
  },
  MM: {
    id: "MM",
    nome: "Mobiliário, máquinas, equipamentos e ferramentas",
    descricao:
      "Mobiliário; arranjo físico (layout); máquinas; equipamentos e postos informatizados; ferramentas manuais; interfaces homem-máquina.",
  },
  CA: {
    id: "CA",
    nome: "Conforto ambiental",
    descricao:
      "Iluminação; ambiente térmico; ambiente acústico; vibração transmitida por piso ou estrutura.",
  },
};

export interface PerigoTaxonomia {
  /** Código padronizado, ex.: "OT-01". É o identificador estável. */
  codigo: string;
  /** Nome padronizado do perigo. Não é editável na AEP. */
  nome: string;
  categoria: CategoriaTaxonomia;
  /** Macroárea do sistema à qual este perigo se vincula. */
  macroAreaId: MacroAreaId;
  /** Severidade padrão. Pode ser ELEVADA na avaliação, nunca reduzida. */
  severidadeAncora: Nota1a5;
  /** Possíveis lesões ou agravos, em descrição, sem CID. */
  danosPossiveis: string;
  /** Dispositivo normativo de referência. */
  baseNormativa: string;
}

// ==========================================================================
// B.1 — ORGANIZAÇÃO DO TRABALHO, ASPECTOS COGNITIVOS E FATORES PSICOSSOCIAIS
// Macroárea do sistema: "organizacao" (NR-17, item 17.4)
// ==========================================================================

const PERIGOS_OT: PerigoTaxonomia[] = [
  {
    codigo: "OT-01",
    nome: "Sobrecarga quantitativa e ritmo de trabalho intenso",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Fadiga persistente; distúrbios do sono; quadro de sofrimento psíquico com necessidade de acompanhamento; erro operacional decorrente de fadiga; agravamento de quadros musculoesqueléticos por redução do tempo de recuperação.",
    baseNormativa: "NR-17, itens 17.4.1 “c” e “d”",
  },
  {
    codigo: "OT-02",
    nome: "Jornada prolongada, turnos ou trabalho noturno com recuperação insuficiente",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Distúrbio do ciclo sono-vigília; fadiga crônica; redução da capacidade de atenção e do tempo de reação; sofrimento psíquico; repercussão cardiovascular e metabólica associada ao trabalho em turnos.",
    baseNormativa: "NR-17, item 17.4.1 “c”",
  },
  {
    codigo: "OT-03",
    nome: "Pausas insuficientes para recuperação psicofisiológica",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Fadiga muscular localizada sem recuperação entre ciclos; quadro compatível com LER/DORT inicial; fadiga mental; queda de vigilância.",
    baseNormativa: "NR-17, itens 17.4.3.1, 17.4.3.1.1, 17.4.3.2 e 17.4.3.3",
  },
  {
    codigo: "OT-04",
    nome: "Monotonia, repetitividade e baixa variabilidade da tarefa",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 2,
    danosPossiveis:
      "Desconforto e desmotivação; queda de vigilância por subestimulação; sobrecarga de segmentos corporais específicos pela ausência de alternância.",
    baseNormativa: "NR-17, item 17.4.1 “e”",
  },
  {
    codigo: "OT-05",
    nome: "Demanda cognitiva elevada (atenção, memória, decisão)",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Fadiga mental; erro de decisão sob pressão; sofrimento psíquico com necessidade de acompanhamento; comprometimento da segurança da operação.",
    baseNormativa: "NR-17, itens 17.4.1 “f” e 17.4.3 “f”",
  },
  {
    codigo: "OT-06",
    nome: "Baixo controle sobre método, ritmo, sequência ou pausas",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sofrimento psíquico associado à ausência de margem de regulação; fadiga por impossibilidade de ajustar o próprio ritmo; agravamento de quadros musculoesqueléticos pela impossibilidade de alternar postura ou pausar.",
    baseNormativa: "NR-17, item 17.4.1",
  },
  {
    codigo: "OT-07",
    nome: "Ambiguidade ou conflito de papéis ocupacionais",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sofrimento psíquico; tensão nas relações de trabalho; erro operacional por instrução contraditória; desgaste por exigências incompatíveis entre si.",
    baseNormativa: "NR-17, itens 17.4.1 “e” e 17.4.7",
  },
  {
    codigo: "OT-08",
    nome: "Capacitação insuficiente ou suporte inadequado para a tarefa",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sobrecarga cognitiva por insuficiência de preparo; erro operacional; sofrimento psíquico associado à sensação de despreparo; exposição a risco por desconhecimento do método seguro.",
    baseNormativa: "NR-17, item 17.4.1 “e”",
  },
  {
    codigo: "OT-09",
    nome: "Demanda emocional elevada",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Desgaste emocional; quadro de sofrimento psíquico com necessidade de acompanhamento; esgotamento profissional; repercussão sobre a qualidade do contato interpessoal exigido pela tarefa.",
    baseNormativa: "NR-17, item 17.4.1",
  },
  {
    codigo: "OT-10",
    nome: "Interferência do trabalho na vida pessoal e familiar, e insegurança quanto ao vínculo",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sofrimento psíquico; distúrbio do sono; desgaste associado à imprevisibilidade da escala e à incerteza quanto à permanência no emprego.",
    baseNormativa: "NR-1, subitem 1.5.3.2.1; NR-17, item 17.4.1",
  },
  {
    codigo: "OT-11",
    nome: "Apoio social insuficiente ou liderança inadequada",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sofrimento psíquico; isolamento; agravamento do efeito de outras exigências pela ausência de recurso de regulação; deterioração das relações de trabalho.",
    baseNormativa: "NR-17, item 17.4.7",
  },
  {
    codigo: "OT-12",
    nome: "Baixo reconhecimento, recompensas inadequadas ou justiça organizacional deficiente",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sofrimento psíquico associado ao desequilíbrio entre esforço e reconhecimento; desgaste por percepção de tratamento injusto; desmotivação com repercussão sobre a segurança da tarefa.",
    baseNormativa: "NR-17, itens 17.4.4 e 17.4.7",
  },
  {
    codigo: "OT-13",
    nome: "Exposição a violência, assédio moral ou sexual",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 4,
    danosPossiveis:
      "Transtorno mental com afastamento temporário; sofrimento psíquico intenso; quadro de estresse pós-traumático; dano à integridade física em casos de violência.",
    baseNormativa:
      "NR-1, subitem 1.4.1.1 (Portaria MTP nº 4.219/2022); NR-17, item 17.4.7",
  },
  {
    codigo: "OT-14",
    nome: "Má gestão de mudanças organizacionais",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 2,
    danosPossiveis:
      "Insegurança e sofrimento psíquico durante a transição; sobrecarga por acúmulo temporário de função; erro operacional por procedimento não consolidado.",
    baseNormativa: "NR-1, subitem 1.5.4.4.6 “b”",
  },
  {
    codigo: "OT-15",
    nome: "Subcarga de trabalho (baixa demanda)",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 2,
    danosPossiveis:
      "Queda de vigilância por subestimulação; desmotivação; sofrimento psíquico associado à percepção de inutilidade da própria atividade.",
    baseNormativa: "NR-17, item 17.4.1 “e”",
  },
  {
    codigo: "OT-16",
    nome: "Trabalho isolado ou remoto sem suporte adequado",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sofrimento psíquico associado ao isolamento; ausência de socorro tempestivo em intercorrência; sobrecarga por indisponibilidade de apoio instrumental.",
    baseNormativa: "NR-17, item 17.4.1",
  },
  {
    codigo: "OT-17",
    nome: "Exposição a evento crítico, violento ou potencialmente traumático no trabalho",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 4,
    danosPossiveis:
      "Quadro de estresse agudo; transtorno mental com afastamento temporário; sofrimento psíquico prolongado após presença em cena de acidente grave, participação em resgate ou testemunho de evento grave envolvendo colega.",
    baseNormativa:
      "NR-1, subitem 1.5.3.2.1; Portaria GM/MS nº 1.999/2023 (agravos associados)",
  },
  {
    codigo: "OT-18",
    nome: "Trabalho em condições de comunicação difícil ou insuficiente",
    categoria: "OT",
    macroAreaId: "organizacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sobrecarga cognitiva pelo esforço adicional de compreensão; erro operacional por informação incompleta; tensão nas relações de trabalho; comprometimento da resposta em situação de emergência.",
    baseNormativa: "NR-17, item 17.4.1; NR-22, item 22.16",
  },
];

// ==========================================================================
// B.2 — BIOMECÂNICOS
// Macroárea do sistema: "movimentacao" (NR-17, itens 17.4.3 e 17.5)
// ==========================================================================

const PERIGOS_BM: PerigoTaxonomia[] = [
  {
    codigo: "BM-01",
    nome: "Posturas extremas, nocivas ou estáticas prolongadas",
    categoria: "BM",
    macroAreaId: "movimentacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Dor cervical; dor lombar; desconforto musculoesquelético recorrente evoluindo para quadro com restrição funcional.",
    baseNormativa: "NR-17, item 17.4.3 “a”",
  },
  {
    codigo: "BM-02",
    nome: "Movimentos articulares repetitivos de membros superiores",
    categoria: "BM",
    macroAreaId: "movimentacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Tendinites e bursite do ombro; síndrome do manguito rotador; epicondilites; transtornos dos tecidos moles relacionados ao uso repetitivo.",
    baseNormativa: "NR-17, itens 17.4.2 e 17.4.3 “d”",
  },
  {
    codigo: "BM-03",
    nome: "Aplicação de força elevada, empurrar, puxar ou preensão",
    categoria: "BM",
    macroAreaId: "movimentacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Epicondilites; afecções do ombro; sobrecarga musculoesquelética com dor persistente e restrição funcional.",
    baseNormativa: "NR-17, itens 17.4.2 e 17.4.3 “c”",
  },
  {
    codigo: "BM-04",
    nome: "Manipulação manual de cargas com potencial de comprometer a segurança e a saúde",
    categoria: "BM",
    macroAreaId: "movimentacao",
    severidadeAncora: 4,
    danosPossiveis:
      "Transtornos de disco lombar com radiculopatia; dor ciática; dor lombar baixa; lesão aguda por esforço durante o levantamento.",
    baseNormativa: "NR-17, itens 17.5.1, 17.5.2.1 e 17.5.4",
  },
  {
    codigo: "BM-05",
    nome: "Alcance inadequado ou restrição de espaço corporal",
    categoria: "BM",
    macroAreaId: "movimentacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Sobrecarga cervical e de ombros por alcance excessivo; dor cervical; desconforto por manutenção de postura forçada em espaço restrito.",
    baseNormativa: "NR-17, itens 17.5.2.1, 17.6.3 e 17.4.6",
  },
  {
    codigo: "BM-06",
    nome: "Pressão ou fricção localizada da pele contra superfícies rígidas",
    categoria: "BM",
    macroAreaId: "movimentacao",
    severidadeAncora: 2,
    danosPossiveis:
      "Compressão de estruturas superficiais; desconforto e dor localizada; lesão de pele por fricção continuada.",
    baseNormativa: "NR-17, itens 17.6.6 e 17.7.5",
  },
  {
    codigo: "BM-07",
    nome: "Exposição ocupacional a vibração de corpo inteiro ou mãos-braços",
    categoria: "BM",
    macroAreaId: "movimentacao",
    severidadeAncora: 3,
    danosPossiveis:
      "Desconforto e dor lombar associados à vibração de corpo inteiro; alterações vasculares e neurológicas periféricas associadas à vibração mãos-braços.",
    baseNormativa: "NR-17, item 17.4.3 “e”; NR-9, Anexo I",
  },
];

// ==========================================================================
// B.3 — MOBILIÁRIO, MÁQUINAS, EQUIPAMENTOS E FERRAMENTAS
// Macroáreas do sistema: "mobiliario" (NR-17, 17.6) e "maquinas" (NR-17, 17.7)
// ==========================================================================

const PERIGOS_MM: PerigoTaxonomia[] = [
  {
    codigo: "MM-01",
    nome: "Mobiliário sem ajuste ou incompatível com a tarefa",
    categoria: "MM",
    macroAreaId: "mobiliario",
    severidadeAncora: 3,
    danosPossiveis:
      "Dor cervical e lombar por postura imposta pelo posto; desconforto persistente; sobrecarga de membros superiores por altura inadequada do plano de trabalho.",
    baseNormativa: "NR-17, itens 17.6.1 a 17.6.7",
  },
  {
    codigo: "MM-02",
    nome: "Arranjo físico que exige deslocamentos, alcances ou posturas inadequadas",
    categoria: "MM",
    macroAreaId: "mobiliario",
    severidadeAncora: 3,
    danosPossiveis:
      "Sobrecarga musculoesquelética por alcance ou deslocamento desnecessário; fadiga; desconforto por circulação restrita.",
    baseNormativa: "NR-17, itens 17.4.5 e 17.4.6",
  },
  {
    codigo: "MM-03",
    nome: "Máquina com operação ou manutenção ergonomicamente inadequada",
    categoria: "MM",
    macroAreaId: "maquinas",
    severidadeAncora: 3,
    danosPossiveis:
      "Sobrecarga postural e de força na operação ou na intervenção de manutenção; desconforto; lesão musculoesquelética por acesso inadequado a componentes.",
    baseNormativa: "NR-17, itens 17.7.1 e 17.7.2.1; NR-12",
  },
  {
    codigo: "MM-04",
    nome: "Equipamento ou posto informatizado inadequado",
    categoria: "MM",
    macroAreaId: "maquinas",
    severidadeAncora: 2,
    danosPossiveis:
      "Fadiga visual; dor cervical e de ombros por posicionamento inadequado de tela, teclado ou mouse; desconforto em membros superiores.",
    baseNormativa: "NR-17, itens 17.7.3 e 17.7.3.2",
  },
  {
    codigo: "MM-05",
    nome: "Ferramenta manual inadequada quanto a peso, pega, força ou vibração",
    categoria: "MM",
    macroAreaId: "maquinas",
    severidadeAncora: 3,
    danosPossiveis:
      "Compressão da palma ou dos dedos; sobrecarga de preensão; tendinopatias de punho e antebraço; efeito adicional do uso de luvas sobre a força necessária.",
    baseNormativa: "NR-17, itens 17.7.4, 17.7.5 e 17.7.6",
  },
  {
    codigo: "MM-06",
    nome: "Interface complexa, sinais confusos ou alarmes inadequados",
    categoria: "MM",
    macroAreaId: "maquinas",
    severidadeAncora: 3,
    danosPossiveis:
      "Sobrecarga cognitiva; erro de interpretação com repercussão sobre a segurança; fadiga mental por excesso ou má hierarquização de alarmes.",
    baseNormativa: "NR-17, itens 17.7.2.1 e 17.4.1 “f”",
  },
];

// ==========================================================================
// B.4 — CONFORTO AMBIENTAL
// Macroárea do sistema: "conforto" (NR-17, item 17.8)
//
// Distinção necessária: conforto acústico e térmico da NR-17 NÃO se confundem
// com exposição ocupacional a ruído e calor, que são agentes físicos avaliados
// sob a NR-9. São avaliações distintas, com critérios distintos, e ambas
// obrigatórias.
// ==========================================================================

const PERIGOS_CA: PerigoTaxonomia[] = [
  {
    codigo: "CA-01",
    nome: "Iluminamento inadequado, ofuscamento ou reflexos",
    categoria: "CA",
    macroAreaId: "conforto",
    severidadeAncora: 2,
    danosPossiveis:
      "Fadiga visual; cefaleia; sobrecarga postural por aproximação da tarefa para compensar a baixa visibilidade; erro por má visualização.",
    baseNormativa:
      "NR-17, itens 17.8.1, 17.8.2 e 17.8.3 (NHO 11 da Fundacentro, versão 2018)",
  },
  {
    codigo: "CA-02",
    nome: "Calor, frio ou correntes de ar incompatíveis com a tarefa",
    categoria: "CA",
    macroAreaId: "conforto",
    severidadeAncora: 2,
    danosPossiveis:
      "Desconforto térmico; queda de atenção e de desempenho; desconforto localizado por corrente de ar direta sobre o trabalhador.",
    baseNormativa: "NR-17, itens 17.8.4.2 e 17.8.4.2.1",
  },
  {
    codigo: "CA-03",
    nome: "Ruído de fundo que interfere no conforto, na comunicação ou na concentração",
    categoria: "CA",
    macroAreaId: "conforto",
    severidadeAncora: 2,
    danosPossiveis:
      "Dificuldade de concentração em atividade que exige solicitação intelectual constante; esforço vocal adicional; fadiga; falha de comunicação.",
    baseNormativa: "NR-17, itens 17.8.4.1, 17.8.4.1.1 e 17.8.4.1.2",
  },
  {
    codigo: "CA-04",
    nome: "Vibração transmitida por piso ou estrutura que interfere na tarefa ou no conforto",
    categoria: "CA",
    macroAreaId: "conforto",
    severidadeAncora: 2,
    danosPossiveis:
      "Desconforto; dificuldade de execução de tarefa que exige precisão; fadiga associada à exposição continuada.",
    baseNormativa: "NR-17, item 17.8; NR-9, Anexo I",
  },
];

// ==========================================================================
// LISTA COMPLETA E ÍNDICES DE CONSULTA
// ==========================================================================

/** Os 35 perigos do vocabulário fechado, na ordem dos códigos. */
export const TAXONOMIA_PERIGOS: PerigoTaxonomia[] = [
  ...PERIGOS_OT,
  ...PERIGOS_BM,
  ...PERIGOS_MM,
  ...PERIGOS_CA,
];

/** Busca por código. Retorna undefined se o código não existir na taxonomia. */
export const buscarPerigoPorCodigo = (
  codigo: string
): PerigoTaxonomia | undefined =>
  TAXONOMIA_PERIGOS.find((p) => p.codigo === codigo);

/** Perigos de uma macroárea do sistema — usado para filtrar o seletor. */
export const perigosPorMacroArea = (
  macroAreaId: MacroAreaId
): PerigoTaxonomia[] =>
  TAXONOMIA_PERIGOS.filter((p) => p.macroAreaId === macroAreaId);

/** Perigos agrupados por categoria, para renderizar <optgroup>. */
export const perigosAgrupadosPorCategoria = (): {
  categoria: CategoriaTaxonomiaInfo;
  perigos: PerigoTaxonomia[];
}[] =>
  (Object.keys(CATEGORIAS_TAXONOMIA) as CategoriaTaxonomia[]).map((id) => ({
    categoria: CATEGORIAS_TAXONOMIA[id],
    perigos: TAXONOMIA_PERIGOS.filter((p) => p.categoria === id),
  }));

/**
 * Busca textual simples, por código ou por nome. Usada no campo de seleção
 * do perigo dentro do modal da AEP.
 */
export const filtrarTaxonomia = (
  termo: string,
  macroAreaId?: MacroAreaId
): PerigoTaxonomia[] => {
  const base = macroAreaId
    ? perigosPorMacroArea(macroAreaId)
    : TAXONOMIA_PERIGOS;
  const t = termo.trim().toLowerCase();
  if (!t) return base;
  return base.filter(
    (p) =>
      p.codigo.toLowerCase().includes(t) || p.nome.toLowerCase().includes(t)
  );
};

/** Rótulo pronto para exibição: "OT-01 — Sobrecarga quantitativa...". */
export const rotuloPerigo = (p: PerigoTaxonomia): string =>
  `${p.codigo} — ${p.nome}`;