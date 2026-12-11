import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./supabaseClient";

// ==========================================================================
// HOOK GENÉRICO — PERSISTÊNCIA NA TABELA "projeto_dados" (chave/valor JSONB)
// Última etapa da migração Supabase (ver handoff, seção 5): AEP, AET,
// Ferramentas (RULA/NIOSH/NASA-TLX/Moore&Garg/Rodgers/NHO11) e Gestão
// Psicossocial usam esta tabela genérica em vez de tabelas relacionais
// dedicadas, porque suas estruturas são profundamente aninhadas.
//
// Este hook tem a MESMA assinatura de useState — [valor, setValor] — para
// que cada módulo de negócio (RULA, NIOSH, AET, Psicossocial etc.) continue
// funcionando exatamente como antes, sem nenhuma alteração na sua lógica.
// Por trás dos panos, ele:
//   1. Carrega o valor salvo da chave sempre que o projeto muda.
//   2. Salva automaticamente no Supabase (com debounce de 600ms) sempre
//      que o valor é atualizado — assim digitar em um campo de texto não
//      dispara uma escrita no banco a cada tecla.
// ==========================================================================

export function useProjetoDado<T>(
  projetoId: string | undefined,
  chave: string,
  valorPadrao: T
): [T, (updater: T | ((prev: T) => T)) => void] {
  const [valor, setValorState] = useState<T>(valorPadrao);
  const valorRef = useRef<T>(valorPadrao);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Carrega o valor salvo da chave sempre que o projeto (ou a chave) muda.
  useEffect(() => {
    valorRef.current = valorPadrao;
    setValorState(valorPadrao);

    if (!projetoId) return;

    let cancelado = false;

    const carregar = async () => {
      const { data, error } = await supabase
        .from("projeto_dados")
        .select("valor")
        .eq("projeto_id", projetoId)
        .eq("chave", chave)
        .maybeSingle();

      if (cancelado) return;

      if (error) {
        console.error(
          `Erro ao carregar "${chave}" do projeto ${projetoId}:`,
          error.message
        );
        return;
      }

      const valorCarregado = (data?.valor as T) ?? valorPadrao;
      valorRef.current = valorCarregado;
      setValorState(valorCarregado);
    };

    carregar();

    return () => {
      cancelado = true;
    };
    // valorPadrao é intencionalmente omitido: só queremos recarregar quando
    // o projeto ou a chave mudam, não a cada re-render com um novo objeto
    // "padrão" recalculado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projetoId, chave]);

  const salvarComDebounce = useCallback(
    (novoValor: T) => {
      if (!projetoId) return;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        const { error } = await supabase.from("projeto_dados").upsert(
          {
            projeto_id: projetoId,
            chave,
            valor: novoValor as any,
            atualizado_em: new Date().toISOString(),
          },
          { onConflict: "projeto_id,chave" }
        );
        if (error) {
          console.error(
            `Erro ao salvar "${chave}" do projeto ${projetoId}:`,
            error.message
          );
        }
      }, 600);
    },
    [projetoId, chave]
  );

  const setValor = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const novoValor =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(valorRef.current)
          : updater;
      valorRef.current = novoValor;
      setValorState(novoValor);
      salvarComDebounce(novoValor);
    },
    [salvarComDebounce]
  );

  return [valor, setValor];
}
