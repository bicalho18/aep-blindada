// ==========================================================================
// TABELA DE REFERÊNCIA NHO 11 (Fundacentro) — Quadro 1
// Gerado diretamente da planilha fornecida pelo usuário — 31 categorias, 259 itens.
// Cada item: Tipo de ambiente/tarefa/atividade, E (lux) mínimo, IRC/Ra mínimo, observações.
// ==========================================================================
export interface ItemReferenciaNHO11 {
  id: string;
  nome: string;
  subgrupo?: string;
  eLux?: number; // undefined = caso especial, ver observacoes
  ircRa?: number;
  observacoes?: string;
}

export interface CategoriaNHO11 {
  numero: number;
  titulo: string;
  itens: ItemReferenciaNHO11[];
}

export const CATEGORIAS_NHO11: CategoriaNHO11[] = [
  {
    numero: 1,
    titulo: "1. Áreas gerais da edificação",
    itens: [
      { id: "nho11_1_0", nome: "Saguão de entrada", subgrupo: undefined, eLux: 100, ircRa: 60, observacoes: undefined },
      { id: "nho11_1_1", nome: "Sala de espera", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_1_2", nome: "Área de circulação e corredor", subgrupo: undefined, eLux: 100, ircRa: 40, observacoes: "– Nas entradas e saídas, estabelecer uma zona de transição para evitar mudanças bruscas." },
      { id: "nho11_1_3", nome: "Escada, escada rolante e esteira rolante", subgrupo: undefined, eLux: 150, ircRa: 40, observacoes: undefined },
      { id: "nho11_1_4", nome: "Rampa de carregamento", subgrupo: undefined, eLux: 150, ircRa: 40, observacoes: undefined },
      { id: "nho11_1_5", nome: "Refeitório e cantina", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_1_6", nome: "Sala de descanso", subgrupo: undefined, eLux: 100, ircRa: 80, observacoes: undefined },
      { id: "nho11_1_7", nome: "Sala para exercícios físicos", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_1_8", nome: "Vestiário, banheiro e toalete", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_1_9", nome: "Enfermaria", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_1_10", nome: "Sala para atendimento médico", subgrupo: undefined, eLux: 500, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_1_11", nome: "Estufa e sala dos disjuntores", subgrupo: undefined, eLux: 200, ircRa: 60, observacoes: undefined },
      { id: "nho11_1_12", nome: "Correios e quadro de distribuição", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_1_13", nome: "Depósito, estoque e câmara fria", subgrupo: undefined, eLux: 100, ircRa: 60, observacoes: "– 200 lux se forem continuamente ocupados." },
      { id: "nho11_1_14", nome: "Expedição", subgrupo: undefined, eLux: 300, ircRa: 60, observacoes: undefined },
      { id: "nho11_1_15", nome: "Estação de controle", subgrupo: undefined, eLux: 150, ircRa: 60, observacoes: "– 200 lux se forem continuamente ocupados." },
    ],
  },
  {
    numero: 2,
    titulo: "2. Edificações na agricultura",
    itens: [
      { id: "nho11_2_0", nome: "Carregamento e operação de mercadorias, equipamentos de manuseio e máquinas", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_2_1", nome: "Estábulo", subgrupo: undefined, eLux: 50, ircRa: 40, observacoes: undefined },
      { id: "nho11_2_2", nome: "Cercado para animais doentes e baia para parto de animais", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_2_3", nome: "Preparação de alimentos, leiteira e lavagem de utensílios", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 3,
    titulo: "3. Padarias",
    itens: [
      { id: "nho11_3_0", nome: "Preparação e fornada", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_3_1", nome: "Acabamento e decoração", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 4,
    titulo: "4. Cimento, concreto e indústria de tijolos",
    itens: [
      { id: "nho11_4_0", nome: "Secagem", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: "– As cores de segurança devem ser reconhecíveis." },
      { id: "nho11_4_1", nome: "Preparação dos materiais, trabalhos nos fornos e misturadores", subgrupo: undefined, eLux: 200, ircRa: 40, observacoes: undefined },
      { id: "nho11_4_2", nome: "Trabalhos em máquinas em geral", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_4_3", nome: "Formas brutas", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
    ],
  },
  {
    numero: 5,
    titulo: "5. Indústrias de cerâmica e vidro",
    itens: [
      { id: "nho11_5_0", nome: "Secagem", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: undefined },
      { id: "nho11_5_1", nome: "Preparação e trabalho em máquinas em geral", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_5_2", nome: "Esmaltagem, laminação, compressão, moldagem de peças simples, vitrificação e sopragem do vidro", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_5_3", nome: "Polimento, moagem, gravação, polimento do vidro, moldagem de peças de precisão e fabricação de instrumentos de vidro", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_5_4", nome: "Trabalho decorativo", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_5_5", nome: "Polimento de vidro ótico, polimento manual e gravação de cristais e trabalho em mercadorias comuns", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: undefined },
      { id: "nho11_5_6", nome: "Trabalho de precisão (por exemplo, polimento decorativo e pintura à mão)", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_5_7", nome: "Fabricação de pedras preciosas sintéticas", subgrupo: undefined, eLux: 1500, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
    ],
  },
  {
    numero: 6,
    titulo: "6. Indústrias de borracha, plástica e química",
    itens: [
      { id: "nho11_6_0", nome: "Instalação de processamento operada remotamente", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: "– As cores de segurança devem ser reconhecíveis." },
      { id: "nho11_6_1", nome: "Instalação de processamento com intervenção manual limitada", subgrupo: undefined, eLux: 150, ircRa: 40, observacoes: undefined },
      { id: "nho11_6_2", nome: "Instalação de processamento com trabalho manual constante", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_6_3", nome: "Metrologias e laboratórios", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_6_4", nome: "Produção farmacêutica", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_6_5", nome: "Produção de pneus", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_6_6", nome: "Inspeção de cor", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: "– Tcp mínimo de 6.500 K." },
      { id: "nho11_6_7", nome: "Corte, acabamento e inspeção", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 7,
    titulo: "7. Indústrias de elétrica",
    itens: [
      { id: "nho11_7_0", nome: "Fabricação de cabos e fios", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_7_1", nome: "– bobinas grandes", subgrupo: "Bobinagem", eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_7_2", nome: "– bobinas médias", subgrupo: "Bobinagem", eLux: 500, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_7_3", nome: "– bobinas pequenas", subgrupo: "Bobinagem", eLux: 750, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_7_4", nome: "Impregnação de bobinas", subgrupo: "Bobinagem", eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_7_5", nome: "Galvanoplastia", subgrupo: "Bobinagem", eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_7_6", nome: "– bruta (por exemplo, grandes transformadores)", subgrupo: "Montagem", eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_7_7", nome: "– média (por exemplo, quadros de distribuição)", subgrupo: "Montagem", eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_7_8", nome: "– fina (por exemplo, telefone)", subgrupo: "Montagem", eLux: 750, ircRa: 80, observacoes: undefined },
      { id: "nho11_7_9", nome: "– de precisão (por exemplo, equipamentos de medição)", subgrupo: "Montagem", eLux: 1000, ircRa: 80, observacoes: undefined },
      { id: "nho11_7_10", nome: "Oficina eletrônica, ensaio e ajuste", subgrupo: "Montagem", eLux: 1500, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 8,
    titulo: "8. Indústrias de alimentos",
    itens: [
      { id: "nho11_8_0", nome: "Locais de trabalho e zonas em cervejarias, maltagem, lavagem, enchimento de barris, limpeza, peneiração, descascamento, alimentos em conserva, fábricas de chocolate, locais de trabalho e zonas em fábricas de açúcar, para secagem e fermentação de tabaco cru, câmaras de fermentação", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_8_1", nome: "Triagem e lavagem de produtos, moagem, mistura e embalagem", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_8_2", nome: "Locais de trabalho e zonas para abatedouros, açougues, leiteiras, áreas de filtragem e em refinarias de açúcar", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_8_3", nome: "Corte e triagem de frutas e vegetais", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_8_4", nome: "Fabricação de alimentos finos e cozinha", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_8_5", nome: "Fabricação de charutos e cigarros", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_8_6", nome: "Laboratórios", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_8_7", nome: "Inspeção de cor", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
    ],
  },
  {
    numero: 9,
    titulo: "9. Fundições e plantas de fundição de metal",
    itens: [
      { id: "nho11_9_0", nome: "Túnel do tamanho de um homem sob o piso, porão etc.", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: "– As cores de segurança devem ser reconhecíveis." },
      { id: "nho11_9_1", nome: "Plataforma", subgrupo: undefined, eLux: 100, ircRa: 40, observacoes: undefined },
      { id: "nho11_9_2", nome: "Preparação da areia", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_3", nome: "Vestiário", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_4", nome: "Trabalho nos cadinhos e misturadores", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_5", nome: "Baia da fundição", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_6", nome: "Área dos vibradores", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_7", nome: "Máquina de moldagem", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_8", nome: "Moldagem central e auxiliar", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_9", nome: "Fundição", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_9_10", nome: "Construção de modelos", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 1." },
    ],
  },
  {
    numero: 10,
    titulo: "10. Cabeleireiros",
    itens: [
      { id: "nho11_10_0", nome: "Cabeleireiro", subgrupo: undefined, eLux: 500, ircRa: 90, observacoes: undefined },
    ],
  },
  {
    numero: 11,
    titulo: "11. Fabricação de joias",
    itens: [
      { id: "nho11_11_0", nome: "Trabalho com pedras preciosas", subgrupo: undefined, eLux: 1500, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_11_1", nome: "Fabricação de joias", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: undefined },
      { id: "nho11_11_2", nome: "Relojoaria (manual)", subgrupo: undefined, eLux: 1500, ircRa: 80, observacoes: undefined },
      { id: "nho11_11_3", nome: "Relojoaria (automática)", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 12,
    titulo: "12. Lavanderias e limpeza a seco",
    itens: [
      { id: "nho11_12_0", nome: "Entrada de mercadorias, marcação e distribuição", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_12_1", nome: "Lavagem e limpeza a seco", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_12_2", nome: "Área para passar roupas", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_12_3", nome: "Inspeção e reparos", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 13,
    titulo: "13. Indústrias de couro",
    itens: [
      { id: "nho11_13_0", nome: "Trabalho em cubas, barris e tanques", subgrupo: undefined, eLux: 200, ircRa: 40, observacoes: undefined },
      { id: "nho11_13_1", nome: "Descarnar, aparar, esfregar e tombar peles", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_13_2", nome: "Trabalho em selas, fábricas de sapatos, costura, polimento, modelagem, corte e puncionamento", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_13_3", nome: "Triagem", subgrupo: undefined, eLux: 500, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_13_4", nome: "Tingimento de couro (máquina)", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_13_5", nome: "Controle de qualidade", subgrupo: undefined, eLux: 1000, ircRa: 80, observacoes: undefined },
      { id: "nho11_13_6", nome: "Inspeção de cor", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_13_7", nome: "Fabricação de sapatos", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_13_8", nome: "Fabricação de luvas", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 14,
    titulo: "14. Trabalho e processamento em metal",
    itens: [
      { id: "nho11_14_0", nome: "Forjamento de molde aberto", subgrupo: undefined, eLux: 200, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_1", nome: "Forjamento por derramamento, soldagem e moldagem a frio", subgrupo: undefined, eLux: 300, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_2", nome: "Usinagem grosseira e média Tolerâncias > 0,1 mm", subgrupo: undefined, eLux: 300, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_3", nome: "Usinagem de precisão: retificação Tolerâncias > 0,1 mm", subgrupo: undefined, eLux: 500, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_4", nome: "Gravação: inspeção", subgrupo: undefined, eLux: 750, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_5", nome: "Desenho de formas de fio e tubo", subgrupo: undefined, eLux: 300, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_6", nome: "Usinagem de placa ≥ 5 mm", subgrupo: undefined, eLux: 200, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_7", nome: "Trabalho em folha de metal < 5 mm", subgrupo: undefined, eLux: 300, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_8", nome: "Ferramentaria e fabricação de equipamentos de corte", subgrupo: undefined, eLux: 750, ircRa: 60, observacoes: undefined },
      { id: "nho11_14_9", nome: "– bruta", subgrupo: "Montagem", eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_14_10", nome: "– média", subgrupo: "Montagem", eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_14_11", nome: "– fina", subgrupo: "Montagem", eLux: 500, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_14_12", nome: "– de precisão", subgrupo: "Montagem", eLux: 750, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_14_13", nome: "Galvanoplastia", subgrupo: "Montagem", eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_14_14", nome: "Pintura e preparação de superfícies", subgrupo: "Montagem", eLux: 750, ircRa: 80, observacoes: undefined },
      { id: "nho11_14_15", nome: "Confecção de ferramentas, modelo e dispositivo, mecânica de precisão e micromecânica", subgrupo: "Montagem", eLux: 1000, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 15,
    titulo: "15. Indústrias de papel",
    itens: [
      { id: "nho11_15_0", nome: "Processamento de madeira ou fibra e moagem", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_15_1", nome: "Processo e fabricação de papel, máquinas de papel, papel canelado e fábrica de papelão", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_15_2", nome: "Trabalho de encadernação de livros padrões (por exemplo, dobra, triagem, colagem, corte, gravação em relevo e costura)", subgrupo: undefined, eLux: 500, ircRa: 60, observacoes: undefined },
    ],
  },
  {
    numero: 16,
    titulo: "16. Subestações",
    itens: [
      { id: "nho11_16_0", nome: "Instalação de abastecimento de combustíveis", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: "– As cores de se- gurança devem ser reconhecíveis" },
      { id: "nho11_16_1", nome: "Casa da caldeira", subgrupo: undefined, eLux: 100, ircRa: 40, observacoes: undefined },
      { id: "nho11_16_2", nome: "Sala de máquinas", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_16_3", nome: "Sala auxiliar (por exemplo, sala das bombas, sala dos capacitores, quadro de chave de distribuição etc.)", subgrupo: undefined, eLux: 200, ircRa: 60, observacoes: undefined },
      { id: "nho11_16_4", nome: "Sala de controle", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Os painéis de controle frequentemente estão na vertical;" },
    ],
  },
  {
    numero: 17,
    titulo: "17. Gráficas",
    itens: [
      { id: "nho11_17_0", nome: "Corte, douração, gravação em relevo, gravura em bloco, trabalho em pedras e placas, impressoras e matriciais", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_17_1", nome: "Triagem de papel e impressão manual", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_17_2", nome: "Configuração de tipo, retoque e litografia", subgrupo: undefined, eLux: 1000, ircRa: 80, observacoes: undefined },
      { id: "nho11_17_3", nome: "Inspeção de cor em impres- são multicolorida", subgrupo: undefined, eLux: 1500, ircRa: 90, observacoes: "– Tcp mínimo de 5.000 K." },
      { id: "nho11_17_4", nome: "Gravação em aço e cobre", subgrupo: undefined, eLux: 2000, ircRa: 80, observacoes: "– A iluminação em direção especí- fica pode ser utili- zada para revelar detalhes da tarefa e aumentar sua visibilidade." },
    ],
  },
  {
    numero: 18,
    titulo: "18. Trabalhos em ferro e aço",
    itens: [
      { id: "nho11_18_0", nome: "Instalação de produção sem intervenção manual", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: "– As cores de se- gurança devem ser reconhecíveis." },
      { id: "nho11_18_1", nome: "Instalação de produção com operação manual ocasional", subgrupo: undefined, eLux: 150, ircRa: 40, observacoes: undefined },
      { id: "nho11_18_2", nome: "Instalação de produção com operação manual contínua", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_18_3", nome: "Depósito de chapas", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: "– As cores de se- gurança devem ser reconhecíveis." },
      { id: "nho11_18_4", nome: "Forno", subgrupo: undefined, eLux: 200, ircRa: 20, observacoes: "– As cores de se- gurança devem ser reconhecíveis." },
      { id: "nho11_18_5", nome: "Usinagem, bobinadeira e linha de corte", subgrupo: undefined, eLux: 300, ircRa: 40, observacoes: undefined },
      { id: "nho11_18_6", nome: "Plataforma de controle e painéis de controle", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_18_7", nome: "Ensaio, medição e inspeção", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_18_8", nome: "Túnel do tamanho de um homem sob o piso, porões etc.", subgrupo: undefined, eLux: 50, ircRa: 20, observacoes: "– As cores de segurança devem ser reconhecíveis." },
    ],
  },
  {
    numero: 19,
    titulo: "19. Indústria têxtil",
    itens: [
      { id: "nho11_19_0", nome: "Local de trabalho, zona de banhos e abertura de fardos", subgrupo: undefined, eLux: 200, ircRa: 60, observacoes: undefined },
      { id: "nho11_19_1", nome: "Cardar, lavar, passar, extrair, pentear, dimensionar, cortar a carda, pré-fiação, juta e fiação de linho", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_19_2", nome: "Fiação e para encordoar, bobinar, enrolar, urdir, tecer, trançar e trabalhar em malha", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Prevenir contra os efeitos estroboscópicos." },
      { id: "nho11_19_3", nome: "Costurar, trabalho fino em malha e atividade de prender pontos", subgrupo: undefined, eLux: 750, ircRa: 90, observacoes: undefined },
      { id: "nho11_19_4", nome: "Projeto manual e desenho de padrões", subgrupo: undefined, eLux: 750, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_19_5", nome: "Acabamento e tingimento", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_19_6", nome: "Sala de secagem", subgrupo: undefined, eLux: 100, ircRa: 60, observacoes: undefined },
      { id: "nho11_19_7", nome: "Estampagem automática", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_19_8", nome: "Extrair, selecionar e aparar", subgrupo: undefined, eLux: 1000, ircRa: 80, observacoes: undefined },
      { id: "nho11_19_9", nome: "Inspeção de cor e controle do tecido", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_19_10", nome: "Reparo invisível", subgrupo: undefined, eLux: 1500, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_19_11", nome: "Fabricação de chapéu", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 20,
    titulo: "20. Construção de veículos",
    itens: [
      { id: "nho11_20_0", nome: "Trabalho no chassi e na montagem", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_20_1", nome: "Pintura, câmara de pulverização e câmara de polimento", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: undefined },
      { id: "nho11_20_2", nome: "Pintura: retoque e inspeção", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_20_3", nome: "Fabricação de estofamento (manuseamento)", subgrupo: undefined, eLux: 1000, ircRa: 80, observacoes: undefined },
      { id: "nho11_20_4", nome: "Inspeção final", subgrupo: undefined, eLux: 1000, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 21,
    titulo: "21. Marcenaria e indústrias de móveis",
    itens: [
      { id: "nho11_21_0", nome: "Processo automático (por exemplo, secagem na fabricação de madeira compensada)", subgrupo: undefined, eLux: 50, ircRa: 40, observacoes: undefined },
      { id: "nho11_21_1", nome: "Poço de vapor", subgrupo: undefined, eLux: 150, ircRa: 40, observacoes: undefined },
      { id: "nho11_21_2", nome: "Sistema de serras", subgrupo: undefined, eLux: 300, ircRa: 60, observacoes: "– Prevenir contra os efeitos estroboscópicos." },
      { id: "nho11_21_3", nome: "Trabalho de marceneiro em bancos de carpintaria, colagem e montagem", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_21_4", nome: "Polimento, pintura e marcenaria de acabamento", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: undefined },
      { id: "nho11_21_5", nome: "Trabalho em máquinas de marcenaria (por exemplo, tornear, acanelar, desempenar, rebaixar, chanfrar, cortar e serrar afundar)", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Prevenir contra os efeitos estroboscópicos." },
      { id: "nho11_21_6", nome: "Seleção de madeira folheada, marchetaria e trabalhos de embutir", subgrupo: undefined, eLux: 750, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
      { id: "nho11_21_7", nome: "Controle de qualidade", subgrupo: undefined, eLux: 1000, ircRa: 90, observacoes: "– Tcp mínimo de 4.000 K." },
    ],
  },
  {
    numero: 22,
    titulo: "22. Escritórios",
    itens: [
      { id: "nho11_22_0", nome: "Arquivamento, cópia, circulação etc.", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_22_1", nome: "Escrever, teclar, ler e processar dados", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 2." },
      { id: "nho11_22_2", nome: "Desenho técnico", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: undefined },
      { id: "nho11_22_3", nome: "Estação de projeto assistido por computador", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 2." },
      { id: "nho11_22_4", nome: "Sala de reunião e conferência", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Recomenda-se que a iluminação seja controlável." },
      { id: "nho11_22_5", nome: "Recepção", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_22_6", nome: "Arquivo", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 23,
    titulo: "23. Varejo",
    itens: [
      { id: "nho11_23_0", nome: "Área de vendas pequena", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_23_1", nome: "Área de vendas grande", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_23_2", nome: "Área da caixa registradora", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_23_3", nome: "Mesa do empacotador", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 24,
    titulo: "24. Restaurantes e hotéis",
    itens: [
      { id: "nho11_24_0", nome: "Recepção, caixa e portaria", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_24_1", nome: "Cozinha", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_24_2", nome: "Restaurante, sala de jantar e sala de eventos", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Recomenda-se que a iluminação seja projetada para criar um ambiente íntimo." },
      { id: "nho11_24_3", nome: "Restaurante self-service", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_24_4", nome: "Bufê", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_24_5", nome: "Sala de conferência", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Recomenda-se que a iluminação seja controlável." },
      { id: "nho11_24_6", nome: "Corredor", subgrupo: undefined, eLux: 100, ircRa: 80, observacoes: "– Durante o período da noite são aceitáveis baixos níveis de iluminação." },
    ],
  },
  {
    numero: 25,
    titulo: "25. Locais de entretenimento",
    itens: [
      { id: "nho11_25_0", nome: "Teatro e sala de concerto", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_25_1", nome: "Sala multiuso", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_25_2", nome: "Sala de ensaio e camarim", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– É necessário que a iluminação do espelho seja isenta de ofuscamento para a maquiagem." },
      { id: "nho11_25_3", nome: "Museu (em geral)", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Iluminação adequada para atender aos requisitos de exibição e proteção contra os efeitos de radiação." },
    ],
  },
  {
    numero: 26,
    titulo: "26. Bibliotecas",
    itens: [
      { id: "nho11_26_0", nome: "Estante", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_26_1", nome: "Área de leitura", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_26_2", nome: "Bibliotecárias", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 27,
    titulo: "27. Estacionamentos públicos (internos)",
    itens: [
      { id: "nho11_27_0", nome: "Rampa de entrada e saída (durante o dia)", subgrupo: undefined, eLux: 300, ircRa: 40, observacoes: "– As cores de segurança devem ser reconhecíveis." },
      { id: "nho11_27_1", nome: "Rampa de entrada e saída (durante a noite)", subgrupo: undefined, eLux: 75, ircRa: 40, observacoes: "– As cores de se- gurança devem ser reconhecíveis." },
      { id: "nho11_27_2", nome: "Pista de tráfego", subgrupo: undefined, eLux: 75, ircRa: 40, observacoes: "– As cores de segurança devem ser reconhecíveis." },
      { id: "nho11_27_3", nome: "Estacionamento", subgrupo: undefined, eLux: 75, ircRa: 40, observacoes: "– Uma iluminância vertical elevada aumenta o reconhecimento facial das pessoas e, por essa razão, a sensação de segurança." },
      { id: "nho11_27_4", nome: "Guichê", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Evitar reflexões nas janelas;" },
    ],
  },
  {
    numero: 28,
    titulo: "28. Construções educacionais",
    itens: [
      { id: "nho11_28_0", nome: "Brinquedoteca", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_1", nome: "Berçário", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_2", nome: "Sala dos profissionais do berçário", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_3", nome: "Sala de aulas e sala de aulas particulares", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Recomenda-se que a iluminação seja controlável." },
      { id: "nho11_28_4", nome: "Sala de aulas noturnas, classes e educação de adultos", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_5", nome: "Sala de leitura", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Recomenda-se que a iluminação seja controlável." },
      { id: "nho11_28_6", nome: "Quadro negro", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Prevenir reflexões especulares." },
      { id: "nho11_28_7", nome: "Mesa de demonstração", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Em salas de leitura, 750 lux." },
      { id: "nho11_28_8", nome: "Sala de arte em artesanato", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_9", nome: "Sala de arte em escolas de arte", subgrupo: undefined, eLux: 750, ircRa: 90, observacoes: "– Tcp > 5.000 K." },
      { id: "nho11_28_10", nome: "Sala de desenho técnico", subgrupo: undefined, eLux: 750, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_11", nome: "Sala de aplicação e laboratórios", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_12", nome: "Oficina de ensino", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_13", nome: "Sala de ensino de música", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_14", nome: "Sala de ensino de compu- tador", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 2." },
      { id: "nho11_28_15", nome: "Laboratório linguístico", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_16", nome: "Sala de preparação e oficinas", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_17", nome: "Sala comum de estudantes e sala de reunião", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_18", nome: "Sala dos professores", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_28_19", nome: "Sala de esportes, ginásio e piscina", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Para as insta- lações do acesso público, ver CIE 58, de 1983, e CIE 62, de 1984." },
    ],
  },
  {
    numero: 29,
    titulo: "29. Locais de assistência médica",
    itens: [
      { id: "nho11_29_0", nome: "Sala de espera", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Iluminância no nível do piso." },
      { id: "nho11_29_1", nome: "Corredor: durante o dia", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Iluminância no nível do piso." },
      { id: "nho11_29_2", nome: "Corredor: durante a noite", subgrupo: undefined, eLux: 50, ircRa: 80, observacoes: "– Iluminância no nível do piso." },
      { id: "nho11_29_3", nome: "Quarto com claridade", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Iluminância no nível do piso." },
      { id: "nho11_29_4", nome: "Escritório dos funcionários", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_5", nome: "Sala dos funcionários", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_6", nome: "– iluminação geral", subgrupo: "Enfermaria", eLux: 100, ircRa: 80, observacoes: "– Iluminância no nível do piso" },
      { id: "nho11_29_7", nome: "– iluminação de leitura", subgrupo: "Enfermaria", eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_8", nome: "– exame simples", subgrupo: "Enfermaria", eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_9", nome: "Exame e tratamento", subgrupo: "Enfermaria", eLux: 1000, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_10", nome: "Iluminação noturna e ilu- minação de observação", subgrupo: "Enfermaria", eLux: 5, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_11", nome: "Banheiro e toalete para os pacientes", subgrupo: "Enfermaria", eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_12", nome: "Sala de exames geral", subgrupo: "Enfermaria", eLux: 500, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_13", nome: "Exame de ouvido e olhos", subgrupo: "Enfermaria", eLux: 1000, ircRa: 90, observacoes: "– Luminária para exame local." },
      { id: "nho11_29_14", nome: "Leitura e teste de visão colorida com gráficos de visão", subgrupo: "Enfermaria", eLux: 500, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_15", nome: "Escâner com intensificado- res de imagem e sistemas de televisão", subgrupo: "Enfermaria", eLux: 50, ircRa: 80, observacoes: "– Vide nota 2." },
      { id: "nho11_29_16", nome: "Sala de diálise", subgrupo: "Enfermaria", eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_17", nome: "Sala de dermatologia", subgrupo: "Enfermaria", eLux: 500, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_18", nome: "Sala de endoscopia", subgrupo: "Enfermaria", eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_19", nome: "Sala de gesso", subgrupo: "Enfermaria", eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_20", nome: "Banho medicinal", subgrupo: "Enfermaria", eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_21", nome: "Massagem e radioterapia", subgrupo: "Enfermaria", eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_22", nome: "Sala de pré-operatório e sala de recuperação", subgrupo: "Enfermaria", eLux: 500, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_23", nome: "Sala de cirurgia", subgrupo: "Enfermaria", eLux: 1000, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_24", nome: "Cavidade cirúrgica", subgrupo: "Enfermaria", eLux: undefined, ircRa: undefined, observacoes: "– E = 10.000 lux – 100.000 lux" },
      { id: "nho11_29_25", nome: "– iluminação geral", subgrupo: "UTI", eLux: 100, ircRa: 90, observacoes: "– No nível do piso." },
      { id: "nho11_29_26", nome: "– exame simples", subgrupo: "UTI", eLux: 300, ircRa: 90, observacoes: "– No nível do leito." },
      { id: "nho11_29_27", nome: "– exame e tratamento", subgrupo: "UTI", eLux: 1000, ircRa: 90, observacoes: "– No nível do leito." },
      { id: "nho11_29_28", nome: "– observação noturna", subgrupo: "UTI", eLux: 20, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_29", nome: "– iluminação geral", subgrupo: "Dentista", eLux: 500, ircRa: 90, observacoes: "– Convém que a iluminação seja isenta de ofuscamento para o paciente." },
      { id: "nho11_29_30", nome: "– no paciente", subgrupo: "Dentista", eLux: 1000, ircRa: 90, observacoes: "– Luminária para exame local." },
      { id: "nho11_29_31", nome: "– na cavidade cirúrgica", subgrupo: "Dentista", eLux: 5000, ircRa: 90, observacoes: "– Valores mais altos que 5.000 lux podem ser necessários." },
      { id: "nho11_29_32", nome: "– clareamento dos dentes", subgrupo: "Dentista", eLux: 5000, ircRa: 90, observacoes: "– Tcp ≥ 6.000 K." },
      { id: "nho11_29_33", nome: "Inspeção de cor (laboratório)", subgrupo: "Dentista", eLux: 1000, ircRa: 90, observacoes: "– Tcp ≥ 5.000 K." },
      { id: "nho11_29_34", nome: "Sala de esterilização", subgrupo: "Dentista", eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_35", nome: "Sala de desinfecção", subgrupo: "Dentista", eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_29_36", nome: "Sala de autópsia e necrotério", subgrupo: "Dentista", eLux: 500, ircRa: 90, observacoes: undefined },
      { id: "nho11_29_37", nome: "Mesa de autópsia e mesa de dissecação", subgrupo: "Dentista", eLux: 5000, ircRa: 90, observacoes: "– Valores maiores que 5.000 lux podem ser necessários." },
    ],
  },
  {
    numero: 30,
    titulo: "30. Aeroportos",
    itens: [
      { id: "nho11_30_0", nome: "Saguão de embarque e desembarque e área de entrega da bagagem", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_30_1", nome: "Área de conexão, escada rolante e esteira rolante", subgrupo: undefined, eLux: 150, ircRa: 80, observacoes: undefined },
      { id: "nho11_30_2", nome: "Balcão de informações e check-in", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 2." },
      { id: "nho11_30_3", nome: "Alfândega e balcão de controle de passaportes", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Importante a iluminância vertical." },
      { id: "nho11_30_4", nome: "Sala de espera", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_30_5", nome: "Local de armazenamento de bagagens", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
      { id: "nho11_30_6", nome: "Área de verificação de segurança", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: "– Vide nota 2." },
      { id: "nho11_30_7", nome: "Torre de controle de tráfego aéreo", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Recomenda-se que a iluminação seja dimerizável;" },
      { id: "nho11_30_8", nome: "Sala de trafego aéreo", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: undefined },
      { id: "nho11_30_9", nome: "Hangar de reparos e testes", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_30_10", nome: "Área de testes dos motores", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_30_11", nome: "Área de medição em hangares", subgrupo: undefined, eLux: 500, ircRa: 80, observacoes: "– Vide nota 1." },
      { id: "nho11_30_12", nome: "Plataforma e passagem sub- terrânea para passageiros", subgrupo: undefined, eLux: 50, ircRa: 40, observacoes: undefined },
      { id: "nho11_30_13", nome: "Saguão de compra de pas- sagens e grandes espaços abertos para circulação de multidões", subgrupo: undefined, eLux: 200, ircRa: 40, observacoes: undefined },
      { id: "nho11_30_14", nome: "Escritório de bagagens, de passagens e de contadores", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
      { id: "nho11_30_15", nome: "Sala de espera", subgrupo: undefined, eLux: 200, ircRa: 80, observacoes: undefined },
    ],
  },
  {
    numero: 31,
    titulo: "31. Locais para celebrações e cultos religiosos (igrejas, mosteiros, sinagogas,         templos etc.)",
    itens: [
      { id: "nho11_31_0", nome: "Corpo do local", subgrupo: undefined, eLux: 100, ircRa: 80, observacoes: undefined },
      { id: "nho11_31_1", nome: "Cadeira, altar e púlpito", subgrupo: undefined, eLux: 300, ircRa: 80, observacoes: undefined },
    ],
  },
];

export const getItemNHO11ById = (id: string): ItemReferenciaNHO11 | undefined => {
  for (const cat of CATEGORIAS_NHO11) {
    const found = cat.itens.find((i) => i.id === id);
    if (found) return found;
  }
  return undefined;
};

export const getCategoriaDoItem = (id: string): CategoriaNHO11 | undefined =>
  CATEGORIAS_NHO11.find((cat) => cat.itens.some((i) => i.id === id));