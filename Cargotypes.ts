// ==========================================================================
// TIPOS — CARGO (dentro de um Projeto)
// Etapa 7: Empresa → Projeto → Cadastrar Cargos → Criar AEP → Criar AET
// ==========================================================================

export type StatusCargo = "Não Avaliado" | "Em Avaliação" | "Avaliado";

export interface Cargo {
  id: string;
  projetoId: string;

  nome: string;
  setor: string;
  descricaoTarefa: string;
  quantidadeTrabalhadores: number;
  status: StatusCargo;
  observacoes: string;

  criadoEm: string;
  atualizadoEm: string;
}

export const createEmptyCargo = (projetoId: string): Cargo => ({
  // A coluna "id" no Supabase é do tipo uuid — por isso o id já é gerado
  // no formato UUID (crypto.randomUUID()), em vez do formato de string
  // livre usado antes da migração para banco real.
  id: crypto.randomUUID(),
  projetoId,
  nome: "",
  setor: "",
  descricaoTarefa: "",
  quantidadeTrabalhadores: 1,
  status: "Não Avaliado",
  observacoes: "",
  criadoEm: new Date().toISOString(),
  atualizadoEm: new Date().toISOString(),
});

export const STATUS_CARGO_OPTIONS: StatusCargo[] = [
  "Não Avaliado",
  "Em Avaliação",
  "Avaliado",
];

export const getStatusCargoColor = (status: StatusCargo): string => {
  switch (status) {
    case "Não Avaliado":
      return "bg-slate-400 text-white";
    case "Em Avaliação":
      return "bg-amber-500 text-slate-900";
    case "Avaliado":
      return "bg-green-600 text-white";
  }
};
