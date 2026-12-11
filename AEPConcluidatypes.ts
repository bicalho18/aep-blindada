import type { AEPEntry, ErgoImage } from "./App";

// ==========================================================================
// TIPOS — AEP CONCLUÍDA (documento fechado dentro de um Projeto)
// Etapa 6 da arquitetura multi-tenant: workflow de "fechar esta AEP e
// iniciar uma nova", com histórico consultável/reeditável/imprimível.
// ==========================================================================

export interface AEPDocMetadata {
  empresa: string;
  unidade: string;
  setor: string;
  elaborador: string;
  dataCriacao: string;
  revisao: string;
  cargoFuncao: string;
  identificacaoPosto: string;
  tarefaPrescrita: string;
  caracterizacaoAtividade: string;
  ferramentasDetalhadas: Array<{
    id: string;
    nome: string;
    categoria: string;
    resultado: string;
    classificacao: string;
    observacoes: string;
  }>;
  influenciaFerramentas: string;
}

export const createEmptyAEPDocMetadata = (
  empresaNome?: string,
  consultorOuResponsavel?: string,
  dataInicioProjeto?: string
): AEPDocMetadata => ({
  empresa: empresaNome || "",
  unidade: "",
  setor: "",
  elaborador: consultorOuResponsavel || "",
  dataCriacao: dataInicioProjeto || new Date().toISOString().slice(0, 10),
  revisao: "01",
  cargoFuncao: "",
  identificacaoPosto: "",
  tarefaPrescrita: "",
  caracterizacaoAtividade: "",
  ferramentasDetalhadas: [],
  influenciaFerramentas: "",
});

// Snapshot de uma AEP fechada: guarda os metadados do posto + os perigos +
// as fotos exatamente como estavam no momento da conclusão.
export interface AEPConcluida {
  id: string;
  projetoId: string;
  metadata: AEPDocMetadata;
  entries: AEPEntry[];
  images: ErgoImage[];
  criadoEm: string;
  concluidoEm: string;
}

export const createAEPConcluida = (
  projetoId: string,
  metadata: AEPDocMetadata,
  entries: AEPEntry[],
  images: ErgoImage[],
  idExistente?: string,
  criadoEmExistente?: string
): AEPConcluida => ({
  id:
    idExistente ||
    "aepc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
  projetoId,
  metadata,
  entries,
  images,
  criadoEm: criadoEmExistente || new Date().toISOString(),
  concluidoEm: new Date().toISOString(),
});
