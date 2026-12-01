import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

const COFFMAN_CONDITIONS = [
  {
    num: "1",
    title: "Mutual Exclusion",
    icon: "🔒",
    color: "#dc2626",
    bg: "#fef2f2",
    desc: "At least one resource must be held in a non-shareable mode. Only one process at a time can use the resource; other requesting processes must be delayed."
  },
  {
    num: "2",
    title: "Hold and Wait",
    icon: "✊",
    color: "#d97706",
    bg: "#fffbeb",
    desc: "A process must be currently holding at least one resource AND waiting to acquire additional resources that are currently being held by other processes."
  },
  {
    num: "3",
    title: "No Preemption",
    icon: "🚫",
    color: "#7c3aed",
    bg: "#faf5ff",
    desc: "Resources cannot be forcibly taken away from a process; a resource can be released only voluntarily by the process holding it after it completes its task."
  },
  {
    num: "4",
    title: "Circular Wait",
    icon: "🔄",
    color: "#2563eb",
    bg: "#eff6ff",
    desc: "A closed chain {P0, P1, ..., Pn} exists such that P0 waits for a resource held by P1, P1 waits for P2, ..., and Pn waits for a resource held by P0."
  }
];

export default function DeadlockCharacterization() {
  // Scenario A: Multi-instance RAG with a cycle that is NOT a deadlock (Silberschatz classic fig 7.3!)
  // Scenario B: Multi-instance RAG with a cycle that IS a deadlock (fig 7.2)
  const [scenario, setScenario] = useState("cycle_no_deadlock"); // "cycle_no_deadlock" | "cycle_deadlock"
  const [stepPhase, setStepPhase] = useState(0); // 0=Initial Graph, 1=Simulated Execution

  const runSimulation = () => {
    setStepPhase(1);
  };

  const resetGraph = (nextScen) => {
    if (nextScen) setScenario(nextScen);
    setStepPhase(0);
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#faf5ff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🕸️ Deadlock Characterization: 4 Necessary Conditions &amp; Resource-Allocation Graphs
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          A deadlock situation can arise if and only if <strong>ALL FOUR</strong> Coffman conditions hold simultaneously in a system.
          We model resource dependencies with a directed <strong>Resource-Allocation Graph (RAG)</strong>: circles represent processes (P<sub>i</sub>), rectangles with dots represent resource instances (R<sub>j</sub>), P<sub>i</sub> → R<sub>j</sub> is a <strong>Request Edge</strong>, and R<sub>j</sub> → P<sub>i</sub> is an <strong>Assignment Edge</strong>.
        </p>
      </div>

      {/* ── 4 Necessary Conditions Cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.85rem" }}>
        {COFFMAN_CONDITIONS.map((c) => (
          <div key={c.num} style={{ background: c.bg, border: "2px solid #000000", borderRadius: 12, padding: "1rem", boxShadow: "3px 3px 0px #000000" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
              <span style={{ fontSize: "1.4rem" }}>{c.icon}</span>
              <span style={{ fontSize: "15px", fontWeight: 900, color: c.color }}>
                {c.num}. {c.title}
              </span>
            </div>
            <div style={{ fontSize: "12.5px", lineHeight: 1.55, color: "#1f2937" }}>{c.desc}</div>
          </div>
        ))}
      </div>

      {/* ── Interactive RAG Cycle vs Deadlock Student-Driven Lab ── */}
      <StudentInquiryLab
        title="The Classic RAG Cycle Trap (Single vs. Multi-Instance Resources)"
        accentColor="#7c3aed"
        askPrompt="Inspect the Resource-Allocation Graph below carefully! Note that Resource R2 has TWO instances (two dots), and P4 holds one dot without requesting anything else. There is clearly a cycle: P1 → R1 → P3 → R2 → P1. Does this cycle guarantee a DEADLOCK?"
        predictOptions={[
          {
            id: "yes_always",
            label: "Yes! Any cycle in a Resource-Allocation Graph ALWAYS means Deadlock.",
            isCorrect: false,
            feedback: "Aha! That theorem ONLY holds when every resource has a SINGLE instance. Here R2 has 2 instances!"
          },
          {
            id: "no_free_p4",
            label: "No Deadlock! Process P4 is NOT waiting, so it will finish, release R2, and break the cycle.",
            isCorrect: true,
            feedback: "Brilliant insight! Even though P1-R1-P3-R2 forms a cycle, P4 holds the 2nd instance of R2 independently, finishes, and frees R2 for P3!"
          },
          {
            id: "only_p2",
            label: "P1 and P3 deadlock, but R1 duplicates itself.",
            isCorrect: false,
            feedback: "Resources never duplicate themselves — rather, P4 voluntarily releases its instance of R2!"
          }
        ]}
        explainPrompt="After running the simulation and seeing P4 release R2: What is the exact mathematical relationship between a RAG Cycle and Deadlock?"
        explainOptions={[
          {
            id: "suff_single",
            label: "A cycle is NECESSARY for deadlock, and SUFFICIENT ONLY IF every resource in the cycle has 1 instance. With multiple instances, a cycle is necessary but NOT sufficient.",
            isCorrect: true,
            feedback: "100% textbook precision! No cycle = guaranteed no deadlock. Cycle + 1 instance per resource = definite deadlock. Cycle + multiple instances = possible deadlock (must check if someone outside the cycle can release an instance)."
          },
          {
            id: "never_matters",
            label: "Cycles never cause deadlocks unless there are at least 4 processes.",
            isCorrect: false,
            feedback: "Even 2 processes (P1 and P2) can form a deadly cycle if each holds 1 single-instance resource the other wants."
          }
        ]}
        applyChallenge={{
          prompt: "Apply & Compare: Switch the Graph Scenario selector below to 'Scenario B: True Multi-Instance Deadlock' and run the simulation to see when a multi-instance RAG DOES deadlock!",
          hint: "Click 'Scenario B (Deadlock!)' button and press '▶ Trace Resource Execution'.",
          successCheck: () => scenario === "cycle_deadlock" && stepPhase === 1,
          successMessage: "Verified! In Scenario B, P2 also joins a cycle with R2 (no non-blocked holder remains), creating TWO interlocking cycles and a genuine Deadlock!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  onClick={() => resetGraph("cycle_no_deadlock")}
                  style={{
                    background: scenario === "cycle_no_deadlock" ? "#16a34a" : "#ffffff",
                    color: scenario === "cycle_no_deadlock" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000000", borderRadius: 8, padding: "0.4rem 0.85rem", fontSize: "12px", fontWeight: 800, cursor: "pointer"
                  }}
                >
                  Scenario A: Cycle WITHOUT Deadlock
                </button>
                <button
                  onClick={() => resetGraph("cycle_deadlock")}
                  style={{
                    background: scenario === "cycle_deadlock" ? "#dc2626" : "#ffffff",
                    color: scenario === "cycle_deadlock" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000000", borderRadius: 8, padding: "0.4rem 0.85rem", fontSize: "12px", fontWeight: 800, cursor: "pointer"
                  }}
                >
                  Scenario B: Multi-Instance WITH Deadlock
                </button>
              </div>

              <button
                disabled={!canDemonstrate}
                onClick={() => { runSimulation(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#000000",
                  color: "#ffffff",
                  border: "2px solid #000000", borderRadius: 8, padding: "0.45rem 1rem",
                  fontSize: "12.5px", fontWeight: 900, cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Trace" : "▶ Trace Resource Execution"}
              </button>
            </div>

            {/* Interactive SVG RAG Diagram */}
            <div style={{ background: "#ffffff", border: "1.5px solid #000000", borderRadius: 10, padding: "0.5rem", overflowX: "auto" }}>
              <svg viewBox="0 0 760 280" style={{ width: "100%", maxWidth: 760, display: "block", margin: "0 auto" }}>
                <defs>
                  <marker id="arrowBlack" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L8,3 z" fill="#0f172a" />
                  </marker>
                  <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L8,3 z" fill="#dc2626" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L8,3 z" fill="#16a34a" />
                  </marker>
                </defs>

                {/* Resource R1 (Top-Left, 1 instance) */}
                <rect x="140" y="30" width="76" height="54" rx="6" fill="#fffbeb" stroke="#000" strokeWidth="2.5" />
                <text x="178" y="49" textAnchor="middle" fontSize="13" fontWeight="900">R1 (1 inst)</text>
                <circle cx="178" cy="68" r="7" fill="#0f172a" />

                {/* Resource R2 (Bottom-Center, 2 instances) */}
                <rect x="330" y="190" width="110" height="58" rx="6" fill="#eff6ff" stroke="#000" strokeWidth="2.5" />
                <text x="385" y="209" textAnchor="middle" fontSize="13" fontWeight="900">R2 (2 inst)</text>
                <circle cx="360" cy="230" r="7" fill={stepPhase === 1 && scenario === "cycle_no_deadlock" ? "#16a34a" : "#0f172a"} />
                <circle cx="410" cy="230" r="7" fill="#0f172a" />

                {/* Resource R3 (Top-Right, 2 instances in Scenario B, unused in Scenario A) */}
                {scenario === "cycle_deadlock" && (
                  <>
                    <rect x="520" y="30" width="90" height="54" rx="6" fill="#fef2f2" stroke="#000" strokeWidth="2.5" />
                    <text x="565" y="49" textAnchor="middle" fontSize="13" fontWeight="900">R3 (2 inst)</text>
                    <circle cx="548" cy="68" r="7" fill="#0f172a" />
                    <circle cx="582" cy="68" r="7" fill="#0f172a" />
                  </>
                )}

                {/* Processes */}
                {/* P1 */}
                <circle cx="90" cy="145" r="28" fill={stepPhase === 1 && scenario === "cycle_deadlock" ? "#fee2e2" : "#ffffff"} stroke="#000" strokeWidth="2.5" />
                <text x="90" y="150" textAnchor="middle" fontSize="15" fontWeight="900">P1</text>

                {/* P3 */}
                <circle cx="385" cy="95" r="28" fill={stepPhase === 1 && scenario === "cycle_deadlock" ? "#fee2e2" : stepPhase === 1 ? "#dcfce7" : "#ffffff"} stroke="#000" strokeWidth="2.5" />
                <text x="385" y="100" textAnchor="middle" fontSize="15" fontWeight="900">P3</text>

                {/* P4 (Scenario A: Free! Terminates and releases R2 dot1) OR P2 (Scenario B: requests R2) */}
                {scenario === "cycle_no_deadlock" ? (
                  <>
                    <circle cx="620" cy="215" r="28" fill={stepPhase === 1 ? "#dcfce7" : "#fefce8"} stroke={stepPhase === 1 ? "#16a34a" : "#000"} strokeWidth="2.5" />
                    <text x="620" y="218" textAnchor="middle" fontSize="15" fontWeight="900">P4</text>
                    <text x="620" y="258" textAnchor="middle" fontSize="11" fontWeight="800" fill="#15803d">
                      {stepPhase === 1 ? "✓ FINISHED! Released R2" : "Needs nothing else!"}
                    </text>
                    {/* Assignment R2 -> P4 (disappears on stepPhase === 1) */}
                    {stepPhase === 0 && (
                      <line x1="418" y1="230" x2="588" y2="218" stroke="#16a34a" strokeWidth="2.5" markerEnd="url(#arrowGreen)" />
                    )}
                  </>
                ) : (
                  <>
                    <circle cx="630" cy="180" r="28" fill={stepPhase === 1 ? "#fee2e2" : "#ffffff"} stroke="#dc2626" strokeWidth="2.5" />
                    <text x="630" y="185" textAnchor="middle" fontSize="15" fontWeight="900">P2</text>
                    {/* R2 -> P2 and P2 -> R3 -> P3 */}
                    <line x1="418" y1="226" x2="600" y2="188" stroke="#dc2626" strokeWidth="2.5" markerEnd="url(#arrowRed)" />
                    <line x1="615" y1="154" x2="582" y2="88" stroke="#dc2626" strokeWidth="2.5" markerEnd="url(#arrowRed)" strokeDasharray="5,3" />
                    <line x1="520" y1="62" x2="416" y2="90" stroke="#dc2626" strokeWidth="2.5" markerEnd="url(#arrowRed)" />
                    <line x1="414" y1="88" x2="517" y2="55" stroke="#dc2626" strokeWidth="2" markerEnd="url(#arrowRed)" />
                  </>
                )}

                {/* Core Cycle Edges */}
                {/* P1 -> R1 (Request) */}
                <line x1="108" y1="122" x2="152" y2="88" stroke="#dc2626" strokeWidth="2.5" markerEnd="url(#arrowRed)" />
                {/* R1 -> P3 (Assignment) */}
                <line x1="216" y1="62" x2="353" y2="90" stroke="#0f172a" strokeWidth="2.5" markerEnd="url(#arrowBlack)" />
                {/* P3 -> R2 (Request) */}
                <line x1="385" y1="125" x2="385" y2="186" stroke="#dc2626" strokeWidth="2.5" markerEnd="url(#arrowRed)" />
                {/* R2 -> P1 (Assignment) */}
                <line x1="330" y1="215" x2="122" y2="154" stroke="#0f172a" strokeWidth="2.5" markerEnd="url(#arrowBlack)" />

                {/* Legend */}
                <text x="20" y="268" fontSize="11" fontWeight="800" fill="#dc2626">Red Arrow: Request (Pi → Rj)</text>
                <text x="240" y="268" fontSize="11" fontWeight="800" fill="#0f172a">Black Arrow: Assigned (Rj → Pi)</text>
              </svg>
            </div>

            {/* Result Status */}
            <div style={{
              background: stepPhase === 0 ? "#ffffff" : scenario === "cycle_no_deadlock" ? "#dcfce7" : "#fee2e2",
              border: "1.5px solid #000000", borderRadius: 8, padding: "0.7rem 0.9rem", fontSize: "13px", fontWeight: 700
            }}>
              {stepPhase === 0 && "Status: Graph Ready. Notice the highlighted red request cycle (P1 → R1 → P3 → R2 → P1)."}
              {stepPhase === 1 && scenario === "cycle_no_deadlock" && "✅ Execution Result: NO DEADLOCK! P4 held the 2nd instance of R2 without waiting, finished cleanly, and returned its R2 dot. P3 immediately grabs it, releases R1, and P1 runs!"}
              {stepPhase === 1 && scenario === "cycle_deadlock" && "🚨 Execution Result: DEADLOCKED! Both instances of R2 are held by P1 and P2, while P1 waits for R1 (held by P3) and P2 waits for R3 (held by P3), while P3 waits for R2. Zero processes can complete!"}
            </div>
          </div>
        )}
      </StudentInquiryLab>
    </div>
  );
}
