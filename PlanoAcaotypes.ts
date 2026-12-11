// ==========================================================================
// TIPOS — PLANO DE AÇÃO DA AEP (por projeto)
// Sistema irmão do PlanoAcaoPsicossocial (Gestaopsicossocialtypes.ts), mas
// separado por decisão consciente do usuário — cada frente (AEP e
// Psicossocial) tem seu próprio plano de ação, com sua própria origem de
// sugestões automáticas.
// ==========================================================================

export type StatusAcaoAEP =
  | "pendente"
  | "em_andamento"
  | "concluido"
  | "atrasado";

export type PrioridadeAcaoAEP = "baixa" | "media" | "alta" | "critica";

export const STATUS_ACAO_AEP_OPTIONS: StatusAcaoAEP[] = [
  "pendente",
  "em_andamento",
  "concluido",
];

export const PRIORIDADE_ACAO_AEP_OPTIONS: PrioridadeAcaoAEP[] = [
  "baixa",
  "media",
  "alta",
  "critica",
];

export interface EventoHistoricoAcaoAEP {
  id: string;
  data: string; // ISO date-time
  tipo: "criacao" | "status_mudanca" | "comentario";
  usuario: string;
  descricao: string;
}

export interface AcaoAEP {
  id: string;
  projetoId: string;
  // Rastreabilidade — se a ação nasceu de um Perigo específico da AEP.
  perigoId?: string;
  macroAreaId?: string;
  problema: string; // o risco/perigo em questão
  acao: string; // o que precisa ser feito
  responsavel: string;
  prioridade: PrioridadeAcaoAEP;
  prazo: string; // ISO date
  status: StatusAcaoAEP;
  criadoEm: string;
  atualizadoEm: string;
  historico: EventoHistoricoAcaoAEP[];
}

export const createEmptyAcaoAEP = (
  projetoId: string,
  dadosIniciais?: Partial<
    Pick<AcaoAEP, "problema" | "macroAreaId" | "perigoId" | "prioridade">
  >
): AcaoAEP => {
  const agora = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    projetoId,
    perigoId: dadosIniciais?.perigoId,
    macroAreaId: dadosIniciais?.macroAreaId,
    problema: dadosIniciais?.problema || "",
    acao: "",
    responsavel: "",
    prioridade: dadosIniciais?.prioridade || "media",
    prazo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10),
    status: "pendente",
    criadoEm: agora,
    atualizadoEm: agora,
    historico: [
      {
        id: crypto.randomUUID(),
        data: agora,
        tipo: "criacao",
        usuario: "Sistema",
        descricao: "Ação criada.",
      },
    ],
  };
};

// Calcula o status "de verdade" — se passou do prazo e não foi concluída,
// mostra como atrasada, mesmo que o campo status ainda diga "pendente" ou
// "em_andamento" (mesmo padrão já usado no Psicossocial).
export function calcularStatusEfetivoAcaoAEP(acao: {
  status: string;
  prazo: string;
}): StatusAcaoAEP {
  if (acao.status === "concluido") return "concluido";
  const hoje = new Date().toISOString().slice(0, 10);
  if (acao.prazo && acao.prazo < hoje) return "atrasado";
  return acao.status as StatusAcaoAEP;
}
