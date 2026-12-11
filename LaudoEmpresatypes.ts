// ==========================================================================
// TIPOS — LAUDO ERGONÔMICO DA EMPRESA (documento consolidado do Projeto)
// Etapa 10: NÃO substitui o laudo da AEP — é um documento diferente,
// gerado a partir do Dashboard do Projeto, reunindo dados da empresa/
// projeto + estatísticas agregadas + textos editáveis de fechamento.
//
// ATUALIZAÇÃO (reconstrução com estrutura corporativa robusta): novos
// campos de texto editável (objetivoEscopo, referencialTecnico,
// metodologia) para dar corpo às novas seções do documento. Campos
// opcionais (?), pra não quebrar Laudos de projetos já existentes que
// foram salvos antes dessa mudança — eles simplesmente aparecem em
// branco, prontos pra o ergonomista preencher.
// ==========================================================================

export interface LaudoEmpresaTextos {
  resumoExecutivo: string;
  planoGeral: string;
  conclusoes: string;
  atualizadoEm: string;
  // ---- novos campos (Etapa 10.1) ----
  objetivoEscopo?: string;
  referencialTecnico?: string;
  metodologia?: string;
}

export const createEmptyLaudoEmpresaTextos = (): LaudoEmpresaTextos => ({
  resumoExecutivo: "",
  planoGeral: "",
  conclusoes: "",
  atualizadoEm: new Date().toISOString(),
  objetivoEscopo: "",
  referencialTecnico: "",
  metodologia: "",
});
