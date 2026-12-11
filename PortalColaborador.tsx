import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "./supabaseClient";
import { QUESTIONARIOS_DISPONIVEIS } from "./Gestaopsicossocialdata";
import { LOGO_FUNDO_CLARO } from "./brandAssets";

// ==========================================================================
// PORTAL DO COLABORADOR — resposta anônima ao COPSOQ II, sem necessidade de
// login. Acessado via link/QR code gerado na aba "Campanhas & Aplicação".
//
// Arquitetura: o link já carrega campanhaId + questionarioId na própria URL
// (o conteúdo do questionário é estático no app, não vem do banco — só a
// RESPOSTA precisa ser persistida, na tabela "respostas_psicossociais",
// que aceita INSERT público mas só permite leitura autenticada).
// ==========================================================================

interface PortalColaboradorProps {
  campanhaId: string;
  questionarioId: string;
  nomeCampanha: string;
}

export const PortalColaborador: React.FC<PortalColaboradorProps> = ({
  campanhaId,
  questionarioId,
  nomeCampanha,
}) => {
  const questionario = useMemo(
    () => QUESTIONARIOS_DISPONIVEIS.find((q) => q.id === questionarioId),
    [questionarioId]
  );

  const [etapa, setEtapa] = useState<
    "intro" | "perguntas" | "enviando" | "concluido" | "erro"
  >("intro");
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, number>>({});

  const perguntas = questionario?.perguntas || [];
  const perguntaAtual = perguntas[indiceAtual];
  const progresso =
    perguntas.length > 0
      ? Math.round(((indiceAtual + 1) / perguntas.length) * 100)
      : 0;

  const handleResponder = (valor: number) => {
    if (!perguntaAtual) return;
    setRespostas((prev) => ({ ...prev, [perguntaAtual.id]: valor }));
    if (indiceAtual < perguntas.length - 1) {
      setTimeout(() => setIndiceAtual((i) => i + 1), 200);
    }
  };

  const handleVoltar = () => {
    if (indiceAtual > 0) setIndiceAtual((i) => i - 1);
  };

  const handleEnviar = async () => {
    setEtapa("enviando");
    const { error } = await supabase.from("respostas_psicossociais").insert({
      campanha_id: campanhaId,
      questionario_id: questionarioId,
      respostas,
    });
    if (error) {
      console.error("Erro ao enviar resposta:", error.message);
      setEtapa("erro");
      return;
    }
    setEtapa("concluido");
  };

  const todasRespondidas =
    perguntas.length > 0 &&
    perguntas.every((p) => respostas[p.id] !== undefined);

  // ========== QUESTIONÁRIO NÃO ENCONTRADO (link inválido/malformado) ==========
  if (!questionario) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full text-center space-y-3">
          <p className="text-sm font-bold text-slate-900">Link inválido</p>
          <p className="text-xs text-slate-500">
            Este link de pesquisa não é válido ou expirou. Peça um novo link
            para o responsável pela campanha.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Cabeçalho minimalista */}
      <header className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between">
        <img
          src={LOGO_FUNDO_CLARO}
          alt="ErgoSentry GRO"
          className="h-6 w-auto"
        />
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
          Pesquisa Anônima
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* ========== INTRO ========== */}
          {etapa === "intro" && (
            <div className="bg-white rounded-2xl shadow-xl p-6 space-y-4 text-center">
              <h1 className="text-lg font-bold text-slate-900">
                {nomeCampanha || "Avaliação Psicossocial"}
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                Este questionário é <strong>totalmente anônimo</strong>. Suas
                respostas não são vinculadas ao seu nome ou identidade — apenas
                ao resultado agregado da sua empresa.
              </p>
              <div className="bg-slate-50 rounded-lg p-3 text-left space-y-1">
                <p className="text-[11px] text-slate-600">
                  📋 {questionario.nome}
                </p>
                <p className="text-[11px] text-slate-600">
                  ⏱️ Aproximadamente {Math.ceil(perguntas.length * 0.25)}{" "}
                  minuto(s) — {perguntas.length} perguntas
                </p>
              </div>
              <button
                onClick={() => setEtapa("perguntas")}
                className="w-full bg-[#1E63FF] hover:bg-[#1650cc] text-white py-3 rounded-xl text-sm font-bold transition-colors duration-150"
              >
                Começar
              </button>
            </div>
          )}

          {/* ========== PERGUNTAS (uma por vez, mobile-first) ========== */}
          {etapa === "perguntas" && perguntaAtual && (
            <div className="bg-white rounded-2xl shadow-xl p-6 space-y-5">
              {/* Barra de progresso */}
              <div>
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold mb-1.5">
                  <span>
                    Pergunta {indiceAtual + 1} de {perguntas.length}
                  </span>
                  <span>{progresso}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-1.5 bg-gradient-to-r from-[#1E63FF] to-[#18C29C] rounded-full transition-all duration-300"
                    style={{ width: `${progresso}%` }}
                  />
                </div>
              </div>

              {perguntaAtual.dimensaoNome && (
                <p className="text-[10px] font-bold text-[#1E63FF] uppercase tracking-wide">
                  {perguntaAtual.dimensaoNome}
                </p>
              )}

              <p className="text-base font-semibold text-slate-900 leading-snug">
                {perguntaAtual.texto}
              </p>

              {/* Escala de resposta (1 a 5) */}
              <div className="space-y-2">
                {(
                  perguntaAtual.escalaResposta || ["1", "2", "3", "4", "5"]
                ).map((label, idx) => {
                  const valor = idx + 1;
                  const selecionado = respostas[perguntaAtual.id] === valor;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleResponder(valor)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-150 ${
                        selecionado
                          ? "border-[#1E63FF] bg-blue-50 text-[#1650cc]"
                          : "border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Navegação */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={handleVoltar}
                  disabled={indiceAtual === 0}
                  className="text-xs font-semibold text-slate-400 disabled:opacity-30 flex items-center gap-1 hover:text-slate-600"
                >
                  <ChevronLeft className="w-4 h-4" /> Voltar
                </button>

                {indiceAtual === perguntas.length - 1 && todasRespondidas && (
                  <button
                    onClick={handleEnviar}
                    className="bg-[#18C29C] hover:bg-[#14a888] text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors duration-150"
                  >
                    Enviar Respostas
                  </button>
                )}

                {indiceAtual < perguntas.length - 1 &&
                  respostas[perguntaAtual.id] !== undefined && (
                    <button
                      onClick={() => setIndiceAtual((i) => i + 1)}
                      className="text-xs font-semibold text-[#1E63FF] flex items-center gap-1 hover:text-[#1650cc]"
                    >
                      Próxima <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
              </div>
            </div>
          )}

          {/* ========== ENVIANDO ========== */}
          {etapa === "enviando" && (
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#1E63FF] animate-spin mx-auto" />
              <p className="text-sm text-slate-600">
                Enviando suas respostas...
              </p>
            </div>
          )}

          {/* ========== CONCLUÍDO ========== */}
          {etapa === "concluido" && (
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <p className="text-base font-bold text-slate-900">
                Obrigado por participar!
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sua resposta foi registrada de forma anônima e vai ajudar sua
                empresa a melhorar o ambiente de trabalho.
              </p>
            </div>
          )}

          {/* ========== ERRO ========== */}
          {etapa === "erro" && (
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center space-y-3">
              <p className="text-sm font-bold text-red-600">
                Não foi possível enviar
              </p>
              <p className="text-xs text-slate-500">
                Verifique sua conexão e tente novamente.
              </p>
              <button
                onClick={handleEnviar}
                className="text-xs font-bold text-[#1E63FF] hover:underline"
              >
                Tentar novamente
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="text-center py-4">
        <p className="text-[10px] text-slate-300">Powered by ErgoSentry GRO</p>
      </footer>
    </div>
  );
};

export default PortalColaborador;
