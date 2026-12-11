import type { Questionario, Pergunta } from "./Gestaopsicossocialtypes";
import { SENTIDO_SUBESCALAS_MEDIA_PT } from "./Gestaopsicossocialdata";

// ==========================================================================
// CÁLCULO OFICIAL COPSOQ II — VERSÃO MÉDIA
// Extraído para um arquivo compartilhado porque duas frentes precisam do
// mesmo cálculo: a tela de Gestão Psicossocial (GestaoPsicossocial.tsx) e a
// integração de achados psicossociais na AEP (psicossocialParaAep.ts).
// Método: média bruta por subescala (só os itens 42 e 45 são invertidos,
// conforme Manual COPSOQ II — Versão Portuguesa, 2013), classificação pelos
// tercis oficiais (2,33 e 3,66 numa escala 1-5).
// ==========================================================================

// Tercis oficiais (2,33 e 3,66 numa escala 1-5) convertidos para a escala
// 0-100 usada nas telas do sistema: (2,33-1)/4*100 ≈ 33,25 e (3,66-1)/4*100 ≈ 66,5.
export const TERCIL_BAIXO_0A100 = 33.25;
export const TERCIL_ALTO_0A100 = 66.5;

export function classificarPorTercisComSentido(
  escore0a100: number,
  sentido: "positivo" | "negativo"
): "verde" | "amarela" | "vermelho" {
  if (sentido === "negativo") {
    if (escore0a100 <= TERCIL_BAIXO_0A100) return "verde";
    if (escore0a100 <= TERCIL_ALTO_0A100) return "amarela";
    return "vermelho";
  }
  if (escore0a100 >= TERCIL_ALTO_0A100) return "verde";
  if (escore0a100 >= TERCIL_BAIXO_0A100) return "amarela";
  return "vermelho";
}

export interface EscoreSubescala {
  nomeSubescala: string;
  dominioId: string;
  dominioNome: string;
  mediaBruta: number; // escala 1-5, bruta (método oficial)
  escore0a100: number;
  sentido: "positivo" | "negativo";
  nivelRisco: "verde" | "amarela" | "vermelho";
  totalRespostas: number;
}

export function calcularEscoresPorSubescalaMediaPT(
  respostasBrutas: Record<string, number>[],
  questionario: Questionario
): EscoreSubescala[] {
  const resultado: EscoreSubescala[] = [];

  questionario.dominios.forEach((dominio) => {
    const perguntasDoDominio = questionario.perguntas.filter(
      (p) => p.dominioId === dominio.id
    );
    const subescalas = new Map<string, Pergunta[]>();
    perguntasDoDominio.forEach((p) => {
      const chave = p.dimensaoNome || p.id;
      if (!subescalas.has(chave)) subescalas.set(chave, []);
      subescalas.get(chave)!.push(p);
    });

    subescalas.forEach((perguntasSubescala, nomeSubescala) => {
      let soma = 0;
      let contagem = 0;
      for (const resposta of respostasBrutas) {
        for (const pergunta of perguntasSubescala) {
          const valor = resposta[pergunta.id];
          if (typeof valor === "number") {
            const valorAjustado = pergunta.invertida ? 6 - valor : valor;
            soma += valorAjustado;
            contagem++;
          }
        }
      }
      if (contagem === 0) return;

      const mediaBruta = soma / contagem;
      const escore0a100 = ((mediaBruta - 1) / 4) * 100;
      const sentido = SENTIDO_SUBESCALAS_MEDIA_PT[nomeSubescala] || "negativo";

      resultado.push({
        nomeSubescala,
        dominioId: dominio.id,
        dominioNome: dominio.nome,
        mediaBruta,
        escore0a100,
        sentido,
        nivelRisco: classificarPorTercisComSentido(escore0a100, sentido),
        totalRespostas: contagem,
      });
    });
  });

  return resultado;
}

export interface EscoreDominio {
  dominioId: string;
  dominioNome: string;
  cor?: string;
  escore: number; // 0-100, onde MAIOR = MAIS RISCO (normalizado entre subescalas)
  nivelRisco: "verde" | "amarela" | "laranja" | "vermelho";
  totalRespostas: number;
}

export function calcularEscoresPorDominioMediaPT(
  respostasBrutas: Record<string, number>[],
  questionario: Questionario
): EscoreDominio[] {
  const porSubescala = calcularEscoresPorSubescalaMediaPT(
    respostasBrutas,
    questionario
  );

  return questionario.dominios.map((dominio) => {
    const subescalasDoDominio = porSubescala.filter(
      (e) => e.dominioId === dominio.id
    );

    let somaRiscoNormalizado = 0;
    let totalRespostas = 0;

    subescalasDoDominio.forEach((e) => {
      // Normaliza pra "quanto maior, mais risco" só pra permitir agregar
      // subescalas de sentidos diferentes num único número por domínio.
      const riscoNormalizado =
        e.sentido === "negativo" ? e.escore0a100 : 100 - e.escore0a100;
      somaRiscoNormalizado += riscoNormalizado;
      totalRespostas += e.totalRespostas;
    });

    const escoreDominio =
      subescalasDoDominio.length > 0
        ? Math.round(somaRiscoNormalizado / subescalasDoDominio.length)
        : 0;

    return {
      dominioId: dominio.id,
      dominioNome: dominio.nome,
      cor: dominio.cor,
      escore: escoreDominio,
      nivelRisco:
        subescalasDoDominio.length > 0
          ? classificarPorTercisComSentido(escoreDominio, "negativo")
          : "verde",
      totalRespostas,
    };
  });
}
