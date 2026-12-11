// ==========================================================================
// TIPOS — PROJETO (DENTRO DE UMA EMPRESA)
// Etapa 3 da arquitetura multi-tenant (Ergonomista → Empresa → Projeto → AEP/AET)
// ==========================================================================

export type StatusProjeto =
  | "Planejamento"
  | "Em Andamento"
  | "Pausado"
  | "Concluído";

export interface Projeto {
  id: string;
  empresaId: string; // vínculo com a Empresa (Etapa 2)

  // Configuração do Projeto
  nome: string;
  data: string; // data de início, formato yyyy-mm-dd
  responsavel: string;
  consultor: string;
  objetivos: string;
  escopo: string;
  qtdPrevistaAEP: number;
  qtdPrevistaAET: number;
  prazo: string; // formato yyyy-mm-dd
  status: StatusProjeto;

  // Rastreabilidade
  criadoEm: string;
  atualizadoEm: string;
}

export const createEmptyProjeto = (empresaId: string): Projeto => ({
  // A coluna "id" no Supabase é do tipo uuid — por isso o id já é gerado
  // no formato UUID (crypto.randomUUID()), em vez do formato de string
  // livre usado antes da migração para banco real.
  id: crypto.randomUUID(),
  empresaId,
  nome: "",
  data: new Date().toISOString().slice(0, 10),
  responsavel: "",
  consultor: "",
  objetivos: "",
  escopo: "",
  qtdPrevistaAEP: 0,
  qtdPrevistaAET: 0,
  prazo: "",
  status: "Planejamento",
  criadoEm: new Date().toISOString(),
  atualizadoEm: new Date().toISOString(),
});

export const STATUS_PROJETO_OPTIONS: StatusProjeto[] = [
  "Planejamento",
  "Em Andamento",
  "Pausado",
  "Concluído",
];

export const getStatusProjetoColor = (status: StatusProjeto): string => {
  switch (status) {
    case "Planejamento":
      return "bg-slate-500 text-white";
    case "Em Andamento":
      return "bg-blue-800 text-white";
    case "Pausado":
      return "bg-amber-500 text-slate-900";
    case "Concluído":
      return "bg-green-600 text-white";
  }
};
