import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function MemoryBackgroundSwapping() {
  // ── MMU Hardware Base + Limit + Relocation Simulator ──
  const [baseReg, setBaseReg] = useState(300040);
  const [limitReg, setLimitReg] = useState(120900);
  const [logicalAddr, setLogicalAddr] = useState(150000); // Initially out of bounds for Inquiry Lab!
  const [mmuResult, setMmuResult] = useState(null);
  const [translatedValid, setTranslatedValid] = useState(false);

  // ── Swapping Simulator ──
  const [procSizeMB, setProcSizeMB] = useState(100);
  const [transferRateMBs, setTransferRateMBs] = useState(50);
  const [swapLocation, setSwapLocation] = useState("ram"); // "ram" | "swapping_out" | "disk" | "swapping_in"

  const runMMUCheck = () => {
    const val = Number(logicalAddr);
    if (isNaN(val) || val < 0) {
      setMmuResult({ ok: false, msg: "🚨 HARDWARE TRAP: Negative / Invalid logical address (< 0)!" });
      return;
    }
    if (val >= limitReg) {
      setMmuResult({
        ok: false,
        msg: `🚨 ADDRESSING ERROR TRAP TO OS! Logical Address (${val.toLocaleString()}) ≥ Limit Register (${limitReg.toLocaleString()}). Blocked before reaching Physical RAM!`
      });
    } else {
      const phys = baseReg + val;
      setTranslatedValid(true);
      setMmuResult({
        ok: true,
        phys,
        msg: `✅ VALID ACCESS: ${val.toLocaleString()} < ${limitReg.toLocaleString()}. Relocated via MMU: ${val.toLocaleString()} + Base(${baseReg.toLocaleString()}) = Physical RAM Address ${phys.toLocaleString()}!`
      });
    }
  };

  // Swap latency in ms (Silberschatz formula: transfer_time * 2 for swap-out + swap-in)
  const oneWaySec = procSizeMB / transferRateMBs;
  const totalSwapMs = Math.round(oneWaySec * 2 * 1000);

  const triggerSwapCycle = () => {
    setSwapLocation("swapping_out");
    setTimeout(() => {
      setSwapLocation("disk");
      setTimeout(() => {
        setSwapLocation("swapping_in");
        setTimeout(() => {
          setSwapLocation("ram");
        }, 700);
      }, 700);
    }, 700);
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#eff6ff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🧠 Memory Hardware Background, MMU Protection &amp; Swapping
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          Programs must be brought from disk into Main Memory (RAM) to run on a CPU core. Hardware enforces isolation between processes using a <strong>Base Register</strong> (starting physical address) and <strong>Limit Register</strong> (size of range), while the <strong>MMU (Memory-Management Unit)</strong> maps logical CPU addresses to physical RAM addresses at execution time!
        </p>
      </div>

      {/* ── Address Binding Stages ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000000", borderRadius: 12, padding: "1.1rem 1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h3 style={{ fontSize: "15px", fontWeight: 900, margin: "0 0 0.7rem 0" }}>
          📌 Three Stages of Address Binding (Symbolic → Relocatable → Physical)
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.75rem", fontSize: "13px" }}>
          {[
            { t: "1. Compile Time", bg: "#fef2f2", desc: "If starting RAM location is known ahead of time, absolute addresses are hardcoded (e.g., MS-DOS .COM programs). Must recompile if address changes!" },
            { t: "2. Load Time", bg: "#fffbeb", desc: "Compiler outputs relocatable code. Loader adds the Base Offset when loading into RAM. Logical = Physical once loaded, cannot move while running." },
            { t: "3. Execution Time (Modern OS)", bg: "#f0fdf4", desc: "Logical addresses remain distinct from Physical addresses! Hardware MMU dynamically adds the Relocation Register on EVERY memory reference, allowing processes to move!" }
          ].map((b) => (
            <div key={b.t} style={{ background: b.bg, border: "1.5px solid #000", borderRadius: 8, padding: "0.8rem" }}>
              <div style={{ fontWeight: 900, marginBottom: "0.3rem" }}>{b.t}</div>
              <div style={{ color: "#334155", lineHeight: 1.5 }}>{b.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Student-Driven MMU Hardware Relocation & Trap Lab ── */}
      <StudentInquiryLab
        title="MMU Hardware Relocation & Memory Protection Lab"
        accentColor="#2563eb"
        askPrompt="A process has Base Register = 300,040 and Limit Register = 120,900. Suppose a buggy pointer makes the CPU generate Logical Address = 150,000. What will the MMU hardware do?"
        predictOptions={[
          {
            id: "relocate_anyway",
            label: "Add Base + Logical = 450,040 and read whatever belongs to the next process in RAM.",
            isCorrect: false,
            feedback: "Dangerous! If the CPU allowed reading past Limit, one user process could steal passwords from another process or the OS kernel!"
          },
          {
            id: "trap_os",
            label: "Compare 150,000 < Limit (120,900) FIRST → Fails! Triggers an Addressing Error Trap to the OS.",
            isCorrect: true,
            feedback: "Correct! Hardware compares Logical Address against Limit BEFORE adding Base. Any access ≥ Limit immediately traps to the OS!"
          },
          {
            id: "wrap",
            label: "Wrap around modulo 120,900 to address 29,100.",
            isCorrect: false,
            feedback: "Memory protection never wraps out-of-bounds array/pointer errors silently — it halts the faulty instruction via a hardware trap."
          }
        ]}
        explainPrompt="In modern execution-time binding, WHY does the CPU always check Logical Address < Limit BEFORE adding the Relocation (Base) Register, instead of checking Physical Address against Base+Limit?"
        explainOptions={[
          {
            id: "clean_bounds",
            label: "Checking 0 ≤ Logical < Limit uses a single fast unsigned comparator independent of Base, preventing integer wrap/overflow bugs before relocation!",
            isCorrect: true,
            feedback: "Exactly! Logical addresses are 0-relative offsets, so comparing offset < limit is simple, fast, and mathematically immune to Base overflow."
          },
          {
            id: "slow",
            label: "Because physical RAM addresses do not have numbers.",
            isCorrect: false,
            feedback: "Physical RAM has numeric byte/word addresses too — checking offset < limit is just cleaner and happens earlier in the MMU pipeline."
          }
        ]}
        applyChallenge={{
          prompt: "Apply MMU Translation: Change Logical Address to a valid offset (e.g., 50,000) and press '⚡ Translate via MMU' to compute a legal Physical RAM Address!",
          hint: "Type any integer between 0 and 120,899 (e.g., 50000) into Logical Address and click '⚡ Translate via MMU'.",
          successCheck: () => translatedValid,
          successMessage: "MMU Translation Mastered! Valid Logical Addresses seamlessly map to Base + Offset inside Physical RAM!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", alignItems: "end" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 900, marginBottom: "0.25rem" }}>
                  CPU Logical Address (Offset)
                </label>
                <input
                  type="number"
                  value={logicalAddr}
                  onChange={(e) => setLogicalAddr(e.target.value)}
                  style={{ width: "100%", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.65rem", fontSize: "14px", fontWeight: 800, boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 900, marginBottom: "0.25rem" }}>
                  Relocation (Base Register)
                </label>
                <input
                  type="number"
                  value={baseReg}
                  onChange={(e) => setBaseReg(Number(e.target.value) || 0)}
                  style={{ width: "100%", border: "1.5px solid #000", borderRadius: 8, padding: "0.45rem 0.65rem", fontSize: "14px", fontWeight: 800, boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 900, marginBottom: "0.25rem" }}>
                  Limit Register (Size)
                </label>
                <input
                  type="number"
                  value={limitReg}
                  onChange={(e) => setLimitReg(Math.max(1, Number(e.target.value) || 1))}
                  style={{ width: "100%", border: "1.5px solid #000", borderRadius: 8, padding: "0.45rem 0.65rem", fontSize: "14px", fontWeight: 800, boxSizing: "border-box" }}
                />
              </div>

              <button
                disabled={!canDemonstrate}
                onClick={() => { runMMUCheck(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#2563eb",
                  color: "#ffffff", border: "2px solid #000000", borderRadius: 8,
                  padding: "0.52rem 1rem", fontSize: "13px", fontWeight: 900,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Run" : "⚡ Translate via MMU"}
              </button>
            </div>

            {/* Hardware Pipeline Visual */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.65rem", flexWrap: "wrap", padding: "0.75rem", background: "#ffffff", border: "1.5px solid #000", borderRadius: 8, fontSize: "12.5px", fontWeight: 800 }}>
              <span style={{ background: "#eff6ff", border: "1.5px solid #2563eb", padding: "0.4rem 0.7rem", borderRadius: 6 }}>
                CPU Logical = {Number(logicalAddr).toLocaleString()}
              </span>
              <span>→</span>
              <span style={{ background: "#fffbeb", border: "1.5px solid #d97706", padding: "0.4rem 0.7rem", borderRadius: 6 }}>
                &lt; Limit ({limitReg.toLocaleString()}) ?
              </span>
              <span>→</span>
              <span style={{ background: "#faf5ff", border: "1.5px solid #7c3aed", padding: "0.4rem 0.7rem", borderRadius: 6 }}>
                + Base ({baseReg.toLocaleString()})
              </span>
              <span>→</span>
              <span style={{
                background: mmuResult ? (mmuResult.ok ? "#dcfce7" : "#fee2e2") : "#f1f5f9",
                border: "1.5px solid #000",
                padding: "0.4rem 0.7rem", borderRadius: 6
              }}>
                {mmuResult ? (mmuResult.ok ? `RAM: ${mmuResult.phys.toLocaleString()}` : "TRAP TO OS!") : "Physical RAM"}
              </span>
            </div>

            {mmuResult && (
              <div style={{
                background: mmuResult.ok ? "#dcfce7" : "#fee2e2",
                border: `2px solid ${mmuResult.ok ? "#16a34a" : "#dc2626"}`,
                borderRadius: 8, padding: "0.75rem 1rem", fontSize: "13px", fontWeight: 800
              }}>
                {mmuResult.msg}
              </div>
            )}
          </div>
        )}
      </StudentInquiryLab>

      {/* ── Swapping & Backing Store Latency Visualizer ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.9rem" }}>
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: 900, margin: 0 }}>
              💽 Swapping: Moving Processes Between Main Memory &amp; Backing Store
            </h3>
            <div style={{ fontSize: "12.5px", color: "#475569" }}>
              When RAM overflows, a process is swapped out to fast Backing Store disk and swapped back in later. Swap time dominates context switching!
            </div>
          </div>
          <button
            onClick={triggerSwapCycle}
            disabled={swapLocation === "swapping_out" || swapLocation === "swapping_in"}
            style={{ background: "#0f172a", color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 1rem", fontSize: "12.5px", fontWeight: 900, cursor: "pointer" }}
          >
            🔄 Animate Swap Out → Swap In
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "1rem", alignItems: "center", marginBottom: "1rem" }}>
          <div style={{ background: "#f0fdf4", border: "2px solid #16a34a", borderRadius: 10, padding: "0.9rem", textAlign: "center", minHeight: 90 }}>
            <div style={{ fontWeight: 900, fontSize: "14px" }}>🧠 Main Memory (RAM)</div>
            <div style={{ marginTop: "0.4rem", fontSize: "13px", fontWeight: 800 }}>
              {swapLocation === "ram" ? `✅ Process P1 (${procSizeMB} MB) Active in RAM` : swapLocation === "swapping_out" ? "📤 Swapping Out →" : swapLocation === "swapping_in" ? "📥 Receiving Swap-In..." : "🕳️ Free Space Hole"}
            </div>
          </div>

          <div style={{ textAlign: "center", fontSize: "12px", fontWeight: 900, color: "#475569" }}>
            <div>{transferRateMBs} MB/s Bus</div>
            <div style={{ fontSize: "1.4rem" }}>⇄</div>
            <div style={{ color: "#dc2626" }}>Total Swap = {totalSwapMs} ms</div>
          </div>

          <div style={{ background: "#fffbeb", border: "2px solid #d97706", borderRadius: 10, padding: "0.9rem", textAlign: "center", minHeight: 90 }}>
            <div style={{ fontWeight: 900, fontSize: "14px" }}>💽 Backing Store (Disk / Swap File)</div>
            <div style={{ marginTop: "0.4rem", fontSize: "13px", fontWeight: 800 }}>
              {swapLocation === "disk" ? `💤 Process P1 (${procSizeMB} MB) Parked on Disk` : swapLocation === "swapping_out" ? "📥 Writing Image..." : swapLocation === "swapping_in" ? "← Reading Image 📤" : "Standby"}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", fontSize: "12.5px", fontWeight: 800, background: "#f8fafc", padding: "0.75rem", borderRadius: 8, border: "1px solid #cbd5e1" }}>
          <label>
            Process Size: <strong>{procSizeMB} MB</strong>
            <input type="range" min={10} max={500} step={10} value={procSizeMB} onChange={(e) => setProcSizeMB(Number(e.target.value))} style={{ marginLeft: "0.5rem" }} />
          </label>
          <label>
            Disk Transfer Rate: <strong>{transferRateMBs} MB/s</strong>
            <input type="range" min={20} max={500} step={10} value={transferRateMBs} onChange={(e) => setTransferRateMBs(Number(e.target.value))} style={{ marginLeft: "0.5rem" }} />
          </label>
          <span style={{ color: "#1e3a8a" }}>
            2-Way Context Switch Swap Time = 2 × ({procSizeMB} / {transferRateMBs}) = <strong>{totalSwapMs} ms</strong>!
          </span>
        </div>
      </div>
    </div>
  );
}
