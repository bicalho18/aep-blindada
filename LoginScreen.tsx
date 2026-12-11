import React, { useState } from "react";
import { LogIn, Lock, Mail, User as UserIcon, X } from "lucide-react";
import { supabase } from "./supabaseClient";

// ==========================================================================
// TELA DE LOGIN — AGORA COM AUTENTICAÇÃO REAL (Supabase Auth)
// Substitui o mock da Etapa 1. A sessão persiste entre recarregamentos de
// página (o App.tsx verifica isso no carregamento — ver useEffect lá).
// ==========================================================================

export interface ErgonomistaUser {
  id: string;
  nome: string;
  email: string;
  role: "admin" | "ergonomista";
  plano: "starter" | "professional" | "enterprise";
  statusConta: "pendente_aprovacao" | "ativo" | "suspenso";
}

interface LoginScreenProps {
  onLogin: (user: ErgonomistaUser) => void;
  onVoltar?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  onVoltar,
}) => {
  const [modo, setModo] = useState<"entrar" | "cadastrar">("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [avisoConfirmacao, setAvisoConfirmacao] = useState(false);

  const handleEntrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!email.trim() || !senha.trim()) {
      setErro("Preencha e-mail e senha para continuar.");
      return;
    }
    setCarregando(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: senha,
    });
    setCarregando(false);

    if (error) {
      setErro(
        error.message === "Invalid login credentials"
          ? "E-mail ou senha incorretos."
          : error.message
      );
      return;
    }

    if (data.user) {
      // Busca nome, papel, plano e status da conta cadastrados no perfil;
      // usa valores padrão como reserva caso algo falhe.
      const { data: perfil } = await supabase
        .from("profiles")
        .select("nome, role, plano, status_conta")
        .eq("id", data.user.id)
        .single();

      onLogin({
        id: data.user.id,
        nome: perfil?.nome || data.user.email?.split("@")[0] || "Ergonomista",
        email: data.user.email || email.trim(),
        role: (perfil?.role as "admin" | "ergonomista") || "ergonomista",
        plano:
          (perfil?.plano as "starter" | "professional" | "enterprise") ||
          "starter",
        statusConta:
          (perfil?.status_conta as
            | "pendente_aprovacao"
            | "ativo"
            | "suspenso") || "ativo",
      });
    }
  };

  const handleCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setErro("Preencha nome, e-mail e senha para continuar.");
      return;
    }
    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    setCarregando(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: senha,
      options: { data: { nome: nome.trim() } },
    });
    setCarregando(false);

    if (error) {
      setErro(error.message);
      return;
    }

    // Se a confirmação de e-mail estiver habilitada no projeto Supabase,
    // ainda não haverá sessão ativa — avisamos o usuário em vez de travar.
    if (data.session) {
      onLogin({
        id: data.user?.id ?? "",
        nome: nome.trim(),
        email: email.trim(),
        role: "ergonomista",
        plano: "starter",
        statusConta: "pendente_aprovacao",
      });
    } else {
      setAvisoConfirmacao(true);
    }
  };

  if (avisoConfirmacao) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 space-y-4 text-center">
          <div className="mx-auto bg-blue-800 w-12 h-12 rounded-xl flex items-center justify-center text-white">
            <Mail className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            Confirme seu e-mail
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Enviamos um link de confirmação para <strong>{email}</strong>.
            Depois de confirmar, volte aqui e faça login normalmente.
          </p>
          <button
            onClick={() => {
              setAvisoConfirmacao(false);
              setModo("entrar");
            }}
            className="w-full bg-blue-800 hover:bg-blue-900 text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors"
          >
            Voltar para o login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 space-y-6 relative">
        {/* Botão Voltar (opcional) */}
        {onVoltar && (
          <button
            onClick={onVoltar}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Voltar à página inicial"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="text-center space-y-1">
          <div className="mx-auto bg-blue-800 w-12 h-12 rounded-xl flex items-center justify-center text-white">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            ErgoSentry <span className="text-blue-800 font-light">GRO</span>
          </h1>
          <p className="text-xs text-slate-500">
            {modo === "entrar"
              ? "Acesso do Ergonomista"
              : "Criar conta de Ergonomista"}
          </p>
        </div>

        <form
          onSubmit={modo === "entrar" ? handleEntrar : handleCadastrar}
          className="space-y-4"
        >
          {modo === "cadastrar" && (
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Nome
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              E-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@consultoria.com.br"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          {erro && (
            <p className="text-[11px] text-red-600 font-semibold">{erro}</p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-blue-800 hover:bg-blue-900 disabled:opacity-60 text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors"
          >
            {carregando
              ? "Aguarde..."
              : modo === "entrar"
              ? "Entrar"
              : "Criar Conta"}
          </button>
        </form>

        <button
          onClick={() => {
            setErro("");
            setModo(modo === "entrar" ? "cadastrar" : "entrar");
          }}
          className="w-full text-[11px] text-slate-500 hover:text-blue-800 text-center transition-colors"
        >
          {modo === "entrar"
            ? "Ainda não tem conta? Criar conta"
            : "Já tem conta? Fazer login"}
        </button>
      </div>
    </div>
  );
};

export default LoginScreen;
