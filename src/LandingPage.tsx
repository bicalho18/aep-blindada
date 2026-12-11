import React, { useState } from "react";
import {
  Menu,
  X,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  BarChart3,
  Users,
  Zap,
  Shield,
  ClipboardList,
  Briefcase,
  Heart,
  Gauge,
} from "lucide-react";
import {
  LOGO_FUNDO_CLARO,
  LOGO_FUNDO_ESCURO,
  DASHBOARD_MOCKUP,
} from "./brandAssets";

// ==========================================================================
// LANDING PAGE — APRESENTAÇÃO INSTITUCIONAL DO ERGOSENTRY GRO
// v2: logomarca redesenhada (fita contínua — equilíbrio/movimento/vigilância)
// + hero visual mais robusto (mockup de dashboard) + tipografia com mais
// hierarquia + micro-animações discretas.
// ==========================================================================

interface LandingPageProps {
  onEntrar: () => void;
  onCriarConta: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEntrar,
  onCriarConta,
}) => {
  const [menuAberto, setMenuAberto] = useState(false);
  const [faqAberto, setFaqAberto] = useState<number | null>(null);

  // =========== LOGOMARCA REAL (extraída da peça de identidade visual) ===========
  const LogoErgoSentry: React.FC<{ dark?: boolean }> = ({ dark }) => (
    <img
      src={dark ? LOGO_FUNDO_ESCURO : LOGO_FUNDO_CLARO}
      alt="ErgoSentry GRO"
      className="h-8 w-auto object-contain"
    />
  );

  return (
    <div
      className="w-full bg-white overflow-hidden"
      style={{ fontFamily: "Manrope, system-ui, sans-serif" }}
    >
      {/* ===== HEADER / NAVEGAÇÃO ===== */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <LogoErgoSentry />

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-semibold text-slate-500">
            <a
              href="#modulos"
              className="hover:text-slate-900 transition-colors duration-150"
            >
              Módulos
            </a>
            <a
              href="#beneficios"
              className="hover:text-slate-900 transition-colors duration-150"
            >
              Benefícios
            </a>
            <a
              href="#como-funciona"
              className="hover:text-slate-900 transition-colors duration-150"
            >
              Como Funciona
            </a>
            <a
              href="#planos"
              className="hover:text-slate-900 transition-colors duration-150"
            >
              Planos
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={onEntrar}
              className="px-4 py-2 text-[13px] font-bold text-slate-600 hover:text-slate-900 transition-colors duration-150"
            >
              Entrar
            </button>
            <button
              onClick={onCriarConta}
              className="px-4 py-2.5 text-[13px] font-bold text-white bg-[#1E63FF] hover:bg-[#1650cc] rounded-lg transition-all duration-150 shadow-sm shadow-blue-600/20 hover:shadow-md hover:shadow-blue-600/30"
            >
              Criar Conta
            </button>
          </div>

          <button
            onClick={() => setMenuAberto(!menuAberto)}
            className="md:hidden p-2 text-slate-600"
          >
            {menuAberto ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {menuAberto && (
          <div className="md:hidden border-t border-slate-100 bg-white p-4 space-y-3">
            <a
              href="#modulos"
              className="block text-sm text-slate-600 hover:text-slate-900"
            >
              Módulos
            </a>
            <a
              href="#beneficios"
              className="block text-sm text-slate-600 hover:text-slate-900"
            >
              Benefícios
            </a>
            <a
              href="#como-funciona"
              className="block text-sm text-slate-600 hover:text-slate-900"
            >
              Como Funciona
            </a>
            <a
              href="#planos"
              className="block text-sm text-slate-600 hover:text-slate-900"
            >
              Planos
            </a>
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={onEntrar}
                className="w-full px-4 py-2.5 text-xs font-bold text-slate-700 border border-slate-200 rounded-lg"
              >
                Entrar
              </button>
              <button
                onClick={onCriarConta}
                className="w-full px-4 py-2.5 text-xs font-bold text-white bg-[#1E63FF] rounded-lg"
              >
                Criar Conta
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ===== HERO SECTION ===== */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 lg:pt-24 lg:pb-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Glow decorativo de fundo, discreto */}
        <div className="absolute -top-20 -left-40 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-40 pointer-events-none" />
        <div className="absolute top-40 right-0 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-40 pointer-events-none" />

        <div className="relative space-y-7">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Inteligência · Prevenção · Desempenho
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-slate-900 leading-[1.08] tracking-tight">
            Gestão ergonômica{" "}
            <span className="bg-gradient-to-r from-[#1E63FF] to-[#18C29C] bg-clip-text text-transparent">
              inteligente
            </span>{" "}
            para empresas modernas
          </h1>

          <p className="text-lg text-slate-500 leading-relaxed max-w-lg">
            Análise, monitoramento e controle de riscos ocupacionais em um único
            ecossistema. Conformidade com NR-01, NR-17 e padrões internacionais.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={onCriarConta}
              className="px-6 py-3.5 text-sm font-bold text-white bg-[#1E63FF] hover:bg-[#1650cc] rounded-xl transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5"
            >
              Comece Agora Gratuitamente <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onEntrar}
              className="px-6 py-3.5 text-sm font-bold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-150"
            >
              Agendar Demo
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Sem cartão de crédito · Acesso imediato · Cancele quando quiser
          </p>
        </div>

        {/* ===== HERO VISUAL — IMAGEM REAL DO DASHBOARD ===== */}
        <div className="relative hidden lg:block">
          <div className="relative rounded-2xl shadow-2xl shadow-slate-900/15 border border-slate-100 overflow-hidden">
            <img
              src={DASHBOARD_MOCKUP}
              alt="Dashboard ErgoSentry GRO"
              className="w-full h-auto block"
            />
          </div>

          {/* Card flutuante decorativo */}
          <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl border border-slate-100 p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-900">
                Conformidade NR-01
              </p>
              <p className="text-[9px] text-slate-400">
                Verificada automaticamente
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== MÓDULOS PRINCIPAIS ===== */}
      <section
        id="modulos"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-14">
          <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
            Módulos
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 tracking-tight">
            Tudo Integrado em Um Lugar
          </h2>
          <p className="text-lg text-slate-500">
            Cada etapa da gestão ergonômica, conectada
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: "AEP",
              desc: "Avaliação Ergonômica Preliminar",
              icon: ClipboardList,
            },
            {
              title: "AET",
              desc: "Análise Ergonômica do Trabalho",
              icon: Briefcase,
            },
            {
              title: "Ferramentas",
              desc: "RULA, NIOSH, NASA-TLX, Moore & Garg",
              icon: Gauge,
            },
            {
              title: "Gestão Psicossocial",
              desc: "COPSOQ e saúde mental ocupacional",
              icon: Heart,
            },
          ].map((mod, idx) => (
            <div
              key={idx}
              className="p-6 border border-slate-200 rounded-2xl hover:border-emerald-300 hover:shadow-lg hover:shadow-slate-900/5 transition-all duration-200 group hover:-translate-y-1"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1E63FF] flex items-center justify-center mb-4 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors duration-200">
                <mod.icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                {mod.title}
              </h3>
              <p className="text-[13px] text-slate-500 leading-relaxed">
                {mod.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== BENEFÍCIOS ===== */}
      <section id="beneficios" className="bg-slate-50/70 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
              Benefícios
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 tracking-tight">
              Por Que ErgoSentry GRO?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              "Conformidade total com NR-01, NR-17 e legislação internacional",
              "Dashboard executivo com indicadores em tempo real",
              "Inteligência artificial para identificação de padrões de risco",
              "Integração com sistemas corporativos existentes",
              "Suporte especializado em ergonomia e segurança ocupacional",
              "Rastreabilidade completa e auditoria de todas as avaliações",
            ].map((beneficio, idx) => (
              <div
                key={idx}
                className="flex gap-3 p-4 rounded-xl hover:bg-white transition-colors duration-200"
              >
                <CheckCircle2
                  className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <p className="text-sm text-slate-600 leading-relaxed">
                  {beneficio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COMO FUNCIONA ===== */}
      <section
        id="como-funciona"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-14">
          <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
            Processo
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 tracking-tight">
            Como Funciona
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            {
              num: "01",
              title: "Cadastre sua Empresa",
              desc: "Informações básicas e estrutura",
            },
            {
              num: "02",
              title: "Crie Projetos",
              desc: "Organize por unidade/departamento",
            },
            {
              num: "03",
              title: "Conduza Avaliações",
              desc: "AEP, AET e ferramentas especializadas",
            },
            {
              num: "04",
              title: "Analise Dados",
              desc: "Relatórios e indicadores automáticos",
            },
            {
              num: "05",
              title: "Tome Ações",
              desc: "Planos de controle e monitoramento",
            },
          ].map((step, idx) => (
            <div key={idx} className="relative">
              <span className="text-3xl font-bold text-slate-100 block mb-2">
                {step.num}
              </span>
              <h3 className="font-bold text-sm text-slate-900 mb-1">
                {step.title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {step.desc}
              </p>
              {idx < 4 && (
                <div className="hidden md:block absolute top-3 -right-3 w-6 h-px bg-slate-200" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== PÚBLICO-ALVO ===== */}
      <section className="bg-slate-50/70 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
              Para Quem
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Feito Para Quem Leva Segurança a Sério
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Empresas de Manufatura",
                points: [
                  "Ambientes com alto risco ergonômico",
                  "Múltiplos postos de trabalho",
                  "Necessidade de conformidade NR",
                ],
              },
              {
                title: "Serviços e Logística",
                points: [
                  "Operações de carga/descarga",
                  "Trabalho variável e dinâmico",
                  "Turnos e rodízios frequentes",
                ],
              },
              {
                title: "Consultórios de Ergonomia",
                points: [
                  "Avaliações em múltiplos clientes",
                  "Relatórios padronizados",
                  "Rastreabilidade profissional",
                ],
              },
            ].map((persona, idx) => (
              <div
                key={idx}
                className="p-7 bg-white border border-slate-200 rounded-2xl hover:shadow-lg hover:shadow-slate-900/5 transition-shadow duration-200"
              >
                <h3 className="font-bold text-slate-900 mb-4">
                  {persona.title}
                </h3>
                <ul className="space-y-2.5">
                  {persona.points.map((point, i) => (
                    <li
                      key={i}
                      className="text-sm text-slate-500 flex gap-2 items-start"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"
                        strokeWidth={1.75}
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== DIFERENCIAIS ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
            Diferenciais
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            O Que Nos Torna Únicos
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            {
              icon: Shield,
              title: "Segurança Corporativa",
              desc: "Dados criptografados, backup redundante, conformidade LGPD/GDPR",
            },
            {
              icon: Zap,
              title: "Performance",
              desc: "Plataforma rápida e responsiva, funciona offline, sincronização automática",
            },
            {
              icon: BarChart3,
              title: "Inteligência de Dados",
              desc: "Análise preditiva, identificação de padrões, alertas automáticos",
            },
            {
              icon: Users,
              title: "Colaboração em Equipe",
              desc: "Múltiplos usuários, permissões granulares, histórico de alterações",
            },
          ].map((dif, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-emerald-50 text-[#1E63FF] flex items-center justify-center shrink-0">
                <dif.icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1.5">{dif.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {dif.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CAPTURAS DO SISTEMA ===== */}
      <section className="bg-slate-50/70 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
              Plataforma
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Veja na Prática
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Dashboard Executivo",
                desc: "Visão consolidada de todos os projetos e indicadores em tempo real",
                zoom: "center top",
              },
              {
                title: "AEP — Formulário Inteligente",
                desc: "Interface intuitiva com auto-salvamento e sugestões de engenharia",
                zoom: "left center",
              },
              {
                title: "Relatórios Automáticos",
                desc: "Exportação em PDF, gráficos interativos e histórico completo",
                zoom: "right center",
              },
            ].map((cap, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-slate-900/10 transition-all duration-200 hover:-translate-y-1"
              >
                <div className="aspect-video bg-[#081D34] overflow-hidden">
                  <img
                    src={DASHBOARD_MOCKUP}
                    alt={cap.title}
                    className="w-full h-full object-cover scale-125"
                    style={{ objectPosition: cap.zoom }}
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-slate-900 mb-1">{cap.title}</h3>
                  <p className="text-[13px] text-slate-500 leading-relaxed">
                    {cap.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PLANOS ===== */}
      <section
        id="planos"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-14">
          <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
            Planos
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Simples e Transparentes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {[
            {
              name: "Starter",
              price: "R$ 99",
              period: "/mês",
              desc: "Ideal para consultores independentes",
              features: [
                "Até 5 empresas",
                "Módulo AEP completo",
                "Ferramentas básicas",
                "Suporte por email",
                "Armazenamento 5GB",
              ],
              cta: "Comece Agora",
              destaque: false,
            },
            {
              name: "Professional",
              price: "R$ 299",
              period: "/mês",
              desc: "Para equipes e PMEs",
              features: [
                "Empresas ilimitadas",
                "AEP + AET + Psicossocial",
                "Todas as ferramentas",
                "Suporte prioritário",
                "Armazenamento 100GB",
                "Integrações customizadas",
              ],
              cta: "Começar Teste Grátis",
              destaque: true,
            },
            {
              name: "Enterprise",
              price: "Customizado",
              period: "consulte-nos",
              desc: "Soluções corporativas",
              features: [
                "Tudo do Professional",
                "Consultoria dedicada",
                "SLA customizado",
                "Treinamento completo",
                "API full access",
                "Suporte 24/7",
              ],
              cta: "Agendar Demo",
              destaque: false,
            },
          ].map((plan, idx) => (
            <div
              key={idx}
              className={`p-8 rounded-2xl border transition-all duration-200 ${
                plan.destaque
                  ? "border-[#18C29C] bg-gradient-to-b from-emerald-50/50 to-white shadow-xl shadow-emerald-900/10 lg:scale-105"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-lg"
              }`}
            >
              {plan.destaque && (
                <div className="mb-4 inline-block px-2.5 py-1 bg-[#18C29C] text-white text-[10px] font-bold rounded-full uppercase tracking-wide">
                  Mais Popular
                </div>
              )}
              <h3 className="text-lg font-bold text-slate-900 mb-1.5">
                {plan.name}
              </h3>
              <p className="text-xs text-slate-500 mb-6">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-3xl font-bold text-slate-900 tracking-tight">
                  {plan.price}
                </span>
                <span className="text-xs text-slate-500"> {plan.period}</span>
              </div>
              <button
                className={`w-full px-4 py-3 text-xs font-bold rounded-xl mb-6 transition-all duration-150 ${
                  plan.destaque
                    ? "bg-[#18C29C] text-white hover:bg-[#14a888] shadow-md shadow-emerald-600/20"
                    : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {plan.cta}
              </button>
              <ul className="space-y-3">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex gap-2 text-xs text-slate-600">
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"
                      strokeWidth={1.75}
                    />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="bg-slate-50/70 py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-2">
              FAQ
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Perguntas Frequentes
            </h2>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "Como posso começar a usar ErgoSentry GRO?",
                a: "Crie sua conta gratuitamente em 2 minutos, configure sua empresa e comece a criar projetos. Não é necessário cartão de crédito.",
              },
              {
                q: "Meus dados estão seguros?",
                a: "Sim. Usamos criptografia AES-256, servidores redundantes, backups automáticos e conformidade com LGPD/GDPR.",
              },
              {
                q: "Posso integrar com meu sistema existente?",
                a: "Sim. Oferecemos API REST completa e webhooks para integração com qualquer sistema corporativo.",
              },
              {
                q: "Quanto custa suporte técnico?",
                a: "Planos Professional e acima incluem suporte prioritário. Consultoria especializada é disponível sob demanda.",
              },
              {
                q: "É preciso treinar minha equipe?",
                a: "A plataforma é intuitiva, mas oferecemos webinars, documentação e suporte para ajudar sua equipe.",
              },
              {
                q: "Posso cancelar a qualquer momento?",
                a: "Sim, sem taxas de cancelamento. Seus dados ficam disponíveis por 30 dias após o cancelamento.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setFaqAberto(faqAberto === idx ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50/60 transition-colors duration-150"
                >
                  <span className="font-bold text-slate-900 text-left text-sm">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      faqAberto === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {faqAberto === idx && (
                  <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA FINAL ===== */}
      <section className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-emerald-50/50 -z-10" />
        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4 tracking-tight">
          Pronto Para Transformar a Gestão Ergonômica da Sua Empresa?
        </h2>
        <p className="text-lg text-slate-500 mb-8">
          Crie sua conta e conheça o futuro da gestão ergonômica.
        </p>
        <button
          onClick={onCriarConta}
          className="px-8 py-4 text-sm font-bold text-white bg-[#1E63FF] hover:bg-[#1650cc] rounded-xl transition-all duration-150 inline-flex items-center gap-2 shadow-lg shadow-blue-600/25 hover:shadow-xl hover:-translate-y-0.5"
        >
          Criar Conta Gratuitamente <ArrowRight className="w-5 h-5" />
        </button>
      </section>

      {/* ===== RODAPÉ ===== */}
      <footer className="bg-[#081D34] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div>
              <LogoErgoSentry dark />
              <p className="text-xs text-slate-400 mt-4 leading-relaxed">
                Gestão ergonômica inteligente para empresas modernas.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4">Produto</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href="#modulos"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Módulos
                  </a>
                </li>
                <li>
                  <a
                    href="#planos"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Planos
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Roadmap
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4">Empresa</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href="#"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Sobre
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Blog
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Contato
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4">Legal</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href="#"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Privacidade
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Termos
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-white transition-colors duration-150"
                  >
                    LGPD
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8">
            <p className="text-xs text-slate-500 text-center">
              © 2026 ErgoSentry GRO. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
