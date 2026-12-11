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
  MapPin,
} from "lucide-react";
import { MACRO_AREAS, MacroAreaId } from "./Macroareas";
import {
  FichaTecnicaPerigo,
  Subclasse,
  Classe,
  NaturezaId,
  METODO_LABELS,
  FichaComCaminho,
} from "./Ergolibrarytypes";
import {
  NATUREZAS,
  getClasses,
  getSubclasses,
  getFichas,
  getFonteNome,
  getCircunstanciaNome,
  getControleById,
  searchFichas,
  getClasseById,
  getSubclasseById,
  contarFichasNatureza,
  contarFichasClasse,
  contarFichasSubclasse,
} from "./Ergolibrarydata";

// ==========================================================================
// PROPS
// ==========================================================================
interface ErgoLibraryProps {
  onUseHazard: (
    ficha: FichaTecnicaPerigo,
    classe: Classe,
    macroAreaId: MacroAreaId
  ) => void;
}

// ==========================================================================
// FICHA TÉCNICA — PAINEL DE DETALHE (modal)
// ==========================================================================
const FichaDetailModal: React.FC<{
  ficha: FichaTecnicaPerigo;
  classe: Classe;
  subclasse: Subclasse;
  naturezaId: NaturezaId;
  onClose: () => void;
  onUseHazard: ErgoLibraryProps["onUseHazard"];
  onOpenSubnivel: (f: FichaTecnicaPerigo) => void;
}> = ({ ficha, classe, subclasse, naturezaId, onClose, onUseHazard, onOpenSubnivel }) => {
  const natureza = NATUREZAS.find((n) => n.id === naturezaId)!;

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
          <span key={i} className={`text-[10px] px-2 py-1 rounded-md border font-medium ${colorClass}`}>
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

  const controlesResolvidos = (ficha.controlesRecomendados ?? [])
    .map(getControleById)
    .filter((c): c is NonNullable<typeof c> => !!c);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full border shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="px-6 py-4 bg-slate-900 text-white sticky top-0 z-10">
          <div className="flex justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase tracking-wide mb-1 flex-wrap">
                <span>{natureza.nome}</span>
                <ChevronRight className="w-3 h-3" />
                <span>{classe.nome}</span>
                <ChevronRight className="w-3 h-3" />
                <span>{subclasse.nome}</span>
              </div>
              <h3 className="font-bold text-sm leading-snug">{ficha.perigo}</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white shrink-0">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <Section icon={<FileText className="w-3 h-3" />} title="Descrição Técnica">
            <p className="text-[12px] text-slate-700 leading-relaxed">
              {ficha.descricaoTecnica || <span className="text-slate-400 italic">Não detalhado ainda.</span>}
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
            <TagList items={ficha.agravosTeoricos} colorClass="bg-rose-50 text-rose-700 border-rose-200" />
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Section icon={<Link2 className="w-3 h-3" />} title="Fontes Frequentes">
              <TagList
                items={ficha.fontesFrequentes.map(getFonteNome)}
                colorClass="bg-amber-50 text-amber-700 border-amber-200"
              />
            </Section>
            <Section icon={<MapPin className="w-3 h-3" />} title="Circunstâncias Frequentes">
              <TagList
                items={ficha.circunstanciasFrequentes.map(getCircunstanciaNome)}
                colorClass="bg-orange-50 text-orange-700 border-orange-200"
              />
            </Section>
          </div>

          <Section icon={<Link2 className="w-3 h-3" />} title="Métodos Recomendados">
            <TagList
              items={ficha.metodosRecomendados.map((m: keyof typeof METODO_LABELS) => METODO_LABELS[m])}
              colorClass="bg-blue-50 text-blue-800 border-blue-200"
            />
          </Section>

          <Section icon={<ShieldCheck className="w-3 h-3" />} title="Medidas Preventivas">
            <BulletList items={ficha.medidasPreventivas} />
          </Section>

          {controlesResolvidos.length > 0 && (
            <Section icon={<ShieldCheck className="w-3 h-3" />} title="Controles Recomendados (Banco de Controles)">
              <div className="flex flex-wrap gap-1.5">
                {controlesResolvidos.map((c) => (
                  <span
                    key={c.id}
                    className="text-[10px] px-2 py-1 rounded-md border font-medium bg-emerald-50 text-emerald-700 border-emerald-200"
                    title={`Hierarquia NR-01: ${c.tipoHierarquia}`}
                  >
                    {c.nome}
                  </span>
                ))}
              </div>
            </Section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Section icon={<ShieldCheck className="w-3 h-3" />} title="Referências Técnicas">
              <TagList items={ficha.referenciasTecnicas} />
            </Section>
            <Section icon={<Tag className="w-3 h-3" />} title="Palavras-chave">
              <TagList items={ficha.palavrasChave} />
            </Section>
          </div>

          <Section icon={<ShieldCheck className="w-3 h-3" />} title="Mapeamento NR-17 (referência legal)">
            <TagList
              items={ficha.mapeamentoNR17.map((id) => MACRO_AREAS[id].title.split(" (")[0])}
              colorClass="bg-slate-100 text-slate-600 border-slate-300"
            />
          </Section>

          {ficha.observacoesTecnicas && (
            <Section icon={<FileText className="w-3 h-3" />} title="Observações Técnicas">
              <p className="text-[11px] text-slate-600 italic bg-slate-50 border border-slate-200 rounded p-2">
                {ficha.observacoesTecnicas}
              </p>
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
                    <span className="text-[11px] font-bold text-slate-800 block">{sub.perigo}</span>
                    <span className="text-[10px] text-slate-500">Ver ficha técnica →</span>
                  </button>
                ))}
              </div>
            </Section>
          )}

          <div className="pt-3 mt-2 border-t border-slate-200">
            <button
              onClick={() => onUseHazard(ficha, classe, ficha.mapeamentoNR17[0] ?? "organizacao")}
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
// COMPONENTE PRINCIPAL — navegação em colunas em cascata (Miller columns)
// Toda a árvore fica visível de uma vez: escolher uma Natureza já revela
// todas as suas Classes lado a lado; escolher uma Classe já revela todas
// as Subclasses — sem acordeão, sem cliques escondendo informação.
// ==========================================================================
export const ErgoLibrary: React.FC<ErgoLibraryProps> = ({ onUseHazard }) => {
  const [selectedNaturezaId, setSelectedNaturezaId] = useState<NaturezaId>(NATUREZAS[0].id);
  const [selectedClasseId, setSelectedClasseId] = useState<string | null>(
    getClasses(NATUREZAS[0].id)[0]?.id ?? null
  );
  const [selectedSubclasseId, setSelectedSubclasseId] = useState<string | null>(
    selectedClasseId ? getSubclasses(selectedClasseId)[0]?.id ?? null : null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [detailFicha, setDetailFicha] = useState<{
    ficha: FichaTecnicaPerigo;
    classe: Classe;
    subclasse: Subclasse;
    naturezaId: NaturezaId;
  } | null>(null);

  const searchResults = useMemo(() => searchFichas(searchQuery), [searchQuery]);

  const selectedClasse = selectedClasseId ? getClasseById(selectedClasseId) : undefined;
  const selectedSubclasse = selectedSubclasseId ? getSubclasseById(selectedSubclasseId) : undefined;

  const openDetail = (ficha: FichaTecnicaPerigo, classe: Classe, subclasse: Subclasse, naturezaId: NaturezaId) => {
    setDetailFicha({ ficha, classe, subclasse, naturezaId });
  };

  const selecionarNatureza = (id: NaturezaId) => {
    setSelectedNaturezaId(id);
    const primeiraClasse = getClasses(id)[0];
    setSelectedClasseId(primeiraClasse?.id ?? null);
    setSelectedSubclasseId(primeiraClasse ? getSubclasses(primeiraClasse.id)[0]?.id ?? null : null);
  };

  const selecionarClasse = (classe: Classe) => {
    setSelectedClasseId(classe.id);
    const primeiraSubclasse = getSubclasses(classe.id)[0];
    setSelectedSubclasseId(primeiraSubclasse?.id ?? null);
  };

  return (
    <div className="space-y-4">
      {/* CABEÇALHO */}
      <div className="bg-white border p-4 rounded-xl shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-black uppercase text-slate-800 flex items-center">
            <BookOpen className="w-5 h-5 text-blue-800 mr-2" />
            Biblioteca de Exposições Ergonômicas
          </h2>
          <span className="text-[11px] font-black bg-blue-800 text-white px-3 py-1 rounded-full">
            {NATUREZAS.reduce((total, n) => total + contarFichasNatureza(n.id), 0)} Fichas Técnicas Catalogadas
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Base de conhecimento técnico organizada pela natureza da exposição — Natureza → Classe →
          Subclasse → Perigo → Ficha Técnica. A NR-17 aparece em cada ficha apenas como mapeamento
          legal, não como estrutura de navegação.
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          {NATUREZAS.map((n) => (
            <span
              key={n.id}
              className="text-[9px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full"
            >
              {n.nome}: {contarFichasNatureza(n.id)}
            </span>
          ))}
        </div>

        {/* BUSCA */}
        <div className="relative mt-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por perigo, palavra-chave, sinônimo, fonte ou circunstância (ex: flexão, atenção, vibração)..."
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
              <p className="text-xs text-slate-400 text-center py-6">Nenhum perigo encontrado com esse termo.</p>
            ) : (
              searchResults.map(({ ficha, subclasse, classe, naturezaId }: FichaComCaminho) => {
                const natureza = NATUREZAS.find((n) => n.id === naturezaId)!;
                return (
                  <button
                    key={ficha.id}
                    onClick={() => openDetail(ficha, classe, subclasse, naturezaId)}
                    className="w-full text-left p-3 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-1 text-[9px] text-slate-400 uppercase tracking-wide flex-wrap mb-1">
                      <span>{natureza.nome}</span>
                      <ChevronRight className="w-2.5 h-2.5 shrink-0" />
                      <span>{classe.nome}</span>
                      <ChevronRight className="w-2.5 h-2.5 shrink-0" />
                      <span>{subclasse.nome}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800">{ficha.perigo}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* BREADCRUMB FIXO NO TOPO — sempre visível, mostra onde você está */}
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex-wrap">
            <span className="font-bold text-blue-800">{NATUREZAS.find((n) => n.id === selectedNaturezaId)!.nome}</span>
            {selectedClasse && (
              <>
                <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
                <span className="text-slate-600">{selectedClasse.nome}</span>
              </>
            )}
            {selectedSubclasse && (
              <>
                <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
                <span className="text-slate-800 font-bold">{selectedSubclasse.nome}</span>
              </>
            )}
          </div>

          {/* 3 COLUNAS EM CASCATA + PAINEL DE FICHAS — tudo visível ao mesmo tempo */}
          <div className="grid grid-cols-1 md:grid-cols-[150px_190px_190px_1fr] divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {/* COLUNA 1: NATUREZA (sempre as 4, sempre visíveis) */}
            <div className="p-2 space-y-0.5 md:max-h-[60vh] md:overflow-y-auto">
              {NATUREZAS.map((natureza) => {
                const total = contarFichasNatureza(natureza.id);
                return (
                  <button
                    key={natureza.id}
                    onClick={() => selecionarNatureza(natureza.id)}
                    className={`w-full flex items-center justify-between gap-1 text-left px-2.5 py-2 rounded-lg text-[11px] font-bold transition-colors ${
                      selectedNaturezaId === natureza.id
                        ? "bg-blue-800 text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{natureza.nome}</span>
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                        selectedNaturezaId === natureza.id
                          ? "bg-blue-700 text-blue-100"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {total}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* COLUNA 2: CLASSES da Natureza selecionada (todas visíveis, sem clique extra) */}
            <div className="p-2 space-y-0.5 md:max-h-[60vh] md:overflow-y-auto bg-slate-50/40">
              {getClasses(selectedNaturezaId).map((classe) => {
                const total = contarFichasClasse(classe.id);
                return (
                  <button
                    key={classe.id}
                    onClick={() => selecionarClasse(classe)}
                    className={`w-full flex items-center justify-between gap-1 text-left px-2.5 py-2 rounded-lg text-[10.5px] font-semibold transition-colors ${
                      selectedClasseId === classe.id
                        ? "bg-blue-100 text-blue-900 border border-blue-200"
                        : "text-slate-600 hover:bg-white border border-transparent"
                    }`}
                  >
                    <span>{classe.nome}</span>
                    <span
                      className={`text-[8px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                        selectedClasseId === classe.id
                          ? "bg-blue-200 text-blue-800"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {total}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* COLUNA 3: SUBCLASSES da Classe selecionada (todas visíveis) */}
            <div className="p-2 space-y-0.5 md:max-h-[60vh] md:overflow-y-auto">
              {selectedClasseId &&
                getSubclasses(selectedClasseId).map((subclasse) => {
                  const qtdFichas = contarFichasSubclasse(subclasse.id);
                  return (
                    <button
                      key={subclasse.id}
                      onClick={() => setSelectedSubclasseId(subclasse.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-[10.5px] font-medium transition-colors flex items-center justify-between gap-1 ${
                        selectedSubclasseId === subclasse.id
                          ? "bg-blue-800 text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span>{subclasse.nome}</span>
                      <span
                        className={`text-[8px] px-1.5 py-0.5 rounded-full shrink-0 ${
                          selectedSubclasseId === subclasse.id
                            ? "bg-blue-700 text-blue-100"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {qtdFichas}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* PAINEL DE FICHAS DA SUBCLASSE SELECIONADA */}
            <div className="p-4 md:max-h-[60vh] md:overflow-y-auto">
              {!selectedSubclasse || !selectedClasse ? (
                <div className="flex flex-col items-center justify-center text-center py-16 text-slate-400">
                  <Layers className="w-8 h-8 mb-2 text-slate-300" />
                  <p className="text-xs">Selecione uma Subclasse para ver os perigos catalogados.</p>
                </div>
              ) : (
                <div>
                  <p className="text-xs text-slate-500 mb-3">{selectedSubclasse.descricao}</p>
                  <div className="space-y-2">
                    {getFichas(selectedSubclasse.id).length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8 border border-dashed rounded-lg">
                        Nenhum perigo catalogado ainda nesta subclasse.
                      </p>
                    ) : (
                      getFichas(selectedSubclasse.id).map((ficha: FichaTecnicaPerigo) => (
                        <button
                          key={ficha.id}
                          onClick={() => openDetail(ficha, selectedClasse, selectedSubclasse, selectedClasse.naturezaId)}
                          className="w-full text-left p-3 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-lg transition-colors flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-800">{ficha.perigo}</p>
                            {ficha.palavrasChave.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {ficha.palavrasChave.slice(0, 4).map((k: string, i: number) => (
                                  <span key={i} className="text-[9px] px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500">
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
        </div>
      )}

      {/* MODAL DE FICHA TÉCNICA */}
      {detailFicha && (
        <FichaDetailModal
          ficha={detailFicha.ficha}
          classe={detailFicha.classe}
          subclasse={detailFicha.subclasse}
          naturezaId={detailFicha.naturezaId}
          onClose={() => setDetailFicha(null)}
          onUseHazard={(f, c, m) => {
            onUseHazard(f, c, m);
            setDetailFicha(null);
          }}
          onOpenSubnivel={(sub) =>
            setDetailFicha({
              ficha: sub,
              classe: detailFicha.classe,
              subclasse: detailFicha.subclasse,
              naturezaId: detailFicha.naturezaId,
            })
          }
        />
      )}
    </div>
  );
};

export default ErgoLibrary;
