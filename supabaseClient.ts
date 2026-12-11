import { createClient } from "@supabase/supabase-js";

// ==========================================================================
// CLIENTE SUPABASE — Fase 1 da migração de persistência.
// Requer 2 variáveis de ambiente configuradas no CodeSandbox:
//   REACT_APP_SUPABASE_URL
//   REACT_APP_SUPABASE_ANON_KEY
// (Project Settings → API, dentro do seu projeto em supabase.com)
// ==========================================================================

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.error(
    "Supabase não configurado: defina REACT_APP_SUPABASE_URL e REACT_APP_SUPABASE_ANON_KEY nas variáveis de ambiente do CodeSandbox."
  );
}

export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key"
);
