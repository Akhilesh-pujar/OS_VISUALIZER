import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function ThrashingViz() {
  const [degreeMP, setDegreeMP] = useState(9); // Degree of Multiprogramming (1..12); optimal knee is ~6!
  const [wsDelta, setWsDelta] = useState(5); // Working-set window size Δ
  const [resolvedThrash, setResolvedThrash] = useState(false);

  // CPU Utilization curve peaking around degree = 6 (~85%) then collapsing into Thrashing past degree = 7!
  const cpuUtil = degreeMP <= 6
    ? Math.min(86, 20 + degreeMP * 11)
    : Math.max(8, Math.round(86 - (degreeMP - 6) * 16));
  const diskPagingPct = degreeMP <= 6 ? degreeMP * 4 : Math.min(98, 24 + (degreeMP - 6) * 16);
  const isThrashing = degreeMP >= 8;

  // Working-Set sample window over textbook string: 2, 6, 1, 5, 7, 7, 7, 7, 5, 1, 6, 2, 3, 4, 1, 2
  const SAMPLE_REFS = [2, 6, 1, 5, 7, 7, 7, 7, 5, 1, 6, 2, 3, 4, 1, 2];
  const windowSlice = SAMPLE_REFS.slice(Math.max(0, 10 - wsDelta), 10);
  const uniqueWorkingSet = Array.from(new Set(windowSlice));

  const updateDegree = (val) => {
    setDegreeMP(val);
    if (val >= 4 && val <= 6) {
      setResolvedThrash(true);
    }
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fdf2f8", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🔥 Thrashing, Locality, Working-Set Model (Δ) &amp; Page-Fault Frequency
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          If a process does not have enough physical frames to hold its active <strong>Working Set</strong> of pages, it page-faults continuously — evicting a page it immediately needs again nanoseconds later!
          This high paging activity is called <strong>Thrashing</strong>: the system spends more time swapping pages than executing CPU instructions!
        </p>
      </div>

      {/* ── Student-Driven Thrashing Collapse & Recovery Lab ── */}
      <StudentInquiryLab
        title="The Thrashing Vicious Cycle & Working-Set Suspension"
        accentColor="#be185d"
        askPrompt="Currently 9 heavy processes are running concurrently in RAM (each needing ~12 frames, so Total Demand D = 108 frames > 72 RAM frames available). CPU utilization has crashed to ~38% while everyone waits for Disk Paging. What mistake does a naive Global Medium-Term CPU Scheduler make next?"
        predictOptions={[
          {
            id: "admits_more",
            label: "Seeing low CPU utilization (38%), the naive scheduler tries to boost CPU usage by ADMITTING EVEN MORE processes (10, 11, 12) — making Thrashing catastrophically worse!",
            isCorrect: true,
            feedback: "Spot on!! That is the deadly vicious cycle of Thrashing: low CPU usage tricks the scheduler into raising multiprogramming, shrinking frames per process further and crashing CPU utilization toward 0%!"
          },
          {
            id: "fixes_itself",
            label: "Admitting more processes pushes CPU utilization up to 100% automatically.",
            isCorrect: false,
            feedback: "Try pushing Degree of Multiprogramming from 9 → 12 below! CPU utilization collapses further toward 8% as disk queues choke every process!"
          }
        ]}
        explainPrompt="How does Peter Denning's Working-Set Model (with window Δ) prevent Thrashing cleanly?"
        explainOptions={[
          {
            id: "wss_suspend",
            label: "Track each process's active page set WSSᵢ in the last Δ memory references. If Total Demand D = ∑ WSSᵢ exceeds total RAM frames m, SUSPEND one or more processes until D ≤ m!",
            isCorrect: true,
            feedback: "Exact textbook principle! Suspending a few processes frees their frames so every remaining active process holds its entire Working Set in RAM, skyrocketing CPU utilization back to ~85%!"
          },
          {
            id: "disable_paging",
            label: "Disable virtual memory and force every process to fit in L1 CPU cache.",
            isCorrect: false,
            feedback: "Programs are megabytes/gigabytes large and cannot fit in L1 cache — suspending excess processes so ∑WSSᵢ ≤ RAM frames is the clean solution."
          }
        ]}
        applyChallenge={{
          prompt: "Apply Working-Set Thrashing Recovery: Suspend excess processes by dragging the 'Degree of Multiprogramming' slider down into the optimal zone (4–6 processes) so CPU Utilization jumps ≥ 75% without thrashing!",
          hint: "Slide 'Degree of Multiprogramming' left from 9 down to 5 or 6.",
          successCheck: () => resolvedThrash && !isThrashing && cpuUtil >= 70,
          successMessage: "Thrashing Cured! Suspending excess processes let the remaining processes hold their full Working Sets in RAM, pushing CPU Utilization right back to the peak knee!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Multiprogramming Slider + Live Meters */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", background: "#ffffff", border: "1.5px solid #000", borderRadius: 8, padding: "0.85rem 1rem" }}>
              <label style={{ fontWeight: 900, fontSize: "13.5px" }}>
                Degree of Multiprogramming: <strong style={{ color: isThrashing ? "#dc2626" : "#16a34a" }}>{degreeMP} Processes</strong>
                <input
                  disabled={!canDemonstrate}
                  type="range"
                  min={1}
                  max={12}
                  value={degreeMP}
                  onChange={(e) => { updateDegree(Number(e.target.value)); markDemonstrated(); }}
                  style={{ marginLeft: "0.75rem", verticalAlign: "middle" }}
                />
              </label>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <span style={{
                  background: isThrashing ? "#fee2e2" : "#dcfce7",
                  border: `1.5px solid ${isThrashing ? "#dc2626" : "#16a34a"}`,
                  color: isThrashing ? "#991b1b" : "#166534",
                  borderRadius: 8, padding: "0.35rem 0.75rem", fontSize: "13px", fontWeight: 900
                }}>
                  CPU Utilization: {cpuUtil}% {isThrashing ? "🚨 THRASHING!" : "✓ HEALTHY"}
                </span>
                <span style={{
                  background: "#fffbeb", border: "1.5px solid #d97706", color: "#92400e",
                  borderRadius: 8, padding: "0.35rem 0.75rem", fontSize: "13px", fontWeight: 900
                }}>
                  Disk Paging I/O: {diskPagingPct}%
                </span>
              </div>
            </div>

            {/* SVG Thrashing Curve */}
            <div style={{ background: "#ffffff", border: "1.5px solid #000", borderRadius: 10, padding: "0.75rem" }}>
              <svg viewBox="0 0 600 180" style={{ width: "100%", maxWidth: 620, display: "block", margin: "0 auto" }}>
                {/* Axes */}
                <line x1="50" y1="150" x2="560" y2="150" stroke="#000" strokeWidth="2" />
                <line x1="50" y1="20" x2="50" y2="150" stroke="#000" strokeWidth="2" />
                <text x="305" y="172" textAnchor="middle" fontSize="11" fontWeight="800">Degree of Multiprogramming →</text>
                <text x="18" y="85" textAnchor="middle" fontSize="11" fontWeight="800" transform="rotate(-90 18 85)">CPU Util %</text>

                {/* Curve Path */}
                <path d="M 60 135 Q 240 25 295 28 Q 345 30 390 115 T 540 142" fill="none" stroke="#2563eb" strokeWidth="3.5" />
                {/* Thrashing Zone shading */}
                <rect x="330" y="20" width="225" height="130" fill="#dc2626" opacity="0.1" />
                <text x="445" y="38" textAnchor="middle" fontSize="12" fontWeight="900" fill="#dc2626">THRASHING ZONE</text>

                {/* Live Current Dot */}
                <circle
                  cx={50 + degreeMP * 40}
                  cy={150 - (cpuUtil / 100) * 125}
                  r="8"
                  fill={isThrashing ? "#dc2626" : "#16a34a"}
                  stroke="#000"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        )}
      </StudentInquiryLab>

      {/* ── Interactive Working-Set Δ & Page-Fault Frequency (PFF) Panel ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
        <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 12, padding: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <span style={{ fontWeight: 900, fontSize: "14px" }}>🪟 Working-Set Window (Δ = {wsDelta})</span>
            <input type="range" min={2} max={10} value={wsDelta} onChange={(e) => setWsDelta(Number(e.target.value))} />
          </div>
          <div style={{ fontSize: "12.5px", color: "#475569", marginBottom: "0.5rem" }}>
            Recent Δ references: <code>[{windowSlice.join(", ")}]</code>
          </div>
          <div style={{ fontSize: "13px", fontWeight: 800, color: "#1d4ed8" }}>
            Working Set WS = &#123;{uniqueWorkingSet.join(", ")}&#125; → Minimum Frames Needed = <strong>{uniqueWorkingSet.length}</strong>
          </div>
        </div>

        <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 12, padding: "1rem" }}>
          <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.4rem" }}>📈 Page-Fault Frequency (PFF) Direct Control</div>
          <div style={{ fontSize: "12.5px", color: "#334155", lineHeight: 1.55 }}>
            Directly control thrashing with upper &amp; lower fault-rate thresholds:
            <ul style={{ margin: "0.35rem 0 0 1.1rem", padding: 0 }}>
              <li><strong>Fault Rate &gt; Upper Bound:</strong> Allocate <em>more</em> frames (or suspend a process if none free).</li>
              <li><strong>Fault Rate &lt; Lower Bound:</strong> Reclaim excess frames and donate them to needy processes!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
