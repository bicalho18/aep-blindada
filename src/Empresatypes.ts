// ==========================================================================
// TIPOS — EMPRESA (CLIENTE DO ERGONOMISTA)
// Etapa 2 da arquitetura multi-tenant (Ergonomista → Empresa → Projeto → AEP/AET)
// ==========================================================================

export type StatusEmpresa = "Ativo" | "Pausado" | "Concluído";

export interface Empresa {
  id: string;

  // Dados cadastrais
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  endereco: string;
  cidade: string;
  estado: string;
  telefone: string;
  email: string;
  responsavel: string;
  cargoResponsavel: string;
  logoUrl?: string;
  observacoes: string;

  // Indicadores exibidos no card do Dashboard Principal
  status: StatusEmpresa;
  quantidadeAEP: number;
  quantidadeAET: number;
  progresso: number; // 0 a 100

  // Rastreabilidade
  criadoEm: string; // ISO date-time
  atualizadoEm: string; // ISO date-time
}

export const createEmptyEmpresa = (): Empresa => ({
  // A coluna "id" no Supabase é do tipo uuid — por isso o id já é gerado
  // no formato UUID (crypto.randomUUID()), em vez do formato de string
  // livre usado antes da migração para banco real.
  id: crypto.randomUUID(),
  razaoSocial: "",
  nomeFantasia: "",
  cnpj: "",
  endereco: "",
  cidade: "",
  estado: "",
  telefone: "",
  email: "",
  responsavel: "",
  cargoResponsavel: "",
  logoUrl: "",
  observacoes: "",
  status: "Ativo",
  quantidadeAEP: 0,
  quantidadeAET: 0,
  progresso: 0,
  criadoEm: new Date().toISOString(),
  atualizadoEm: new Date().toISOString(),
});

export const STATUS_EMPRESA_OPTIONS: StatusEmpresa[] = [
  "Ativo",
  "Pausado",
  "Concluído",
];

export const getStatusEmpresaColor = (status: StatusEmpresa): string => {
  switch (status) {
    case "Ativo":
      return "bg-green-600 text-white";
    case "Pausado":
      return "bg-amber-500 text-slate-900";
    case "Concluído":
      return "bg-slate-500 text-white";
  }
};
