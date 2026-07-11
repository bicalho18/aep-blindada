import React, { useState, useMemo } from "react";
import {
  ChevronRight,
  ChevronDown,
  Search,
  BookOpen,
  Tag,
  X,
  ArrowRight,
  FileText,
  Layers,
  Link2,
  ShieldCheck,
  Quote,
  ListChecks,
  AlertTriangle,
} from "lucide-react";
import { MACRO_AREAS, MacroAreaId, MacroArea } from "./Macroareas";
import {
  FichaTecnicaPerigo,
  TipoExposicao,
  Subcategoria,
  FichaComCaminho,
  METODO_LABELS,
} from "./Ergolibrarytypes";
import {
  getSubcategorias,
  getTiposExposicao,
  getFichas,
  getOrigemNome,
  searchFichas,
  getSubcategoriaById,
  getTipoExposicaoById,
} from "./Ergolibrarydata";

// ==========================================================================
// PROPS
// ==========================================================================
interface ErgoLibraryProps {
  onUseHazard: (
    ficha: FichaTecnicaPerigo,
    subcategoria: Subcategoria,
    macroAreaId: MacroAreaId
  ) => void;
}

// ==========================================================================
// FICHA TÉCNICA — PAINEL DE DETALHE (modal)
// ==========================================================================
const FichaDetailModal: React.FC<{
  ficha: FichaTecnicaPerigo;
  subcategoria: Subcategoria;
  tipoExposicao: TipoExposicao;
  macroAreaId: MacroAreaId;
  onClose: () => void;
  onUseHazard: ErgoLibraryProps["onUseHazard"];
  onOpenSubnivel: (f: FichaTecnicaPerigo) => void;
}> = ({ ficha, subcategoria, tipoExposicao, macroAreaId, onClose, onUseHazard, onOpenSubnivel }) => {
  const macro = MACRO_AREAS[macroAreaId];

  const Section: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({
    icon,
    title,
    children,
  }) => (
    <div className="mb-4">
      <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-1.5">
        {icon} {title}
      </h4>
      {children}
    </div>
  );

  const TagList: React.FC<{ items: string[]; colorClass?: string }> = ({
    items,
    colorClass = "bg-slate-100 text-slate-700 border-slate-200",
  }) =>
    items.length === 0 ? (
      <p className="text-[11px] text-slate-400 italic">Não detalhado ainda.</p>
    ) : (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, i) => (
          <span
            key={i}
            className={`text-[10px] px-2 py-1 rounded-md border font-medium ${colorClass}`}
          >
            {item}
          </span>
        ))}
      </div>
    );

  const BulletList: React.FC<{ items: string[] }> = ({ items }) =>
    items.length === 0 ? (
      <p className="text-[11px] text-slate-400 italic">Não detalhado ainda.</p>
    ) : (
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-[11px] text-slate-700 flex gap-2">
            <span className="text-blue-700 shrink-0">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full border shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="px-6 py-4 bg-slate-900 text-white sticky top-0 z-10">
          <div className="flex justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase tracking-wide mb-1 flex-wrap">
                <span>{macro.title.split(" (")[0]}</span>
                <ChevronRight className="w-3 h-3" />
                <span>{subcategoria.nome}</span>
                <ChevronRight className="w-3 h-3" />
                <span>{tipoExposicao.nome}</span>
              </div>
              <h3 className="font-bold text-sm leading-snug">{ficha.nome}</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white shrink-0">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <Section icon={<FileText className="w-3 h-3" />} title="Descrição Técnica">
            <p className="text-[12px] text-slate-700 leading-relaxed">
              {ficha.descricaoTecnica || (
                <span className="text-slate-400 italic">Não detalhado ainda.</span>
              )}
            </p>
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Section icon={<ListChecks className="w-3 h-3" />} title="Critérios de Caracterização">
              <BulletList items={ficha.criteriosCaracterizacao} />
            </Section>
            <Section icon={<Quote className="w-3 h-3" />} title="Exemplos">
              <BulletList items={ficha.exemplos} />
            </Section>
          </div>

          <Section icon={<AlertTriangle className="w-3 h-3" />} title="Agravos Teóricos">
            <TagList
              items={ficha.agravosTeoricos}
              colorClass="bg-rose-50 text-rose-700 border-rose-200"
            />
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Section icon={<Layers className="w-3 h-3" />} title="Natureza — Este Perigo">
              <p className="text-[11px] text-slate-600 italic">
                {ficha.nome}
              </p>
            </Section>
            <Section icon={<Link2 className="w-3 h-3" />} title="Origem(ns) Frequentes">
              <TagList
                items={ficha.origensFrequentes.map(getOrigemNome)}
                colorClass="bg-amber-50 text-amber-700 border-amber-200"
              />
            </Section>
          </div>

          <Section icon={<Link2 className="w-3 h-3" />} title="Métodos Ergonômicos Recomendados">
            <TagList
              items={ficha.metodosRecomendados.map((m: keyof typeof METODO_LABELS) => METODO_LABELS[m])}
              colorClass="bg-blue-50 text-blue-800 border-blue-200"
            />
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Section icon={<ShieldCheck className="w-3 h-3" />} title="Normas Relacionadas">
              <TagList items={ficha.normasRelacionadas} />
            </Section>
            <Section icon={<Tag className="w-3 h-3" />} title="Palavras-chave">
              <TagList items={ficha.palavrasChave} />
            </Section>
          </div>

          <Section icon={<ShieldCheck className="w-3 h-3" />} title="Medidas Preventivas">
            <BulletList items={ficha.medidasPreventivas} />
          </Section>

          {ficha.observacoesTecnicas && (
            <Section icon={<FileText className="w-3 h-3" />} title="Observações Técnicas">
              <p className="text-[11px] text-slate-600 italic bg-slate-50 border border-slate-200 rounded p-2">
                {ficha.observacoesTecnicas}
              </p>
            </Section>
          )}

          {ficha.bibliografia.length > 0 && (
            <Section icon={<BookOpen className="w-3 h-3" />} title="Bibliografia">
              <ul className="space-y-1">
                {ficha.bibliografia.map((b: string, i: number) => (
                  <li key={i} className="text-[10px] text-slate-500 italic">
                    {b}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {ficha.subniveis && ficha.subniveis.length > 0 && (
            <Section icon={<Layers className="w-3 h-3" />} title="Níveis de Severidade (Ficha Expandida)">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {ficha.subniveis.map((sub: FichaTecnicaPerigo) => (
                  <button
                    key={sub.id}
                    onClick={() => onOpenSubnivel(sub)}
                    className="text-left border border-slate-200 rounded-lg p-2.5 hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
                  >
                    <span className="text-[11px] font-bold text-slate-800 block">{sub.nome}</span>
                    <span className="text-[10px] text-slate-500">Ver ficha técnica →</span>
                  </button>
                ))}
              </div>
            </Section>
          )}

          <div className="pt-3 mt-2 border-t border-slate-200">
            <button
              onClick={() => onUseHazard(ficha, subcategoria, macroAreaId)}
              className="w-full flex items-center justify-center gap-2 bg-blue-800 hover:bg-blue-900 text-white text-xs font-bold py-2.5 rounded-lg transition-colors"
            >
              Usar este perigo em uma nova AEP <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================================================
// COMPONENTE PRINCIPAL
// ==========================================================================
export const ErgoLibrary: React.FC<ErgoLibraryProps> = ({ onUseHazard }) => {
  const [expandedMacro, setExpandedMacro] = useState<MacroAreaId | null>(null);
  const [expandedSub, setExpandedSub] = useState<string | null>(null);
  const [selectedTipoId, setSelectedTipoId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [detailFicha, setDetailFicha] = useState<{
    ficha: FichaTecnicaPerigo;
    subcategoria: Subcategoria;
    tipoExposicao: TipoExposicao;
    macroAreaId: MacroAreaId;
  } | null>(null);

  const searchResults = useMemo(() => searchFichas(searchQuery), [searchQuery]);

  const selectedTipo = selectedTipoId ? getTipoExposicaoById(selectedTipoId) : undefined;
  const selectedSub = selectedTipo ? getSubcategoriaById(selectedTipo.subcategoriaId) : undefined;

  const openDetail = (ficha: FichaTecnicaPerigo, sub: Subcategoria, tipo: TipoExposicao, macroAreaId: MacroAreaId) => {
    setDetailFicha({ ficha, subcategoria: sub, tipoExposicao: tipo, macroAreaId });
  };

  const toggleMacro = (id: MacroAreaId) => {
    setExpandedMacro((prev: MacroAreaId | null) => (prev === id ? null : id));
    setExpandedSub(null);
  };

  const toggleSub = (id: string) => {
    setExpandedSub((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-4">
      {/* CABEÇALHO */}
      <div className="bg-white border p-4 rounded-xl shadow-xs">
        <h2 className="text-sm font-black uppercase text-slate-800 flex items-center">
          <BookOpen className="w-5 h-5 text-blue-800 mr-2" />
          Biblioteca de Exposições Ergonômicas
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Base de conhecimento técnico estruturada em Macroárea → Subcategoria → Tipo de
          Exposição → Perigo → Ficha Técnica. Navegue pela árvore ou busque por palavra-chave.
        </p>

        {/* BUSCA */}
        <div className="relative mt-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, palavra-chave ou descrição (ex: flexão, atenção, vibração)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>
      </div>

      {/* MODO BUSCA */}
      {searchQuery.trim() ? (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
            {searchResults.length} resultado(s) para "{searchQuery}"
          </span>
          <div className="mt-3 space-y-2">
            {searchResults.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Nenhum perigo encontrado com esse termo.
              </p>
            ) : (
              searchResults.map(({ ficha, tipoExposicao, subcategoria, macroAreaId }: FichaComCaminho) => {
                const macro = MACRO_AREAS[macroAreaId];
                return (
                  <button
                    key={ficha.id}
                    onClick={() => openDetail(ficha, subcategoria, tipoExposicao, macroAreaId)}
                    className="w-full text-left p-3 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-1 text-[9px] text-slate-400 uppercase tracking-wide flex-wrap mb-1">
                      <span>{macro.title.split(" (")[0]}</span>
                      <ChevronRight className="w-2.5 h-2.5" />
                      <span>{subcategoria.nome}</span>
                      <ChevronRight className="w-2.5 h-2.5" />
                      <span>{tipoExposicao.nome}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800">{ficha.nome}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* ÁRVORE LATERAL */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3 space-y-1 max-h-[70vh] overflow-y-auto">
            {Object.values(MACRO_AREAS).map((macro: MacroArea) => {
              const subs = getSubcategorias(macro.id);
              const isMacroOpen = expandedMacro === macro.id;
              return (
                <div key={macro.id} className="border-b border-slate-100 last:border-b-0 pb-1 mb-1">
                  <button
                    onClick={() => toggleMacro(macro.id)}
                    className="w-full flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <span className={`text-[11px] font-bold ${macro.color} text-left leading-snug`}>
                      {macro.title.split(" (")[0]}
                    </span>
                    {isMacroOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isMacroOpen && (
                    <div className="pl-3 mt-1 space-y-0.5">
                      {subs.map((sub: Subcategoria) => {
                        const tipos = getTiposExposicao(sub.id);
                        const isSubOpen = expandedSub === sub.id;
                        return (
                          <div key={sub.id}>
                            <button
                              onClick={() => toggleSub(sub.id)}
                              className="w-full flex items-center justify-between gap-2 py-1.5 px-2 rounded hover:bg-slate-50 transition-colors"
                            >
                              <span className="text-[10.5px] font-semibold text-slate-700 text-left">
                                {sub.nome}
                              </span>
                              {isSubOpen ? (
                                <ChevronDown className="w-3 h-3 text-slate-300 shrink-0" />
                              ) : (
                                <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
                              )}
                            </button>
                            {isSubOpen && (
                              <div className="pl-3 space-y-0.5 mb-1">
                                {tipos.map((tipo: TipoExposicao) => (
                                  <button
                                    key={tipo.id}
                                    onClick={() => setSelectedTipoId(tipo.id)}
                                    className={`w-full text-left py-1 px-2 rounded text-[10px] transition-colors ${
                                      selectedTipoId === tipo.id
                                        ? "bg-blue-800 text-white font-bold"
                                        : "text-slate-500 hover:bg-blue-50 hover:text-blue-800"
                                    }`}
                                  >
                                    {tipo.nome}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* PAINEL PRINCIPAL */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4">
            {!selectedTipo || !selectedSub ? (
              <div className="flex flex-col items-center justify-center text-center py-16 text-slate-400">
                <Layers className="w-8 h-8 mb-2 text-slate-300" />
                <p className="text-xs">
                  Selecione uma Macroárea → Subcategoria → Tipo de Exposição na árvore ao lado
                  para ver os perigos catalogados.
                </p>
              </div>
            ) : (
              <div>
                {/* Breadcrumb */}
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase tracking-wide flex-wrap mb-3">
                  <span>{MACRO_AREAS[selectedSub.macroAreaId].title.split(" (")[0]}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span>{selectedSub.nome}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-slate-700 font-bold">{selectedTipo.nome}</span>
                </div>

                <p className="text-xs text-slate-500 mb-4">{selectedTipo.descricao}</p>

                <div className="space-y-2">
                  {getFichas(selectedTipo.id).length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8 border border-dashed rounded-lg">
                      Nenhum perigo catalogado ainda neste tipo de exposição.
                    </p>
                  ) : (
                    getFichas(selectedTipo.id).map((ficha: FichaTecnicaPerigo) => (
                      <button
                        key={ficha.id}
                        onClick={() => openDetail(ficha, selectedSub, selectedTipo, selectedSub.macroAreaId)}
                        className="w-full text-left p-3 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-lg transition-colors flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800">{ficha.nome}</p>
                          {ficha.palavrasChave.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {ficha.palavrasChave.slice(0, 4).map((k: string, i: number) => (
                                <span
                                  key={i}
                                  className="text-[9px] px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500"
                                >
                                  {k}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL DE FICHA TÉCNICA */}
      {detailFicha && (
        <FichaDetailModal
          ficha={detailFicha.ficha}
          subcategoria={detailFicha.subcategoria}
          tipoExposicao={detailFicha.tipoExposicao}
          macroAreaId={detailFicha.macroAreaId}
          onClose={() => setDetailFicha(null)}
          onUseHazard={(f, s, m) => {
            onUseHazard(f, s, m);
            setDetailFicha(null);
          }}
          onOpenSubnivel={(sub) =>
            setDetailFicha({
              ficha: sub,
              subcategoria: detailFicha.subcategoria,
              tipoExposicao: detailFicha.tipoExposicao,
              macroAreaId: detailFicha.macroAreaId,
            })
          }
        />
      )}
    </div>
  );
};

export default ErgoLibrary;
