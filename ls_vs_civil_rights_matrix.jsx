import { useState } from "react";

const COLORS = {
  navy: "#1E2761",
  teal: "#028090",
  seafoam: "#00A896",
  coral: "#E74C3C",
  gold: "#F39C12",
  orange: "#E67E22",
  green: "#27AE60",
  purple: "#8E44AD",
  blue: "#3498DB",
  darkText: "#1E293B",
  mutedText: "#64748B",
  offWhite: "#F5F7FA",
  lightTeal: "#E0F7FA",
  lightRed: "#F9EBEA",
  lightAmber: "#FDF2E9",
  lightGreen: "#E8F8F0",
  lightPurple: "#F4ECF7",
};

const criteria = [
  { key: "opsCritical", label: "Ops Criticality", desc: "How critical to daily Language Services operations?", lsLabel: "Core to LS daily ops", crLabel: "Not core to LS daily ops" },
  { key: "crMandate", label: "CR Mandate", desc: "Does this fall under Civil Rights regulatory mandate?", lsLabel: "Not a CR mandate", crLabel: "Direct CR regulatory mandate" },
  { key: "expertise", label: "SME Ownership", desc: "Where does primary subject matter expertise reside?", lsLabel: "LS holds primary expertise", crLabel: "CR holds primary expertise" },
  { key: "interdependency", label: "LS Interdependency", desc: "How interconnected with other LS functions?", lsLabel: "Deeply intertwined with LS", crLabel: "Can operate independently from LS" },
  { key: "accountability", label: "Regulatory Accountability", desc: "Who is ultimately accountable for compliance outcomes?", lsLabel: "LS accountable", crLabel: "CR accountable" },
];

// Flat list: "parent" = group header (no scores), "sub" = scored sub-item, "domain" = standalone scored row
const initialRows = [
  { type: "parent", name: "Translation & Multilingual Content", cat: "ops" },
  { type: "sub", name: "Patient / Consumer Written Content", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 5, accountability: 2 } },
  { type: "sub", name: "Digital Content", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 5, accountability: 2 } },

  { type: "parent", name: "Language Proficiency & Testing", cat: "ops" },
  { type: "sub", name: "Interpreter Testing", cat: "ops",
    scores: { opsCritical: 5, crMandate: 2, expertise: 5, interdependency: 5, accountability: 3 } },
  { type: "sub", name: "Teammate Bilingual Testing", cat: "ops",
    scores: { opsCritical: 4, crMandate: 3, expertise: 4, interdependency: 4, accountability: 3 } },

  { type: "parent", name: "Quality, Safety & Risk Management", cat: "civil" },
  { type: "sub", name: "Interpreter Auditing & QA", cat: "civil",
    scores: { opsCritical: 5, crMandate: 3, expertise: 5, interdependency: 5, accountability: 3 } },
  { type: "sub", name: "Patient Safety Event Reporting (Origami)", cat: "civil",
    scores: { opsCritical: 3, crMandate: 5, expertise: 2, interdependency: 3, accountability: 5 } },
  { type: "sub", name: "Vendor Quality", cat: "civil",
    scores: { opsCritical: 4, crMandate: 3, expertise: 4, interdependency: 4, accountability: 3 } },

  { type: "domain", name: "Workforce, Capacity & Distribution", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 5, accountability: 1 } },

  { type: "parent", name: "Education & Training", cat: "ops" },
  { type: "sub", name: "Enterprise Teammate Education", cat: "ops",
    scores: { opsCritical: 4, crMandate: 2, expertise: 4, interdependency: 3, accountability: 2 } },
  { type: "sub", name: "Interpreter Education", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 5, accountability: 1 } },
  { type: "sub", name: "Leadership Education", cat: "ops",
    scores: { opsCritical: 4, crMandate: 1, expertise: 5, interdependency: 4, accountability: 1 } },
  { type: "sub", name: "LS Operation Team Education", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 5, accountability: 1 } },

  { type: "domain", name: "Technology & Digital Enablement", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 5, accountability: 1 } },
  { type: "domain", name: "Reporting, Analytics & Intelligence", cat: "conv",
    scores: { opsCritical: 4, crMandate: 3, expertise: 3, interdependency: 4, accountability: 3 } },
  { type: "domain", name: "Community Engagement & Partnerships", cat: "civil",
    scores: { opsCritical: 3, crMandate: 4, expertise: 3, interdependency: 3, accountability: 4 } },
  { type: "domain", name: "Strategy, Innovation & Planning", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 5, accountability: 1 } },
  { type: "domain", name: "Enterprise SL Advocacy & Stewardship", cat: "ops",
    scores: { opsCritical: 4, crMandate: 2, expertise: 5, interdependency: 4, accountability: 2 } },
  { type: "domain", name: "Compliance & Policy", cat: "ops",
    scores: { opsCritical: 3, crMandate: 4, expertise: 3, interdependency: 3, accountability: 4 } },
  { type: "domain", name: "Accessibility", cat: "ops",
    scores: { opsCritical: 3, crMandate: 5, expertise: 2, interdependency: 3, accountability: 5 } },
  { type: "domain", name: "Vendor Management", cat: "ops",
    scores: { opsCritical: 5, crMandate: 1, expertise: 5, interdependency: 4, accountability: 1 } },
];

function getRecommendation(scores) {
  const lsWeight = scores.opsCritical + scores.expertise + scores.interdependency;
  const crWeight = scores.crMandate + scores.accountability;
  const lsScore = lsWeight / 3;
  const crScore = crWeight / 2;
  const diff = lsScore - crScore;
  if (diff > 1.5) return { label: "LS Owns & Leads", color: COLORS.teal, bg: COLORS.lightTeal };
  if (diff > 0.3) return { label: "LS Leads, CR Consulted", color: COLORS.blue, bg: "#EBF5FB" };
  if (diff > -0.3) return { label: "Shared / Co-Owned", color: COLORS.orange, bg: COLORS.lightAmber };
  if (diff > -1.5) return { label: "CR Leads, LS Consulted", color: COLORS.purple, bg: COLORS.lightPurple };
  return { label: "CR Owns & Leads", color: COLORS.coral, bg: COLORS.lightRed };
}

function ScoreCell({ value, onChange }) {
  return (
    <td style={{ textAlign: "center", padding: "6px 4px", borderBottom: "1px solid #E2E8F0" }}>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          width: 44, padding: "3px 2px", border: "1px solid #CBD5E1", borderRadius: 4,
          fontSize: 13, textAlign: "center", background: "#fff", cursor: "pointer",
          fontWeight: value >= 4 ? "700" : "400",
          color: value >= 4 ? COLORS.teal : value <= 2 ? COLORS.mutedText : COLORS.darkText,
        }}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
    </td>
  );
}

function getCatColor(cat) {
  return cat === "civil" ? COLORS.coral : cat === "conv" ? COLORS.orange : COLORS.teal;
}

function getCatBg(cat) {
  return cat === "civil" ? COLORS.lightRed : cat === "conv" ? COLORS.lightAmber : COLORS.lightTeal;
}

export default function OwnershipMatrix() {
  const [rows, setRows] = useState(initialRows);
  const [showGuide, setShowGuide] = useState(false);

  const updateScore = (rowIdx, criteriaKey, value) => {
    setRows((prev) => prev.map((r, i) => {
      if (i !== rowIdx) return r;
      return { ...r, scores: { ...r.scores, [criteriaKey]: value } };
    }));
  };

  const scoredRows = rows.filter((r) => r.type !== "parent");
  const summary = scoredRows.reduce((acc, r) => {
    const rec = getRecommendation(r.scores);
    acc[rec.label] = (acc[rec.label] || 0) + 1;
    return acc;
  }, {});

  let stripIdx = 0;

  return (
    <div style={{ fontFamily: "Calibri, Segoe UI, sans-serif", maxWidth: 1100, margin: "0 auto", padding: "20px 16px", background: "#fff" }}>
      <div style={{ background: COLORS.navy, borderRadius: "8px 8px 0 0", padding: "20px 28px 16px" }}>
        <div style={{ fontSize: 11, color: COLORS.seafoam, letterSpacing: 2, fontWeight: 700, marginBottom: 6 }}>
          ENTERPRISE LANGUAGE SERVICES & ACCESS
        </div>
        <h1 style={{ color: "#fff", fontSize: 26, fontFamily: "Georgia, serif", margin: "0 0 6px", fontWeight: 700 }}>
          Ownership Decision Matrix
        </h1>
        <div style={{ color: COLORS.mutedText, fontSize: 14 }}>
          Language Services vs. Civil Rights — Who Owns & Leads Each Function & Sub-function?
        </div>
      </div>

      <div style={{ background: COLORS.offWhite, padding: "14px 28px", borderBottom: "2px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {Object.entries(summary).sort((a, b) => b[1] - a[1]).map(([label, count]) => {
            const color = label.includes("LS Owns") ? COLORS.teal
              : label.includes("LS Leads") ? COLORS.blue
              : label.includes("Shared") ? COLORS.orange
              : label.includes("CR Leads") ? COLORS.purple
              : COLORS.coral;
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", background: color }} />
                <span style={{ fontSize: 12, color: COLORS.darkText, fontWeight: 600 }}>{count}</span>
                <span style={{ fontSize: 12, color: COLORS.mutedText }}>{label}</span>
              </div>
            );
          })}
        </div>
        <button
          onClick={() => setShowGuide(!showGuide)}
          style={{
            padding: "6px 14px", fontSize: 12, background: "transparent", border: `1px solid ${COLORS.teal}`,
            color: COLORS.teal, borderRadius: 4, cursor: "pointer", fontWeight: 600,
          }}
        >
          {showGuide ? "Hide" : "Show"} Scoring Guide
        </button>
      </div>

      {showGuide && (
        <div style={{ background: "#fff", border: "1px solid #E2E8F0", margin: "0", padding: "16px 28px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, marginBottom: 10 }}>Scoring Guide (1-5 Scale)</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", gap: 10 }}>
            {criteria.map((c) => (
              <div key={c.key} style={{ background: COLORS.offWhite, padding: "10px 12px", borderRadius: 6, fontSize: 11 }}>
                <div style={{ fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>{c.label}</div>
                <div style={{ color: COLORS.teal, marginBottom: 3 }}>1 = {c.lsLabel}</div>
                <div style={{ color: COLORS.coral, marginBottom: 3 }}>5 = {c.crLabel}</div>
                <div style={{ color: COLORS.mutedText, fontStyle: "italic", marginTop: 4 }}>{c.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, padding: "10px 14px", background: COLORS.lightAmber, borderRadius: 6, fontSize: 11, color: COLORS.darkText }}>
            <strong>How it works:</strong> Scores 1-2 favor Language Services ownership. Scores 4-5 favor Civil Rights ownership. Score 3 is neutral. Each sub-function can be scored independently, allowing different ownership recommendations within the same domain. Adjust any score by clicking the dropdown — recommendations update in real time.
          </div>
        </div>
      )}

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: COLORS.navy }}>
              <th style={{ color: "#fff", padding: "10px 12px", textAlign: "left", fontWeight: 700, fontSize: 12, width: 240, borderBottom: "2px solid " + COLORS.teal }}>
                Functional Domain / Sub-function
              </th>
              {criteria.map((c) => (
                <th key={c.key} style={{ color: "#fff", padding: "10px 6px", textAlign: "center", fontWeight: 600, fontSize: 10, width: 80, borderBottom: "2px solid " + COLORS.teal }}>
                  {c.label}
                </th>
              ))}
              <th style={{ color: "#fff", padding: "10px 12px", textAlign: "center", fontWeight: 700, fontSize: 12, width: 170, borderBottom: "2px solid " + COLORS.seafoam }}>
                Recommendation
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => {
              if (row.type === "parent") {
                return (
                  <tr key={rIdx} style={{ background: getCatBg(row.cat) }}>
                    <td colSpan={7} style={{ padding: "8px 12px", borderBottom: "2px solid " + getCatColor(row.cat) }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 5, height: 22, borderRadius: 2, background: getCatColor(row.cat) }} />
                        <span style={{ fontWeight: 700, fontSize: 13, color: COLORS.darkText }}>{row.name}</span>
                      </div>
                    </td>
                  </tr>
                );
              }

              const rec = getRecommendation(row.scores);
              const isSub = row.type === "sub";
              const bgColor = stripIdx % 2 === 0 ? "#fff" : COLORS.offWhite;
              stripIdx++;

              return (
                <tr key={rIdx} style={{ background: bgColor }}>
                  <td style={{ padding: isSub ? "7px 12px 7px 32px" : "8px 12px", borderBottom: "1px solid #E2E8F0" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      {isSub && (
                        <span style={{ color: getCatColor(row.cat), fontSize: 11, flexShrink: 0 }}>▸</span>
                      )}
                      {!isSub && (
                        <div style={{ width: 4, height: 28, borderRadius: 2, flexShrink: 0, background: getCatColor(row.cat) }} />
                      )}
                      <span style={{ fontWeight: isSub ? 600 : 700, fontSize: isSub ? 12 : 12, color: COLORS.darkText }}>
                        {row.name}
                      </span>
                    </div>
                  </td>
                  {criteria.map((c) => (
                    <ScoreCell
                      key={c.key}
                      value={row.scores[c.key]}
                      onChange={(val) => updateScore(rIdx, c.key, val)}
                    />
                  ))}
                  <td style={{ padding: "6px 8px", textAlign: "center", borderBottom: "1px solid #E2E8F0" }}>
                    <div style={{
                      display: "inline-block", padding: "4px 10px", borderRadius: 20,
                      background: rec.bg, color: rec.color, fontSize: 10, fontWeight: 700,
                      border: `1px solid ${rec.color}22`, whiteSpace: "nowrap",
                    }}>
                      {rec.label}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ padding: "20px 28px", background: COLORS.offWhite, borderTop: "2px solid #E2E8F0" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, marginBottom: 12, fontFamily: "Georgia, serif" }}>
          Decision Framework Summary
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ background: COLORS.lightTeal, padding: "14px 18px", borderRadius: 8, borderLeft: `4px solid ${COLORS.teal}` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.teal, marginBottom: 6 }}>Language Services Should Own When:</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: COLORS.darkText, lineHeight: 1.7 }}>
              <li>Function is core to daily interpreter operations</li>
              <li>LS holds primary subject matter expertise</li>
              <li>Deeply interconnected with other LS functions</li>
              <li>Disruption would directly impact patient care delivery</li>
            </ul>
          </div>
          <div style={{ background: COLORS.lightRed, padding: "14px 18px", borderRadius: 8, borderLeft: `4px solid ${COLORS.coral}` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.coral, marginBottom: 6 }}>Civil Rights Should Own When:</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: COLORS.darkText, lineHeight: 1.7 }}>
              <li>Function falls under federal civil rights mandate</li>
              <li>CR holds regulatory accountability for outcomes</li>
              <li>Can operate independently from LS daily ops</li>
              <li>CR has deeper expertise in compliance frameworks</li>
            </ul>
          </div>
          <div style={{ background: COLORS.lightAmber, padding: "14px 18px", borderRadius: 8, borderLeft: `4px solid ${COLORS.orange}`, gridColumn: "1 / -1" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.orange, marginBottom: 6 }}>Shared / Co-Owned Model — Key Principle:</div>
            <div style={{ fontSize: 12, color: COLORS.darkText, lineHeight: 1.7 }}>
              When scores are balanced, consider a <strong>shared model</strong> where one party leads and the other is consulted. The lead should be whoever holds <strong>operational accountability</strong> for outcomes. Both parties define joint KPIs, hold regular coordination meetings, and maintain clear RACI boundaries. The goal is not to split the function — it's to assign a clear lead while preserving the partnership.
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 28px", background: COLORS.navy, borderRadius: "0 0 8px 8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 10, color: COLORS.mutedText }}>
          Section 4 of 4 &nbsp;|&nbsp; Enterprise Language Services & Access &nbsp;|&nbsp; Advocate Health
        </div>
        <div style={{ fontSize: 10, color: COLORS.seafoam, fontWeight: 600 }}>
          Each sub-function scored independently — adjust to model scenarios →
        </div>
      </div>
    </div>
  );
}