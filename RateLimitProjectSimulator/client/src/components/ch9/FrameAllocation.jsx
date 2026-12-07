import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function FrameAllocation() {
  const TOTAL_FRAMES = 64; // Free RAM Frames available for user processes
  const SHELL_SIZE_KB = 10;
  const DB_SIZE_KB = 127;
  const TOTAL_SIZE_KB = SHELL_SIZE_KB + DB_SIZE_KB; // 137 KB

  const [allocPolicy, setAllocPolicy] = useState("equal"); // "equal" | "proportional"
  const [replaceScope, setReplaceScope] = useState("local"); // "local" | "global"
  const [testedProportional, setTestedProportional] = useState(false);

  const shellFrames = allocPolicy === "equal"
    ? Math.floor(TOTAL_FRAMES / 2)
    : Math.max(2, Math.round((SHELL_SIZE_KB / TOTAL_SIZE_KB) * TOTAL_FRAMES));
  const dbFrames = TOTAL_FRAMES - shellFrames;

  const shellNeeded = 6; // Shell needs ~6 frames comfortably
  const dbNeeded = 48; // Database needs ~48 frames to avoid heavy page faults

  const selectPolicy = (pol) => {
    setAllocPolicy(pol);
    if (pol === "proportional") setTestedProportional(true);
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#f0fdf4", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          ⚖️ Allocation of Frames: Minimum Frames, Equal vs. Proportional &amp; Global vs. Local
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          How does the OS divide <strong>m</strong> physical RAM frames among <strong>n</strong> competing processes?
          Every process needs at least a hardware-defined <strong>Minimum Number of Frames</strong> to complete a single machine instruction (e.g., an instruction crossing a page boundary with indirect operands), up to a fair share determined by Equal or Proportional sizing.
        </p>
      </div>

      {/* ── Student-Driven Frame Allocation Lab ── */}
      <StudentInquiryLab
        title="64 RAM Frames: Tiny 10 KB Shell vs. Huge 127 KB Database"
        accentColor="#16a34a"
        askPrompt="Two processes share 64 Physical RAM Frames: a tiny Shell (10 KB, needs ~6 frames) and a huge Database (127 KB, needs ~48 frames). Under Equal Allocation, BOTH receive 32 frames. What goes wrong?"
        predictOptions={[
          {
            id: "fair_good",
            label: "Everything runs smoothly because both processes got an equal 50/50 split.",
            isCorrect: false,
            feedback: "Think about the sizes! Shell only has 10 KB (10 pages max!), so 22+ frames sit completely IDLE in Shell while Database (needing 48 frames) thrashes badly on 32 frames!"
          },
          {
            id: "waste_starve",
            label: "Wasteful & Unbalanced! Shell leaves ~26 frames unused while the 127 KB Database suffers severe Page Faults!",
            isCorrect: true,
            feedback: "Spot on! Equal allocation starves large memory-intensive processes and wastes scarce RAM on tiny background utilities."
          }
        ]}
        explainPrompt="After comparing Equal vs. Proportional Allocation: Why might a High-Priority real-time process prefer GLOBAL Page Replacement over LOCAL Page Replacement?"
        explainOptions={[
          {
            id: "global_flex",
            label: "Global Replacement lets the high-priority process steal free/old frames from lower-priority processes when it needs extra working memory, boosting overall throughput!",
            isCorrect: true,
            feedback: "Correct! Global Replacement generally achieves higher overall system throughput, though a process's fault rate now depends partly on other processes' behavior."
          },
          {
            id: "global_slow",
            label: "Because Global Replacement forbids any process from having more than 1 frame.",
            isCorrect: false,
            feedback: "Quite the opposite — Global Replacement lets growing processes borrow frames dynamically from the global pool."
          }
        ]}
        applyChallenge={{
          prompt: "Apply Proportional Allocation: Switch Policy below to 'Proportional Allocation (sᵢ / S × m)' and verify BOTH Shell (needs 6) and Database (needs 48) fit comfortably!",
          hint: "Click 'Proportional Allocation (sᵢ / S × 64)' below and inspect the frame bars.",
          successCheck: () => testedProportional && allocPolicy === "proportional",
          successMessage: "Balanced! Shell gets 5 frames and Database gets 59 frames (exceeding its 48-frame need!), eliminating wasteful starvation!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                <button
                  disabled={!canDemonstrate}
                  onClick={() => { selectPolicy("equal"); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#cbd5e1" : allocPolicy === "equal" ? "#dc2626" : "#fff",
                    color: allocPolicy === "equal" ? "#fff" : "#000",
                    border: "1.5px solid #000", borderRadius: 8, padding: "0.45rem 0.9rem", fontSize: "12.5px", fontWeight: 900,
                    cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  {!canDemonstrate ? "🔒 Predict Above" : "Equal Allocation (m / n = 32 each)"}
                </button>
                <button
                  disabled={!canDemonstrate}
                  onClick={() => { selectPolicy("proportional"); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#cbd5e1" : allocPolicy === "proportional" ? "#16a34a" : "#fff",
                    color: allocPolicy === "proportional" ? "#fff" : "#000",
                    border: "1.5px solid #000", borderRadius: 8, padding: "0.45rem 0.9rem", fontSize: "12.5px", fontWeight: 900,
                    cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  {!canDemonstrate ? "🔒 Predict Above" : "Proportional Allocation (sᵢ / S × 64)"}
                </button>
              </div>

              <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                <span style={{ fontSize: "12px", fontWeight: 800 }}>Replacement Scope:</span>
                {["local", "global"].map((sc) => (
                  <button
                    key={sc}
                    onClick={() => setReplaceScope(sc)}
                    style={{
                      background: replaceScope === sc ? "#0f172a" : "#fff",
                      color: replaceScope === sc ? "#fff" : "#000",
                      border: "1.5px solid #000", borderRadius: 6, padding: "0.3rem 0.7rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer",
                      textTransform: "uppercase"
                    }}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>

            {/* Process Allocation Visual Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.9rem" }}>
              {/* Shell */}
              <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.9rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: "14px", marginBottom: "0.4rem" }}>
                  <span>🐚 P1: Tiny Shell (10 KB)</span>
                  <span style={{ color: "#2563eb" }}>{shellFrames} Frames Allocated</span>
                </div>
                <div style={{ height: 18, background: "#e2e8f0", borderRadius: 5, border: "1.5px solid #000", overflow: "hidden", marginBottom: "0.4rem" }}>
                  <div style={{ width: `${(shellFrames / TOTAL_FRAMES) * 100}%`, height: "100%", background: "#2563eb", transition: "width 0.3s" }} />
                </div>
                <div style={{ fontSize: "12px", color: "#334155", fontWeight: 700 }}>
                  Working Need: ~{shellNeeded} frames.{" "}
                  {shellFrames > shellNeeded + 5
                    ? `⚠️ ${shellFrames - shellNeeded} frames sitting WASTED!`
                    : "✅ Right-sized allocation!"}
                </div>
              </div>

              {/* Database */}
              <div style={{
                background: dbFrames >= dbNeeded ? "#f0fdf4" : "#fef2f2",
                border: `2px solid ${dbFrames >= dbNeeded ? "#16a34a" : "#dc2626"}`,
                borderRadius: 10, padding: "0.9rem"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: "14px", marginBottom: "0.4rem" }}>
                  <span>🗄️ P2: Huge Database (127 KB)</span>
                  <span style={{ color: dbFrames >= dbNeeded ? "#166534" : "#dc2626" }}>{dbFrames} Frames Allocated</span>
                </div>
                <div style={{ height: 18, background: "#e2e8f0", borderRadius: 5, border: "1.5px solid #000", overflow: "hidden", marginBottom: "0.4rem" }}>
                  <div style={{ width: `${(dbFrames / TOTAL_FRAMES) * 100}%`, height: "100%", background: dbFrames >= dbNeeded ? "#16a34a" : "#dc2626", transition: "width 0.3s" }} />
                </div>
                <div style={{ fontSize: "12px", fontWeight: 800, color: dbFrames >= dbNeeded ? "#166534" : "#991b1b" }}>
                  Working Need: ~{dbNeeded} frames.{" "}
                  {dbFrames >= dbNeeded
                    ? "✅ Exceeds 48-frame Working Set — smooth fast execution!"
                    : "🚨 STARVED! Short by 16 frames → heavy Page Fault thrashing!"}
                </div>
              </div>
            </div>

            <div style={{ background: "#0f172a", color: "#f8fafc", borderRadius: 8, padding: "0.7rem 0.9rem", fontSize: "12.5px" }}>
              <strong>Active Replacement Scope ({replaceScope.toUpperCase()}):</strong>{" "}
              {replaceScope === "local"
                ? "Each process can ONLY evict from its OWN allocated frames — isolates faults, so P2's pressure cannot disrupt P1."
                : "A faulting process can steal a victim frame from the global system pool (including other lower-priority processes) — higher overall throughput, variable per-process speed."}
            </div>
          </div>
        )}
      </StudentInquiryLab>
    </div>
  );
}
