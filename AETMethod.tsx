import React, { useState } from "react";
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  ImageIcon,
  X,
  Building2,
  Users,
  ClipboardList,
  Camera,
  Stethoscope,
  Wrench,
} from "lucide-react";
import {
  AETEntry,
  AETEquipamento,
  createEmptyAETEquipamento,
  AETOrganizacaoTrabalho,
  ORGANIZACAO_TRABALHO_LABELS,
  AETAtividade,
  createEmptyAtividade,
  AETEvidenciaFotografica,
  createEmptyEvidencia,
  AETMetodologiaAplicada,
  createEmptyMetodologiaAplicada,
  FerramentaPlataformaId,
  FERRAMENTAS_PLATAFORMA_LABELS,
  AETRecomendacao,
  createEmptyRecomendacao,
} from "./AETtypes";
import { RulaEntry } from "./rulaEngine";
import { NioshEntry } from "./nioshEngine";
import { NasaTlxEntry } from "./nasaTlxEngine";
import { MooreGargEntry } from "./mooreGargEngine";
import { RodgersEntry } from "./rodgersEngine";
import { NHO11Entry } from "./nho11Engine";

// ==========================================================================
// SEÇÃO RECOLHÍVEL — mesmo padrão visual do resto da plataforma.
// ==========================================================================
const Section: React.FC<{
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, subtitle, icon, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
      >
        <div className="flex items-center gap-2 text-left">
          {icon}
          <div>
            <h3 className="text-xs font-black uppercase tracking-wide text-slate-800">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[10px] text-slate-400 font-normal normal-case">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        )}
      </button>
      {open && <div className="p-4 space-y-3">{children}</div>}
    </div>
  );
};

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  textarea?: boolean;
  rows?: number;
  ajuda?: string;
}> = ({ label, value, onChange, placeholder, textarea, rows = 3, ajuda }) => (
  <div>
    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
      {label}
    </label>
    {ajuda && <p className="text-[10px] text-slate-400 italic mb-1">{ajuda}</p>}
    {textarea ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full border border-slate-200 rounded p-2 text-xs resize-none"
      />
    ) : (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-slate-200 rounded p-1.5 text-xs"
      />
    )}
  </div>
);

// ==========================================================================
// PROPS PRINCIPAIS
// ==========================================================================
interface AETMethodProps {
  data: AETEntry;
  onChange: <K extends keyof AETEntry>(field: K, value: AETEntry[K]) => void;
  rulaEntries: RulaEntry[];
  nioshEntries: NioshEntry[];
  nasaTlxEntries: NasaTlxEntry[];
  mooreGargEntries: MooreGargEntry[];
  rodgersEntries: RodgersEntry[];
  nho11Entries: NHO11Entry[];
}

export const AETMethod: React.FC<AETMethodProps> = ({
  data,
  onChange,
  rulaEntries,
  nioshEntries,
  nasaTlxEntries,
  mooreGargEntries,
  rodgersEntries,
  nho11Entries,
}) => {
  // -------- Equipamentos (4.1) --------
  const addEquipamento = () =>
    onChange("equipamentos", [
      ...data.equipamentos,
      createEmptyAETEquipamento(),
    ]);
  const updateEquipamento = (
    id: string,
    field: keyof AETEquipamento,
    value: string
  ) =>
    onChange(
      "equipamentos",
      data.equipamentos.map((eq) =>
        eq.id === id ? { ...eq, [field]: value } : eq
      )
    );
  const removeEquipamento = (id: string) =>
    onChange(
      "equipamentos",
      data.equipamentos.filter((eq) => eq.id !== id)
    );

  // -------- Organização do Trabalho (4.2) --------
  const updateOrganizacao = (
    field: keyof AETOrganizacaoTrabalho,
    value: string
  ) =>
    onChange("organizacaoTrabalho", {
      ...data.organizacaoTrabalho,
      [field]: value,
    });

  // -------- Atividades (5+) --------
  const addAtividade = () =>
    onChange("atividades", [...data.atividades, createEmptyAtividade()]);
  const updateAtividade = (id: string, updated: AETAtividade) =>
    onChange(
      "atividades",
      data.atividades.map((a) => (a.id === id ? updated : a))
    );
  const removeAtividade = (id: string) =>
    onChange(
      "atividades",
      data.atividades.filter((a) => a.id !== id)
    );

  // -------- Recomendações (8) --------
  const addRecomendacao = () =>
    onChange("recomendacoes", [
      ...data.recomendacoes,
      createEmptyRecomendacao(),
    ]);
  const updateRecomendacao = (
    id: string,
    field: keyof AETRecomendacao,
    value: string
  ) =>
    onChange(
      "recomendacoes",
      data.recomendacoes.map((r) =>
        r.id === id ? { ...r, [field]: value } : r
      )
    );
  const removeRecomendacao = (id: string) =>
    onChange(
      "recomendacoes",
      data.recomendacoes.filter((r) => r.id !== id)
    );

  const bancoFerramentas: Record<
    FerramentaPlataformaId,
    { id: string; label: string }[]
  > = {
    RULA: rulaEntries.map((e) => ({ id: e.id, label: e.operacao || e.id })),
    NIOSH: nioshEntries.map((e) => ({ id: e.id, label: e.operacao || e.id })),
    NASA_TLX: nasaTlxEntries.map((e) => ({
      id: e.id,
      label: e.operacao || e.id,
    })),
    MOORE_GARG: mooreGargEntries.map((e) => ({
      id: e.id,
      label: e.operacao || e.id,
    })),
    RODGERS: rodgersEntries.map((e) => ({
      id: e.id,
      label: e.atividade || e.id,
    })),
    NHO11: nho11Entries.map((e) => ({ id: e.id, label: e.operacao || e.id })),
  };

  return (
    <div className="space-y-4">
      {/* CABEÇALHO + IDENTIFICAÇÃO */}
      <Section
        title="Identificação do Documento e da Equipe Técnica"
        icon={<Building2 className="w-4 h-4 text-blue-800" />}
        defaultOpen
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field
            label="Empresa"
            value={data.empresa}
            onChange={(v) => onChange("empresa", v)}
          />
          <Field
            label="CNPJ"
            value={data.cnpj}
            onChange={(v) => onChange("cnpj", v)}
          />
          <Field
            label="Unidade"
            value={data.unidade}
            onChange={(v) => onChange("unidade", v)}
          />
          <Field
            label="Endereço"
            value={data.endereco}
            onChange={(v) => onChange("endereco", v)}
          />
          <Field
            label="Unidade Operacional"
            value={data.unidadeOperacional}
            onChange={(v) => onChange("unidadeOperacional", v)}
            placeholder="Ex: Betim/MG"
          />
          <Field
            label="Emissão (mês/ano)"
            value={data.emissao}
            onChange={(v) => onChange("emissao", v)}
          />
          <Field
            label="Função Avaliada"
            value={data.funcaoAvaliada}
            onChange={(v) => onChange("funcaoAvaliada", v)}
          />
          <Field
            label="Área / Linha"
            value={data.areaLinha}
            onChange={(v) => onChange("areaLinha", v)}
          />
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Nº de Empregados na Função
            </label>
            <input
              type="number"
              min={0}
              value={data.numeroEmpregadosFuncao}
              onChange={(e) =>
                onChange("numeroEmpregadosFuncao", Number(e.target.value))
              }
              className="w-full border border-slate-200 rounded p-1.5 text-xs"
            />
          </div>
          <Field
            label="Data de Emissão"
            value={data.dataEmissao}
            onChange={(v) => onChange("dataEmissao", v)}
          />
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Período de Coleta — Início
            </label>
            <input
              type="date"
              value={data.periodoColetaInicio}
              onChange={(e) => onChange("periodoColetaInicio", e.target.value)}
              className="w-full border border-slate-200 rounded p-1.5 text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Período de Coleta — Fim
            </label>
            <input
              type="date"
              value={data.periodoColetaFim}
              onChange={(e) => onChange("periodoColetaFim", e.target.value)}
              className="w-full border border-slate-200 rounded p-1.5 text-xs"
            />
          </div>
          <Field
            label="Responsável Técnica"
            value={data.responsavelTecnica}
            onChange={(v) => onChange("responsavelTecnica", v)}
          />
          <Field
            label="Validação Técnica"
            value={data.validacaoTecnica}
            onChange={(v) => onChange("validacaoTecnica", v)}
          />
        </div>
      </Section>

      {/* 1. ANÁLISE DA DEMANDA */}
      <Section
        title="1. Análise da Demanda"
        icon={<ClipboardList className="w-4 h-4 text-blue-800" />}
      >
        <Field
          label="Descrição da Demanda"
          value={data.analiseDemanda}
          onChange={(v) => onChange("analiseDemanda", v)}
          textarea
          rows={5}
          ajuda="Origem da solicitação (ex: processo trabalhista), alegações e objetivo da análise."
          placeholder="Ex: A presente demanda está vinculada ao Processo Trabalhista nº..., referente à função de..."
        />
      </Section>

      {/* 2. ANÁLISE GLOBAL DA EMPRESA */}
      <Section
        title="2. Análise Global da Empresa"
        icon={<Building2 className="w-4 h-4 text-blue-800" />}
      >
        <Field
          label="Descrição Institucional da Empresa"
          value={data.analiseGlobalEmpresa}
          onChange={(v) => onChange("analiseGlobalEmpresa", v)}
          textarea
          rows={5}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <Field
            label="CNAE"
            value={data.cnae}
            onChange={(v) => onChange("cnae", v)}
          />
          <Field
            label="Posicionamento no Mercado"
            value={data.posicionamentoMercado}
            onChange={(v) => onChange("posicionamentoMercado", v)}
          />
          <Field
            label="Sobre a Unidade"
            value={data.sobreUnidade}
            onChange={(v) => onChange("sobreUnidade", v)}
            textarea
            rows={2}
          />
          <Field
            label="Turnos"
            value={data.turnos}
            onChange={(v) => onChange("turnos", v)}
            textarea
            rows={2}
          />
        </div>
      </Section>

      {/* 3. POPULAÇÃO GERAL DA PLANTA */}
      <Section
        title="3. Análise da População Geral da Planta"
        icon={<Users className="w-4 h-4 text-blue-800" />}
      >
        <Field
          label="Perfil da População (idade, gênero, distribuição por turno na função)"
          value={data.analisePopulacaoGeral}
          onChange={(v) => onChange("analisePopulacaoGeral", v)}
          textarea
          rows={5}
        />
      </Section>

      {/* 4. DADOS GERAIS DA CONDIÇÃO DE TRABALHO */}
      <Section
        title="4. Dados Gerais da Condição de Trabalho"
        icon={<ClipboardList className="w-4 h-4 text-blue-800" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field
            label="Operação"
            value={data.operacao}
            onChange={(v) => onChange("operacao", v)}
          />
          <Field
            label="Mix de Peças/Produtos"
            value={data.mixPecasProdutos}
            onChange={(v) => onChange("mixPecasProdutos", v)}
          />
          <Field
            label="Avaliador"
            value={data.avaliador}
            onChange={(v) => onChange("avaliador", v)}
          />
          <Field
            label="Formação do Avaliador"
            value={data.formacaoAvaliador}
            onChange={(v) => onChange("formacaoAvaliador", v)}
          />
        </div>

        {/* 4.1 EQUIPAMENTOS */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-slate-600">
              4.1 Equipamentos
            </span>
            <button
              type="button"
              onClick={addEquipamento}
              className="flex items-center gap-1 text-[10px] font-bold text-blue-800 hover:text-blue-900"
            >
              <Plus className="w-3 h-3" /> Adicionar Equipamento
            </button>
          </div>
          {data.equipamentos.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic">
              Nenhum equipamento cadastrado.
            </p>
          ) : (
            data.equipamentos.map((eq) => (
              <div
                key={eq.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start bg-slate-50 p-2 rounded border border-slate-200"
              >
                <div className="sm:col-span-4">
                  <input
                    value={eq.nome}
                    onChange={(e) =>
                      updateEquipamento(eq.id, "nome", e.target.value)
                    }
                    placeholder="Nome do equipamento"
                    className="w-full border border-slate-200 rounded p-1.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-7">
                  <input
                    value={eq.finalidade}
                    onChange={(e) =>
                      updateEquipamento(eq.id, "finalidade", e.target.value)
                    }
                    placeholder="Finalidade"
                    className="w-full border border-slate-200 rounded p-1.5 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeEquipamento(eq.id)}
                  className="sm:col-span-1 text-red-500 hover:text-red-700 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* 4.2 ORGANIZAÇÃO DO TRABALHO */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <span className="text-[10px] font-black uppercase text-slate-600 block">
            4.2 Organização do Trabalho
          </span>
          {(
            Object.keys(
              ORGANIZACAO_TRABALHO_LABELS
            ) as (keyof AETOrganizacaoTrabalho)[]
          ).map((key) => (
            <Field
              key={key}
              label={ORGANIZACAO_TRABALHO_LABELS[key].titulo}
              ajuda={ORGANIZACAO_TRABALHO_LABELS[key].ajuda}
              value={data.organizacaoTrabalho[key]}
              onChange={(v) => updateOrganizacao(key, v)}
              textarea
              rows={3}
            />
          ))}
        </div>

        {/* 4.3 ANÁLISE AMBIENTAL */}
        <div className="pt-3 border-t border-slate-100">
          <Field
            label="4.3 Análise Ambiental"
            value={data.analiseAmbiental}
            onChange={(v) => onChange("analiseAmbiental", v)}
            textarea
            rows={3}
          />
        </div>
      </Section>

      {/* 5+. ATIVIDADES AVALIADAS (repetível) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-black uppercase text-slate-800 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-blue-800" /> Atividades Avaliadas
          </h3>
          <button
            type="button"
            onClick={addAtividade}
            className="flex items-center gap-2 bg-blue-800 text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-blue-900 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Atividade
          </button>
        </div>

        {data.atividades.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/30">
            Nenhuma atividade avaliada ainda. Cada função pode ter várias
            atividades representativas (ex: "Manutenção Corretiva" e "Adaptação
            de Equipamentos").
          </p>
        ) : (
          data.atividades.map((atividade, idx) => (
            <AtividadeForm
              key={atividade.id}
              atividade={atividade}
              index={idx}
              onUpdate={(updated) => updateAtividade(atividade.id, updated)}
              onRemove={() => removeAtividade(atividade.id)}
              bancoFerramentas={bancoFerramentas}
            />
          ))
        )}
      </div>

      {/* 7. CONCLUSÃO/DIAGNÓSTICO */}
      <Section
        title="7. Conclusão / Diagnóstico"
        icon={<Stethoscope className="w-4 h-4 text-blue-800" />}
      >
        <Field
          label="Conclusão Técnica Final"
          value={data.conclusaoDiagnostico}
          onChange={(v) => onChange("conclusaoDiagnostico", v)}
          textarea
          rows={8}
          ajuda="Síntese de todas as atividades avaliadas, classificação de risco geral e conformidade com a NR-17."
        />
      </Section>

      {/* 8. RECOMENDAÇÕES DE MELHORIAS */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase text-slate-800">
            8. Recomendações de Melhorias
          </h3>
          <button
            type="button"
            onClick={addRecomendacao}
            className="flex items-center gap-1 text-[10px] font-bold text-blue-800 hover:text-blue-900"
          >
            <Plus className="w-3 h-3" /> Adicionar Recomendação
          </button>
        </div>
        {data.recomendacoes.length === 0 ? (
          <p className="text-[11px] text-slate-400 italic">
            Nenhuma recomendação cadastrada.
          </p>
        ) : (
          <div className="space-y-2">
            {data.recomendacoes.map((rec) => (
              <div
                key={rec.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start bg-slate-50 p-2 rounded border border-slate-200"
              >
                <input
                  value={rec.atividade}
                  onChange={(e) =>
                    updateRecomendacao(rec.id, "atividade", e.target.value)
                  }
                  placeholder="Atividade"
                  className="sm:col-span-3 w-full border border-slate-200 rounded p-1.5 text-xs"
                />
                <input
                  value={rec.riscoErgonomico}
                  onChange={(e) =>
                    updateRecomendacao(
                      rec.id,
                      "riscoErgonomico",
                      e.target.value
                    )
                  }
                  placeholder="Risco Ergonômico"
                  className="sm:col-span-3 w-full border border-slate-200 rounded p-1.5 text-xs"
                />
                <textarea
                  value={rec.recomendacoes}
                  onChange={(e) =>
                    updateRecomendacao(rec.id, "recomendacoes", e.target.value)
                  }
                  placeholder="Recomendações"
                  rows={2}
                  className="sm:col-span-5 w-full border border-slate-200 rounded p-1.5 text-xs resize-none"
                />
                <button
                  type="button"
                  onClick={() => removeRecomendacao(rec.id)}
                  className="sm:col-span-1 text-red-500 hover:text-red-700 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================================================
// FORMULÁRIO DE UMA ATIVIDADE (dentro da AET) — Tarefa, Real, Evidências,
// Pré-Diagnóstico, Ferramentas Complementares.
// ==========================================================================
const AtividadeForm: React.FC<{
  atividade: AETAtividade;
  index: number;
  onUpdate: (updated: AETAtividade) => void;
  onRemove: () => void;
  bancoFerramentas: Record<
    FerramentaPlataformaId,
    { id: string; label: string }[]
  >;
}> = ({ atividade, index, onUpdate, onRemove, bancoFerramentas }) => {
  const [open, setOpen] = useState(true);

  const addEvidencia = () =>
    onUpdate({
      ...atividade,
      evidencias: [...atividade.evidencias, createEmptyEvidencia()],
    });
  const updateEvidencia = (
    id: string,
    field: keyof AETEvidenciaFotografica,
    value: string
  ) =>
    onUpdate({
      ...atividade,
      evidencias: atividade.evidencias.map((ev) =>
        ev.id === id ? { ...ev, [field]: value } : ev
      ),
    });
  const removeEvidencia = (id: string) =>
    onUpdate({
      ...atividade,
      evidencias: atividade.evidencias.filter((ev) => ev.id !== id),
    });

  const handlePhotoUpload = (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateEvidencia(id, "foto", reader.result as string);
    reader.readAsDataURL(file);
  };

  const addMetodologia = () =>
    onUpdate({
      ...atividade,
      metodologiasAplicadas: [
        ...atividade.metodologiasAplicadas,
        createEmptyMetodologiaAplicada(),
      ],
    });
  const updateMetodologia = (
    id: string,
    updated: Partial<AETMetodologiaAplicada>
  ) =>
    onUpdate({
      ...atividade,
      metodologiasAplicadas: atividade.metodologiasAplicadas.map((m) =>
        m.id === id ? { ...m, ...updated } : m
      ),
    });
  const removeMetodologia = (id: string) =>
    onUpdate({
      ...atividade,
      metodologiasAplicadas: atividade.metodologiasAplicadas.filter(
        (m) => m.id !== id
      ),
    });

  const updatePreDiag = (
    field: keyof AETAtividade["preDiagnostico"],
    value: string
  ) =>
    onUpdate({
      ...atividade,
      preDiagnostico: { ...atividade.preDiagnostico, [field]: value },
    });

  return (
    <div className="border-2 border-blue-800 rounded-xl bg-white overflow-hidden">
      <div className="flex items-center justify-between p-3 bg-slate-50 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 text-sm font-bold text-slate-700"
        >
          {open ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
          Atividade {index + 1}
          {atividade.nome && (
            <span className="text-[10px] font-black bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full normal-case">
              {atividade.nome}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-4">
          <Field
            label="Nome da Atividade"
            value={atividade.nome}
            onChange={(v) => onUpdate({ ...atividade, nome: v })}
            placeholder="Ex: Manutenção Corretiva/Preventiva"
          />

          <Field
            label="Análise da Tarefa (Trabalho Prescrito)"
            value={atividade.analiseTarefaPrescrito}
            onChange={(v) =>
              onUpdate({ ...atividade, analiseTarefaPrescrito: v })
            }
            textarea
            rows={5}
          />

          <Field
            label="Análise da Atividade (Trabalho Real)"
            value={atividade.analiseAtividadeReal}
            onChange={(v) =>
              onUpdate({ ...atividade, analiseAtividadeReal: v })
            }
            textarea
            rows={5}
          />

          {/* EVIDÊNCIAS FOTOGRÁFICAS + ANÁLISE BIOMECÂNICA */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-600 flex items-center gap-1">
                <Camera className="w-3.5 h-3.5" /> Evidências Fotográficas e
                Análise Biomecânica
              </span>
              <button
                type="button"
                onClick={addEvidencia}
                className="flex items-center gap-1 text-[10px] font-bold text-blue-800 hover:text-blue-900"
              >
                <Plus className="w-3 h-3" /> Adicionar Evidência
              </button>
            </div>
            {atividade.evidencias.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">
                Nenhuma evidência registrada.
              </p>
            ) : (
              atividade.evidencias.map((ev) => (
                <div
                  key={ev.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-slate-50 p-3 rounded border border-slate-200"
                >
                  <div className="sm:col-span-3">
                    {ev.foto ? (
                      <div className="relative">
                        <img
                          src={ev.foto}
                          alt=""
                          className="w-full h-24 object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={() => updateEvidencia(ev.id, "foto", "")}
                          className="absolute top-1 right-1 bg-red-600 text-white p-0.5 rounded-full"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="h-24 flex flex-col items-center justify-center gap-1 border-2 border-dashed border-slate-200 rounded cursor-pointer hover:bg-white">
                        <ImageIcon className="w-5 h-5 text-slate-300" />
                        <span className="text-[9px] text-slate-400">
                          Anexar foto
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoUpload(ev.id, e)}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  <textarea
                    value={ev.descricao}
                    onChange={(e) =>
                      updateEvidencia(ev.id, "descricao", e.target.value)
                    }
                    placeholder="Descrição da etapa/foto"
                    rows={3}
                    className="sm:col-span-4 w-full border border-slate-200 rounded p-1.5 text-xs resize-none"
                  />
                  <textarea
                    value={ev.analiseBiomecanica}
                    onChange={(e) =>
                      updateEvidencia(
                        ev.id,
                        "analiseBiomecanica",
                        e.target.value
                      )
                    }
                    placeholder="Análise biomecânica da postura observada"
                    rows={3}
                    className="sm:col-span-4 w-full border border-slate-200 rounded p-1.5 text-xs resize-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeEvidencia(ev.id)}
                    className="sm:col-span-1 text-red-500 hover:text-red-700 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* PRÉ-DIAGNÓSTICO */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-[10px] font-black uppercase text-slate-600 block">
              Pré-Diagnóstico
            </span>
            <Field
              label="Exigência Biomecânica, Mobiliária e Equipamentos"
              value={atividade.preDiagnostico.exigenciaBiomecanica}
              onChange={(v) => updatePreDiag("exigenciaBiomecanica", v)}
              textarea
              rows={3}
            />
            <Field
              label="Exigência Organizacional"
              value={atividade.preDiagnostico.exigenciaOrganizacional}
              onChange={(v) => updatePreDiag("exigenciaOrganizacional", v)}
              textarea
              rows={3}
            />
            <Field
              label="Exigência Ambiental"
              value={atividade.preDiagnostico.exigenciaAmbiental}
              onChange={(v) => updatePreDiag("exigenciaAmbiental", v)}
              textarea
              rows={3}
            />
            <Field
              label="Exigência Psicossocial e Cognitiva"
              value={atividade.preDiagnostico.exigenciaPsicossocialCognitiva}
              onChange={(v) =>
                updatePreDiag("exigenciaPsicossocialCognitiva", v)
              }
              textarea
              rows={3}
            />
          </div>

          {/* FERRAMENTAS/METODOLOGIAS COMPLEMENTARES APLICADAS */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-600">
                Ferramentas/Metodologias Complementares Aplicadas
              </span>
              <button
                type="button"
                onClick={addMetodologia}
                className="flex items-center gap-1 text-[10px] font-bold text-blue-800 hover:text-blue-900"
              >
                <Plus className="w-3 h-3" /> Adicionar Metodologia
              </button>
            </div>
            {atividade.metodologiasAplicadas.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">
                Nenhuma metodologia aplicada ainda.
              </p>
            ) : (
              atividade.metodologiasAplicadas.map((met) => (
                <div
                  key={met.id}
                  className="bg-slate-50 p-3 rounded border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateMetodologia(met.id, { origem: "plataforma" })
                        }
                        className={`text-[10px] font-bold px-2 py-1 rounded ${
                          met.origem === "plataforma"
                            ? "bg-blue-800 text-white"
                            : "bg-white border border-slate-200 text-slate-500"
                        }`}
                      >
                        Ferramenta da Plataforma
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateMetodologia(met.id, { origem: "personalizado" })
                        }
                        className={`text-[10px] font-bold px-2 py-1 rounded ${
                          met.origem === "personalizado"
                            ? "bg-blue-800 text-white"
                            : "bg-white border border-slate-200 text-slate-500"
                        }`}
                      >
                        Método Personalizado
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMetodologia(met.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {met.origem === "plataforma" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={met.ferramentaPlataforma || ""}
                        onChange={(e) => {
                          const ferramenta = e.target
                            .value as FerramentaPlataformaId;
                          updateMetodologia(met.id, {
                            ferramentaPlataforma: ferramenta,
                            metodologia:
                              FERRAMENTAS_PLATAFORMA_LABELS[ferramenta] || "",
                            entryIdReferenciado: "",
                          });
                        }}
                        className="w-full border border-slate-200 rounded p-1.5 text-xs bg-white"
                      >
                        <option value="">Selecione a ferramenta...</option>
                        {(
                          Object.keys(
                            FERRAMENTAS_PLATAFORMA_LABELS
                          ) as FerramentaPlataformaId[]
                        ).map((f) => (
                          <option key={f} value={f}>
                            {FERRAMENTAS_PLATAFORMA_LABELS[f]}
                          </option>
                        ))}
                      </select>
                      <select
                        value={met.entryIdReferenciado || ""}
                        onChange={(e) =>
                          updateMetodologia(met.id, {
                            entryIdReferenciado: e.target.value,
                          })
                        }
                        disabled={!met.ferramentaPlataforma}
                        className="w-full border border-slate-200 rounded p-1.5 text-xs bg-white disabled:bg-slate-100"
                      >
                        <option value="">
                          Selecione a avaliação já cadastrada...
                        </option>
                        {met.ferramentaPlataforma &&
                          bancoFerramentas[met.ferramentaPlataforma].map(
                            (opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            )
                          )}
                      </select>
                    </div>
                  ) : (
                    <input
                      value={met.metodologia}
                      onChange={(e) =>
                        updateMetodologia(met.id, {
                          metodologia: e.target.value,
                        })
                      }
                      placeholder="Nome do método (ex: PREMAPA, ERGOTACOS...)"
                      className="w-full border border-slate-200 rounded p-1.5 text-xs"
                    />
                  )}

                  <input
                    value={met.condicaoAvaliada}
                    onChange={(e) =>
                      updateMetodologia(met.id, {
                        condicaoAvaliada: e.target.value,
                      })
                    }
                    placeholder="Condição avaliada"
                    className="w-full border border-slate-200 rounded p-1.5 text-xs"
                  />
                  <input
                    value={met.resultado}
                    onChange={(e) =>
                      updateMetodologia(met.id, { resultado: e.target.value })
                    }
                    placeholder="Resultado (ex: Risco Médio, Score 7,3...)"
                    className="w-full border border-slate-200 rounded p-1.5 text-xs"
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AETMethod;
