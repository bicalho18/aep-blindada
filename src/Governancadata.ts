// ==========================================================================
// GOVERNANÇA DA AEP — Plano de Ação, Histórico Auditável e Score de Completude
// ==========================================================================
// Este módulo transforma recomendações de texto livre em OBJETOS rastreáveis
// (responsável, prazo, status, histórico de alterações) e calcula um score
// objetivo de o quão "defensável" uma avaliação está diante de fiscalização
// do MTE ou de ação do MPT — a NR-17 (17.3.7) exige retenção do laudo de AET
// por 20 anos e (17.3.8) que o trabalhador seja ouvido durante a AEP/AET.
// ==========================================================================

export type StatusPlanoAcao = "pendente" | "em_andamento" | "concluido" | "atrasado";

export interface EventoHistorico {
  id: string;
  data: string; // timestamp ISO
  autor: string;
  acao: string;
}

export interface PlanoDeAcao {
  id: string;
  aepEntryId: string;
  descricao: string;
  controleVinculadoId?: string; // liga ao catálogo ControleErgonomico da Biblioteca (opcional)
  responsavel: string;
  prazo: string; // data ISO (yyyy-mm-dd)
  status: StatusPlanoAcao;
  dataConclusao?: string;
  evidencias: string[]; // nomes/descrições de evidência anexada (placeholder — upload real é evolução futura)
  historico: EventoHistorico[];
}

export const createEmptyPlanoDeAcao = (aepEntryId: string): PlanoDeAcao => {
  const agora = new Date().toISOString();
  return {
    id: "plano_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
    aepEntryId,
    descricao: "",
    responsavel: "",
    prazo: "",
    status: "pendente",
    evidencias: [],
    historico: [{ id: "evt_" + Date.now(), data: agora, autor: "Sistema", acao: "Plano de ação criado" }],
  };
};

// Status "atrasado" é calculado, não armazenado — evita inconsistência entre
// o status salvo e a data atual.
export const calcularStatusEfetivo = (p: PlanoDeAcao): StatusPlanoAcao => {
  if (p.status === "concluido") return "concluido";
  if (!p.prazo) return p.status;
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const prazoData = new Date(p.prazo + "T00:00:00");
  if (prazoData < hoje) return "atrasado";
  return p.status;
};

export const registrarEvento = (p: PlanoDeAcao, autor: string, acao: string): PlanoDeAcao => ({
  ...p,
  historico: [
    ...p.historico,
    { id: "evt_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5), data: new Date().toISOString(), autor, acao },
  ],
});

export const STATUS_LABELS: Record<StatusPlanoAcao, { label: string; cor: string }> = {
  pendente: { label: "Pendente", cor: "bg-slate-100 text-slate-700 border-slate-300" },
  em_andamento: { label: "Em Andamento", cor: "bg-blue-100 text-blue-800 border-blue-300" },
  concluido: { label: "Concluído", cor: "bg-green-100 text-green-800 border-green-300" },
  atrasado: { label: "Atrasado", cor: "bg-red-100 text-red-800 border-red-300" },
};

// ==========================================================================
// SCORE DE COMPLETUDE / DEFENSABILIDADE
// ==========================================================================
export interface ItemCompletude {
  chave: string;
  label: string;
  atendido: boolean;
  peso: number;
}

export interface ScoreCompletude {
  pontuacao: number; // 0-100
  itens: ItemCompletude[];
  nivel: "incompleto" | "basico" | "defensavel" | "robusto";
}

export interface ParametrosCompletude {
  temFonteCircunstancia: boolean;
  temMetodoAplicado: boolean;
  temPlanoDeAcaoComPrazo: boolean;
  temEvidencia: boolean;
  trabalhadorOuvido: boolean;
}

export const calcularScoreCompletude = (p: ParametrosCompletude): ScoreCompletude => {
  const itens: ItemCompletude[] = [
    { chave: "fonte_circunstancia", label: "Fonte e circunstância caracterizadas", atendido: p.temFonteCircunstancia, peso: 20 },
    { chave: "metodo_aplicado", label: "Método ergonômico aplicado", atendido: p.temMetodoAplicado, peso: 25 },
    { chave: "plano_prazo", label: "Plano de ação com prazo e responsável", atendido: p.temPlanoDeAcaoComPrazo, peso: 25 },
    { chave: "evidencia", label: "Evidência registrada (foto/documento)", atendido: p.temEvidencia, peso: 15 },
    { chave: "trabalhador_ouvido", label: "Participação do trabalhador registrada (NR-17, 17.3.8)", atendido: p.trabalhadorOuvido, peso: 15 },
  ];
  const pontuacao = itens.reduce((acc, i) => acc + (i.atendido ? i.peso : 0), 0);
  let nivel: ScoreCompletude["nivel"] = "incompleto";
  if (pontuacao >= 90) nivel = "robusto";
  else if (pontuacao >= 65) nivel = "defensavel";
  else if (pontuacao >= 35) nivel = "basico";
  return { pontuacao, itens, nivel };
};

export const NIVEL_COMPLETUDE_CORES: Record<ScoreCompletude["nivel"], { bg: string; text: string; border: string; label: string }> = {
  incompleto: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", label: "Incompleto" },
  basico: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", label: "Básico" },
  defensavel: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", label: "Defensável" },
  robusto: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", label: "Robusto" },
};
