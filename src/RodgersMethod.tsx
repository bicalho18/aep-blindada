import React, { CSSProperties, useMemo } from "react";
import {
  ScoreLevel,
  RiskLevel,
  SegmentKey as SegmentId,
  SegmentScore,
  ScoresMap,
  RodgersData,
  TABELA_RODGERS,
  RISCO,
} from "./rodgersEngine";

// ────────────────────────────────────────────────────────────────────────────
//  TYPES – os tipos de dados agora vêm todos de rodgersEngine.ts
// ────────────────────────────────────────────────────────────────────────────
export interface RodgersMethodProps {
  data: RodgersData;
  onChange: (
    field: keyof RodgersData,
    value: RodgersData[keyof RodgersData]
  ) => void;
}

const RISK_LEVELS: RiskLevel[] = [1, 2, 3, 4];

// ────────────────────────────────────────────────────────────────────────────
//  DEFINIÇÕES DOS SEGMENTOS (texto descritivo usado na interface)
// ────────────────────────────────────────────────────────────────────────────
interface SegmentDef {
  id: SegmentId;
  nome: string;
  descritores: [string, string, string];
}

const SEGMENTOS: SegmentDef[] = [
  {
    id: "pescoco",
    nome: "Pescoço",
    descritores: [
      "A cabeça gira parcialmente / está ligeiramente para frente",
      "Rotação ou inclinação até quase a amplitude máxima, sem suporte",
      "Posição forçada além da amplitude confortável / carga sobre a cabeça",
    ],
  },
  {
    id: "ombros",
    nome: "Ombros",
    descritores: [
      "Braços ligeiramente abduzidos / estendidos com algum suporte",
      "Braços abduzidos lateralmente sem suporte ou com carga leve",
      "Braços completamente elevados acima dos ombros sem suporte / com carga",
    ],
  },
  {
    id: "tronco",
    nome: "Tronco",
    descritores: [
      "Inclina levemente para o lado / flexiona levemente o tronco",
      "Inclinação lateral ou rotação moderada do tronco sem apoio",
      "Inclinação, torção ou extensão forçada com ou sem carga significativa",
    ],
  },
  {
    id: "bracos",
    nome: "Braços / Antebraços",
    descritores: [
      "Braços ligeiramente afastados do corpo sem carga / pouca força ou pequena carga próxima ao corpo",
      "Afastamento moderado dos braços / força moderada / carga a distância média",
      "Grande afastamento dos braços / força elevada / carga distante do corpo",
    ],
  },
  {
    id: "maos",
    nome: "Mãos / Punhos / Dedos",
    descritores: [
      "Pequena força em objetos próximos ao corpo / punho reto com força para agarrar",
      "Força moderada ou desvio moderado do punho / pinça frequente",
      "Grande força com desvio acentuado do punho / pinça de alta força",
    ],
  },
  {
    id: "pernas",
    nome: "Pernas / Pés / Dedos",
    descritores: [
      "Sentado com apoio adequado ou em pé confortável e equilibrado",
      "Em pé com leve desequilíbrio / agachamento leve / pressão moderada no pedal",
      "Agachamento profundo / força máxima no pedal / posição extremamente instável",
    ],
  },
];

// ────────────────────────────────────────────────────────────────────────────
//  OPÇÕES DOS SELECTS
// ────────────────────────────────────────────────────────────────────────────
interface Opt {
  v: ScoreLevel;
  l: string;
}

const E_OPTS: Opt[] = [
  { v: 1, l: "1 — Leve" },
  { v: 2, l: "2 — Moderado" },
  { v: 3, l: "3 — Pesado" },
];
const D_OPTS: Opt[] = [
  { v: 1, l: "1 — 0 a 5 segundos (Leve)" },
  { v: 2, l: "2 — 5 a 20 segundos (Moderado)" },
  { v: 3, l: "3 — Mais de 20 segundos (Pesado)" },
];
const F_OPTS: Opt[] = [
  { v: 1, l: "1 — 0 a 1 vez por minuto (Leve)" },
  { v: 2, l: "2 — 2 a 5 vezes por minuto (Moderado)" },
  { v: 3, l: "3 — Mais de 5 vezes por minuto (Pesado)" },
];

// ────────────────────────────────────────────────────────────────────────────
//  ESTILOS COMPARTILHADOS
// ────────────────────────────────────────────────────────────────────────────
const LBL: CSSProperties = {
  display: "block",
  fontSize: 10,
  fontWeight: 700,
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: 0.5,
  marginBottom: 4,
};

const INP: CSSProperties = {
  width: "100%",
  padding: "8px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: 6,
  fontSize: 12,
  color: "#334155",
  boxSizing: "border-box",
  outline: "none",
  background: "#fff",
};

// ────────────────────────────────────────────────────────────────────────────
//  COMPONENTE  (named export para o hub + default export para uso standalone)
// ────────────────────────────────────────────────────────────────────────────
export function RodgersMethod({
  data,
  onChange,
}: RodgersMethodProps): JSX.Element {
  const scores = data.scores;

  /** Atualiza campos simples de metadado */
  const setMeta = (
    field: "atividade" | "avaliador" | "dataAnalise" | "obs",
    val: string
  ): void => onChange(field, val);

  /** Atualiza um campo de um segmento corporal */
  const upd = (
    id: SegmentId,
    campo: keyof SegmentScore,
    val: number | string
  ): void => {
    const newScores: ScoresMap = {
      ...scores,
      [id]: { ...scores[id], [campo]: val },
    };
    onChange("scores", newScores);
  };

  // Resultados calculados por segmento
  const linhas = useMemo(
    () =>
      SEGMENTOS.map((seg) => {
        const s = scores[seg.id];
        const codigo = `${s.e}${s.d}${s.f}`;
        const rl: RiskLevel = (TABELA_RODGERS[codigo] ?? 1) as RiskLevel;
        const r = RISCO[rl];
        return {
          ...seg,
          ...s,
          rl,
          ...r,
          codigo,
          soma: s.e + s.d + s.f,
          descritor: seg.descritores[(s.e - 1) as 0 | 1 | 2],
        };
      }),
    [scores]
  );

  const maxRl = Math.max(...linhas.map((r) => r.rl)) as RiskLevel;
  const topoRisco = RISCO[maxRl];
  const topoNomes = linhas
    .filter((r) => r.rl === maxRl)
    .map((r) => r.nome)
    .join(", ");

  // ─ Render ──────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        background: "#eef2f7",
        minHeight: "100vh",
        paddingBottom: 32,
      }}
    >
      {/* ══ CABEÇALHO ══════════════════════════════════════════════════════════ */}
      <div
        style={{
          background: "linear-gradient(135deg,#0f1f3d 0%,#1a3a6e 100%)",
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <div
            style={{
              color: "#fff",
              fontWeight: 800,
              fontSize: 18,
              letterSpacing: 1.5,
            }}
          >
            MÉTODO SUZANNE RODGERS
          </div>
          <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 2 }}>
            Análise de Fadiga Muscular por Segmento Corporal
          </div>
        </div>
        <div
          style={{
            background: topoRisco.cor,
            borderRadius: 10,
            padding: "10px 20px",
            textAlign: "center",
            minWidth: 200,
            maxWidth: 440,
            boxShadow: "0 4px 14px rgba(0,0,0,.35)",
          }}
        >
          <div
            style={{
              color: "rgba(255,255,255,.75)",
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              marginBottom: 4,
            }}
          >
            Maior Risco Encontrado
          </div>
          <div
            style={{
              color: "#fff",
              fontWeight: 800,
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            {topoNomes}
          </div>
          <div
            style={{
              color: "rgba(255,255,255,.9)",
              fontSize: 11,
              marginTop: 3,
              fontWeight: 600,
            }}
          >
            {topoRisco.label}
          </div>
        </div>
      </div>

      {/* ══ METADADOS ══════════════════════════════════════════════════════════ */}
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #e2e8f0",
          padding: "14px 24px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 180px",
          gap: 16,
        }}
      >
        <div>
          <label style={LBL}>Atividade</label>
          <input
            value={data.atividade}
            onChange={(e) => setMeta("atividade", e.target.value)}
            placeholder="Ex: Montagem de componentes"
            style={INP}
          />
        </div>
        <div>
          <label style={LBL}>Avaliador</label>
          <input
            value={data.avaliador}
            onChange={(e) => setMeta("avaliador", e.target.value)}
            placeholder="Nome do avaliador"
            style={INP}
          />
        </div>
        <div>
          <label style={LBL}>Data da Análise</label>
          <input
            type="date"
            value={data.dataAnalise}
            onChange={(e) => setMeta("dataAnalise", e.target.value)}
            style={INP}
          />
        </div>
      </div>

      {/* ══ CARDS DOS SEGMENTOS ════════════════════════════════════════════════ */}
      <div style={{ padding: "16px 24px" }}>
        {linhas.map((seg, idx) => (
          <div
            key={seg.id}
            style={{
              background: "#fff",
              borderRadius: 10,
              borderTop: "1px solid #e2e8f0",
              borderRight: "1px solid #e2e8f0",
              borderBottom: "1px solid #e2e8f0",
              borderLeft: `5px solid ${seg.cor}`,
              padding: "14px 18px",
              marginBottom: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,.05)",
            }}
          >
            {/* Header do card */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    background: seg.cor,
                    color: "#fff",
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </span>
                <span
                  style={{ fontWeight: 800, color: "#0f1f3d", fontSize: 15 }}
                >
                  {seg.nome}
                </span>
              </div>
              <span
                style={{
                  background: seg.cor,
                  color: "#fff",
                  borderRadius: 6,
                  padding: "5px 14px",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 0.3,
                  whiteSpace: "nowrap",
                }}
              >
                CÓDIGO {seg.codigo} — {seg.label} (SOMA {seg.soma})
              </span>
            </div>

            {/* Seletores */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 12,
                marginBottom: 10,
              }}
            >
              <div>
                <label style={LBL}>Nível de Esforço</label>
                <select
                  value={scores[seg.id].e}
                  onChange={(ev) => upd(seg.id, "e", Number(ev.target.value))}
                  style={INP}
                >
                  {E_OPTS.map((o) => (
                    <option key={o.v} value={o.v}>
                      {o.l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={LBL}>Tempo de Esforço</label>
                <select
                  value={scores[seg.id].d}
                  onChange={(ev) => upd(seg.id, "d", Number(ev.target.value))}
                  style={INP}
                >
                  {D_OPTS.map((o) => (
                    <option key={o.v} value={o.v}>
                      {o.l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={LBL}>Esforço por Minuto</label>
                <select
                  value={scores[seg.id].f}
                  onChange={(ev) => upd(seg.id, "f", Number(ev.target.value))}
                  style={INP}
                >
                  {F_OPTS.map((o) => (
                    <option key={o.v} value={o.v}>
                      {o.l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Descritor automático por nível de esforço */}
            <div
              style={{
                padding: "7px 12px",
                background: seg.bg,
                border: `1px solid ${seg.borda}`,
                borderRadius: 6,
                fontSize: 11,
                fontStyle: "italic",
                color: seg.tc,
                marginBottom: 8,
                display: "flex",
                gap: 6,
                alignItems: "flex-start",
              }}
            >
              <span style={{ flexShrink: 0 }}>📋</span>
              <span>{seg.descritor}</span>
            </div>

            {/* Notas do segmento */}
            <input
              value={scores[seg.id].notas}
              onChange={(e) => upd(seg.id, "notas", e.target.value)}
              placeholder={`Observações — ${seg.nome}`}
              style={{
                ...INP,
                fontSize: 11,
                borderStyle: "dashed" as CSSProperties["borderStyle"],
                background: "#fafafa",
                color: "#64748b",
              }}
            />
          </div>
        ))}
      </div>

      {/* ══ TABELA RESUMO ══════════════════════════════════════════════════════ */}
      <div
        style={{
          margin: "0 24px 16px",
          background: "#fff",
          borderRadius: 12,
          overflow: "hidden",
          border: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg,#0f1f3d,#1a3a6e)",
            padding: "12px 18px",
          }}
        >
          <span
            style={{
              color: "#fff",
              fontWeight: 700,
              fontSize: 12,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Resumo da Avaliação
          </span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}
          >
            <thead>
              <tr
                style={{
                  background: "#f8fafc",
                  borderBottom: "2px solid #e2e8f0",
                }}
              >
                {[
                  "Segmento Corporal",
                  "Esforço (E)",
                  "Duração (D)",
                  "Freq. (F)",
                  "Código",
                  "Soma",
                  "Risco",
                  "Ação Recomendada",
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      color: "#475569",
                      fontWeight: 700,
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: 0.4,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map((r, i) => (
                <tr
                  key={r.id}
                  style={{
                    background: i % 2 ? "#f8fafc" : "#fff",
                    borderBottom: "1px solid #f1f5f9",
                  }}
                >
                  <td
                    style={{
                      padding: "10px 12px",
                      fontWeight: 700,
                      color: "#0f1f3d",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span
                      style={{
                        background: r.cor,
                        color: "#fff",
                        borderRadius: "50%",
                        width: 18,
                        height: 18,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 9,
                        fontWeight: 800,
                        marginRight: 8,
                        verticalAlign: "middle",
                      }}
                    >
                      {i + 1}
                    </span>
                    {r.nome}
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      fontWeight: 700,
                      color: "#475569",
                    }}
                  >
                    {r.e}
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      fontWeight: 700,
                      color: "#475569",
                    }}
                  >
                    {r.d}
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      fontWeight: 700,
                      color: "#475569",
                    }}
                  >
                    {r.f}
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      fontFamily: "monospace",
                      fontWeight: 900,
                      fontSize: 16,
                      color: r.cor,
                    }}
                  >
                    {r.codigo}
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      fontWeight: 700,
                      color: "#334155",
                    }}
                  >
                    {r.soma}
                  </td>
                  <td style={{ padding: "10px 12px", textAlign: "center" }}>
                    <span
                      style={{
                        background: r.cor,
                        color: "#fff",
                        borderRadius: 5,
                        padding: "3px 10px",
                        fontSize: 10,
                        fontWeight: 800,
                      }}
                    >
                      {r.label}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      fontSize: 10,
                      color: r.tc,
                      fontWeight: 600,
                    }}
                  >
                    {r.acao}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ══ OBSERVAÇÕES ════════════════════════════════════════════════════════ */}
      <div
        style={{
          margin: "0 24px 16px",
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
          padding: 18,
        }}
      >
        <label style={{ ...LBL, marginBottom: 8 }}>
          Observações Gerais / Recomendações de Controle
        </label>
        <textarea
          value={data.obs}
          onChange={(e) => setMeta("obs", e.target.value)}
          placeholder="Descreva observações, medidas de controle e recomendações de melhoria..."
          rows={3}
          style={{
            ...INP,
            resize: "vertical" as CSSProperties["resize"],
            lineHeight: 1.6,
          }}
        />
      </div>

      {/* ══ LEGENDA ════════════════════════════════════════════════════════════ */}
      <div
        style={{
          margin: "0 24px 24px",
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
          padding: "14px 18px",
        }}
      >
        <div
          style={{
            fontWeight: 700,
            color: "#0f1f3d",
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 0.5,
            marginBottom: 10,
          }}
        >
          Legenda — Classificação de Risco (Rodgers, 1992)
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 12,
          }}
        >
          {RISK_LEVELS.map((lv) => {
            const r = RISCO[lv];
            return (
              <div
                key={lv}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 14px",
                  background: r.bg,
                  border: `1px solid ${r.borda}`,
                  borderRadius: 8,
                  flex: "1 1 180px",
                }}
              >
                <div
                  style={{
                    background: r.cor,
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    flexShrink: 0,
                  }}
                />
                <div>
                  <div style={{ fontWeight: 800, color: r.tc, fontSize: 12 }}>
                    {r.label}
                  </div>
                  <div style={{ color: r.tc, fontSize: 10, opacity: 0.8 }}>
                    {r.acao}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            fontSize: 10,
            color: "#94a3b8",
            fontStyle: "italic",
            lineHeight: 1.7,
          }}
        >
          Ref.: Rodgers SH (1992) — Functional Job Analysis Technique.
          Occupational Medicine: State of the Art Reviews, 7(4), 679–711. Código
          EDF = [Esforço (E: 1–3)] + [Duração (D: 1–3)] + [Frequência (F: 1–3)].
          Apoio à AEP conforme NR-17 (itens 17.4 e 17.6) e NR-01 (PGR).
        </div>
      </div>
    </div>
  );
}

export default RodgersMethod;
