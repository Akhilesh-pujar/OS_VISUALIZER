import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

// Silberschatz classic Segmentation Table!
const SEGMENT_TABLE = [
  { seg: 0, name: "Subroutine / Code", limit: 1000, base: 1400, color: "#2563eb", bg: "#eff6ff" },
  { seg: 1, name: "Sqrt Function", limit: 400, base: 6300, color: "#059669", bg: "#f0fdf4" },
  { seg: 2, name: "Runtime Stack", limit: 400, base: 4300, color: "#dc2626", bg: "#fef2f2" },
  { seg: 3, name: "Main Program", limit: 1100, base: 3200, color: "#7c3aed", bg: "#faf5ff" },
  { seg: 4, name: "Symbol Table", limit: 1000, base: 4700, color: "#d97706", bg: "#fffbeb" },
];

export default function SegmentationViz() {
  const [selectedSeg, setSelectedSeg] = useState(2); // Segment 2 (limit 400, base 4300)
  const [offsetInput, setOffsetInput] = useState(450); // Initially out of bounds (450 >= 400)!
  const [segResult, setSegResult] = useState(null);
  const [validMapped, setValidMapped] = useState(false);

  const translateSegment = () => {
    const entry = SEGMENT_TABLE.find((s) => s.seg === Number(selectedSeg));
    const d = Number(offsetInput);

    if (isNaN(d) || d < 0 || d >= entry.limit) {
      setSegResult({
        ok: false,
        msg: `🚨 HARDWARE SEGMENTATION FAULT (Trap to OS)! Accessed Segment ${entry.seg} (${entry.name}) at offset ${d}, which exceeds Limit (${entry.limit})!`
      });
    } else {
      const phys = entry.base + d;
      setValidMapped(true);
      setSegResult({
        ok: true,
        seg: entry.seg,
        phys,
        msg: `✅ SEGMENT TRANSLATED: Offset ${d} < Limit ${entry.limit}. Physical RAM Address = Base(${entry.base}) + Offset(${d}) = ${phys}!`
      });
    }
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fdf2f8", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🧩 Segmentation: Matching the Programmer's Logical View of Memory
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          Unlike Paging (fixed opaque chunks), <strong>Segmentation</strong> divides memory into variable-sized named units matching how programmers write software: <em>Main Program, Stack, Heap, Symbol Table, Functions</em>.
          A logical address is a 2-tuple <code>&lt;segment-number s, offset d&gt;</code> mapped through a <strong>Segment Table</strong> storing <code>(Limit, Base)</code> for every segment.
        </p>
      </div>

      {/* ── Student-Driven Segmentation Fault & Mapping Lab ── */}
      <StudentInquiryLab
        title="Segment Table Hardware Bounds Check & Physical Mapping Lab"
        accentColor="#be185d"
        askPrompt="Look at Segment 2 (Runtime Stack) in the Segment Table below: Limit = 400 bytes, Base = 4300. Suppose a stack overflow causes an access to <Segment 2, Offset 450>. What happens in hardware?"
        predictOptions={[
          {
            id: "overwrite_seg4",
            label: "It silently translates to 4300 + 450 = 4750 and corrupts Segment 4 (Symbol Table)!",
            isCorrect: false,
            feedback: "Notice Base of Symbol Table IS 4700! Thank goodness hardware catches d ≥ Limit BEFORE adding Base!"
          },
          {
            id: "segfault",
            label: "Hardware triggers a Trap (Segmentation Fault) because Offset 450 ≥ Limit 400!",
            isCorrect: true,
            feedback: "Spot on! That is literally where the famous C/C++ 'Segmentation Fault (SIGSEGV)' gets its name — stepping past a segment's Limit!"
          }
        ]}
        explainPrompt="Why do some Operating Systems (like x86 Intel & modern hybrid architectures) support BOTH Segmentation AND Paging (Paged Segmentation) instead of pure Segmentation alone?"
        explainOptions={[
          {
            id: "ext_frag",
            label: "Pure Segmentation uses variable-sized contiguous chunks, causing External Fragmentation! Paging each segment solves fragmentation while keeping logical protection.",
            isCorrect: true,
            feedback: "Exactly! Segments give logical boundaries & sharing (read-only Code vs read-write Data), while Paging eliminates External Fragmentation in physical RAM."
          },
          {
            id: "no_limit",
            label: "Because Paging disables all hardware memory protection.",
            isCorrect: false,
            feedback: "Paging also supports per-page Read/Write/Execute protection bits — combining both just marries programmer logical views with fixed RAM frames!"
          }
        ]}
        applyChallenge={{
          prompt: "Apply Valid Addressing: Select ANY Segment below, enter a legal offset strictly less than its Limit (e.g., Segment 3 with Offset 400), and click '⚡ Map <s, d> to RAM'!",
          hint: "Pick Segment 3 (Limit 1100, Base 3200), enter Offset 400, and press '⚡ Map <s, d> to RAM' (Physical = 3600).",
          successCheck: () => validMapped,
          successMessage: "Success! Legal logical tuple <s, d> mapped safely past the Limit check directly into its physical RAM Segment!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Input Row */}
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "end" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 900, marginBottom: "0.25rem" }}>Select Logical Segment (s)</label>
                <select
                  value={selectedSeg}
                  onChange={(e) => setSelectedSeg(Number(e.target.value))}
                  style={{ border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.65rem", fontSize: "13px", fontWeight: 800, background: "#fff" }}
                >
                  {SEGMENT_TABLE.map((s) => (
                    <option key={s.seg} value={s.seg}>Seg {s.seg}: {s.name} (Limit {s.limit})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 900, marginBottom: "0.25rem" }}>Offset (d)</label>
                <input
                  type="number"
                  value={offsetInput}
                  onChange={(e) => setOffsetInput(e.target.value)}
                  style={{ width: 100, border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.65rem", fontSize: "13px", fontWeight: 800 }}
                />
              </div>

              <button
                disabled={!canDemonstrate}
                onClick={() => { translateSegment(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#be185d",
                  color: "#ffffff", border: "2px solid #000", borderRadius: 8, padding: "0.5rem 1.1rem", fontSize: "13px", fontWeight: 900,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Map" : "⚡ Map <s, d> to RAM"}
              </button>
            </div>

            {/* Side-by-Side Logical Segments | Segment Table | Physical RAM */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.85rem" }}>
              {/* Segment Table */}
              <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.8rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: "0.45rem" }}>📋 Segment Table (Hardware)</div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", textAlign: "center" }}>
                  <thead>
                    <tr style={{ background: "#0f172a", color: "#fff" }}>
                      <th style={{ padding: "0.35rem" }}>Seg</th>
                      <th style={{ padding: "0.35rem" }}>Name</th>
                      <th style={{ padding: "0.35rem" }}>Limit</th>
                      <th style={{ padding: "0.35rem" }}>Base</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SEGMENT_TABLE.map((row) => (
                      <tr key={row.seg} style={{ background: Number(selectedSeg) === row.seg ? row.bg : "#fff", fontWeight: Number(selectedSeg) === row.seg ? 900 : 600 }}>
                        <td style={{ padding: "0.35rem", borderBottom: "1px solid #cbd5e1" }}>{row.seg}</td>
                        <td style={{ padding: "0.35rem", borderBottom: "1px solid #cbd5e1", textAlign: "left" }}>{row.name}</td>
                        <td style={{ padding: "0.35rem", borderBottom: "1px solid #cbd5e1" }}>{row.limit}</td>
                        <td style={{ padding: "0.35rem", borderBottom: "1px solid #cbd5e1" }}>{row.base}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Physical RAM Layout ordered by Base */}
              <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.8rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: "0.45rem" }}>🧠 Physical RAM Address Map</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                  {[...SEGMENT_TABLE].sort((a, b) => a.base - b.base).map((row) => {
                    const isHit = segResult?.ok && segResult.seg === row.seg;
                    return (
                      <div key={row.seg} style={{
                        background: isHit ? row.color : row.bg,
                        color: isHit ? "#ffffff" : "#000000",
                        border: `1.5px solid ${row.color}`, borderRadius: 6, padding: "0.35rem 0.6rem",
                        display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 800
                      }}>
                        <span>Seg {row.seg}: {row.name}</span>
                        <span>{row.base} – {row.base + row.limit}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {segResult && (
              <div style={{
                background: segResult.ok ? "#dcfce7" : "#fee2e2",
                border: `2px solid ${segResult.ok ? "#16a34a" : "#dc2626"}`,
                borderRadius: 8, padding: "0.75rem 1rem", fontSize: "13px", fontWeight: 800
              }}>
                {segResult.msg}
              </div>
            )}
          </div>
        )}
      </StudentInquiryLab>
    </div>
  );
}
