import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

const INITIAL_PAGES = [
  { page: "A", frame: 4, valid: true },
  { page: "B", frame: null, valid: false },
  { page: "C", frame: 6, valid: true },
  { page: "D", frame: null, valid: false },
];

export default function DemandPaging() {
  const [pages, setPages] = useState(INITIAL_PAGES);
  const [faultStep, setFaultStep] = useState(0); // 0=idle, 1..6 = 6 textbook Page Fault steps
  const [targetPage, setTargetPage] = useState("B");
  const [memAccessNs, setMemAccessNs] = useState(200);
  const [faultTimeMs, setFaultTimeMs] = useState(8); // 8,000,000 ns
  const [faultRateP, setFaultRateP] = useState(0.001); // 0.1%
  const [resolvedD, setResolvedD] = useState(false);

  const FAULT_STEPS = [
    { step: 1, title: "1. Hardware Trap to OS", desc: `CPU reads Page ${targetPage}, sees Valid-Invalid Bit = 'i' (Invalid / Not in RAM) → raises Page Fault Trap!` },
    { step: 2, title: "2. Check PCB Internal Table", desc: "OS checks process internal memory map: is this a truly illegal Segfault, or valid on Backing Store? Valid!" },
    { step: 3, title: "3. Allocate Free Physical Frame", desc: `OS grabs a free physical frame (Frame ${targetPage === "B" ? 2 : 7}) from the Kernel Free-Frame List.` },
    { step: 4, title: "4. Disk Read from Backing Store", desc: `Schedule disk DMA read to bring Page ${targetPage} into Physical Frame ${targetPage === "B" ? 2 : 7}. (Slowest step: ~8 ms!)` },
    { step: 5, title: "5. Update Page Table (v = valid)", desc: `Modify Page ${targetPage}'s entry: Frame = ${targetPage === "B" ? 2 : 7}, Valid-Invalid Bit = 'v'!` },
    { step: 6, title: "6. Restart Faulting Instruction", desc: `CPU seamlessly re-executes the interrupted instruction — Page ${targetPage} is now a fast RAM Hit!` },
  ];

  const stepPageFault = (pageLetter) => {
    const pObj = pages.find((x) => x.page === pageLetter);
    if (pObj.valid && faultStep === 0) {
      return;
    }
    setTargetPage(pageLetter);
    if (faultStep < 6) {
      const next = faultStep + 1;
      setFaultStep(next);
      if (next === 5) {
        const assignedFrame = pageLetter === "B" ? 2 : 7;
        setPages((prev) => prev.map((x) => (x.page === pageLetter ? { ...x, frame: assignedFrame, valid: true } : x)));
      }
      if (next === 6 && pageLetter === "D") {
        setResolvedD(true);
      }
    } else {
      setFaultStep(0);
    }
  };

  const resetDemand = () => {
    setPages(INITIAL_PAGES);
    setFaultStep(0);
    setTargetPage("B");
    setResolvedD(false);
  };

  // EAT = (1 - p) * ma + p * page_fault_time
  const faultNs = faultTimeMs * 1_000_000;
  const eatNs = Math.round((1 - faultRateP) * memAccessNs + faultRateP * faultNs);
  const slowdown = (eatNs / memAccessNs).toFixed(1);

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fffbeb", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          ⚡ Demand Paging &amp; The 6-Step Page Fault Handler
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          A <strong>Demand-Paging System</strong> works like a lazy swapper (called a <strong>Pager</strong>): never bring a page into physical RAM until it is actually demanded!
          Each Page Table entry has a <strong>Valid-Invalid Bit</strong> (<code>v</code> = legal &amp; resident in RAM; <code>i</code> = either illegal OR valid on disk).
          Touching an <code>i</code> page triggers a <strong>Page Fault Trap</strong>!
        </p>
      </div>

      {/* ── Student-Driven Demand Paging Lab ── */}
      <StudentInquiryLab
        title="Valid-Invalid Bit & Page Fault Recovery Pipeline"
        accentColor="#d97706"
        askPrompt="Look at the Process Page Table below: Page A (v) is in Frame 4, while Page B (i) is NOT in RAM yet (still on disk). When the CPU runs 'LOAD R1, [Page B]', what happens?"
        predictOptions={[
          {
            id: "segfault_crash",
            label: "The OS immediately crashes the process with a fatal Segmentation Fault.",
            isCorrect: false,
            feedback: "Not if Page B is valid in the process's logical map! Only truly illegal unmapped addresses crash — demand-paged pages are transparently loaded from disk."
          },
          {
            id: "page_fault_restart",
            label: "Hardware traps to the OS (Page Fault); OS fetches Page B from disk into a free frame, flips bit i → v, and restarts the LOAD instruction!",
            isCorrect: true,
            feedback: "Spot on! Once the instruction restarts, Page B is in RAM and execution resumes transparently as if the fault never occurred."
          }
        ]}
        explainPrompt="After stepping through all 6 Page Fault steps: Why must the Page Fault Rate (p) be kept near 0.0001 (less than 1 fault in 10,000 accesses) for acceptable computer performance?"
        explainOptions={[
          {
            id: "disk_gap",
            label: "Disk read service takes ~8,000,000 ns (8 ms) vs ~200 ns for RAM — a 40,000× speed gap! Even p = 0.001 slows effective memory speed by ~40×!",
            isCorrect: true,
            feedback: "Exact math! Look at the EAT calculator below: even 1 fault per 1,000 accesses drops memory speed from 200 ns to ~8,200 ns (41× slower)!"
          },
          {
            id: "ram_shrinks",
            label: "Because each page fault permanently shrinks the physical RAM capacity by 4 KB.",
            isCorrect: false,
            feedback: "RAM capacity stays constant — the slowdown comes purely from mechanical/flash disk I/O latency dominating nanosecond RAM speed."
          }
        ]}
        applyChallenge={{
          prompt: "Apply & Complete Fault Handling: Select 'Access Page D (on Disk)' below and walk it through all 6 Page Fault Handler steps until Page D flips to Valid ('v') in Frame 7!",
          hint: "Select Page D in the dropdown or click '▶ Step Page D Fault Handler' 6 times until step 6 completes.",
          successCheck: () => resolvedD,
          successMessage: "All 6 Page Fault Steps Mastered! Page D was cleanly loaded from Backing Store into Frame 7 and its Page Table bit updated to 'v'!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                <button
                  disabled={!canDemonstrate || (pages.find((p) => p.page === "B").valid && targetPage === "B" && faultStep >= 6)}
                  onClick={() => { stepPageFault("B"); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#94a3b8" : "#d97706", color: "#ffffff",
                    border: "2px solid #000", borderRadius: 8, padding: "0.45rem 1rem", fontSize: "12.5px", fontWeight: 900,
                    cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  {!canDemonstrate ? "🔒 Predict Above" : targetPage === "B" && faultStep > 0 && faultStep < 6 ? `▶ Next Fault Step (${faultStep}/6)` : "▶ Access Page B (Fault!)"}
                </button>
                <button
                  disabled={!canDemonstrate}
                  onClick={() => { if (targetPage !== "D") setFaultStep(0); stepPageFault("D"); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#94a3b8" : "#2563eb", color: "#ffffff",
                    border: "2px solid #000", borderRadius: 8, padding: "0.45rem 1rem", fontSize: "12.5px", fontWeight: 900,
                    cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  {targetPage === "D" && faultStep > 0 && faultStep < 6 ? `▶ Step Page D Fault (${faultStep}/6)` : "▶ Access Page D (on Disk)"}
                </button>
              </div>
              <button
                onClick={resetDemand}
                style={{ background: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.85rem", fontSize: "12.5px", fontWeight: 800, cursor: "pointer" }}
              >
                ↺ Reset
              </button>
            </div>

            {/* Page Table + 6-Step Tracker */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "1rem" }}>
              {/* Page Table */}
              <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.85rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: "0.45rem" }}>📋 Process Page Table</div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px", textAlign: "center" }}>
                  <thead>
                    <tr style={{ background: "#0f172a", color: "#fff" }}>
                      <th style={{ padding: "0.35rem" }}>Page</th>
                      <th style={{ padding: "0.35rem" }}>Frame</th>
                      <th style={{ padding: "0.35rem" }}>Valid-Invalid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pages.map((row) => (
                      <tr key={row.page} style={{ background: row.valid ? "#f0fdf4" : "#fef2f2", fontWeight: 800 }}>
                        <td style={{ padding: "0.4rem", borderBottom: "1px solid #cbd5e1" }}>Page {row.page}</td>
                        <td style={{ padding: "0.4rem", borderBottom: "1px solid #cbd5e1" }}>{row.frame !== null ? `Frame ${row.frame}` : "— (Disk)"}</td>
                        <td style={{ padding: "0.4rem", borderBottom: "1px solid #cbd5e1" }}>
                          <span style={{
                            padding: "2px 7px", borderRadius: 4, fontWeight: 900,
                            background: row.valid ? "#16a34a" : "#dc2626", color: "#fff"
                          }}>
                            {row.valid ? "v (Valid)" : "i (Invalid)"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 6-Step Page Fault Pipeline */}
              <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.85rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: "0.2rem" }}>🛠️ Page Fault Service Sequence (Page {targetPage})</div>
                {FAULT_STEPS.map((fs) => {
                  const active = faultStep === fs.step;
                  const done = faultStep > fs.step;
                  return (
                    <div key={fs.step} style={{
                      background: active ? "#fef3c7" : done ? "#dcfce7" : "#f8fafc",
                      border: active ? "2px solid #d97706" : "1px solid #cbd5e1",
                      borderRadius: 6, padding: "0.35rem 0.6rem", fontSize: "12px"
                    }}>
                      <strong>{done ? "✓ " : ""}{fs.title}:</strong> {fs.desc}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </StudentInquiryLab>

      {/* ── Demand Paging EAT Calculator ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 12, padding: "1.1rem 1.25rem", boxShadow: "3px 3px 0px #000" }}>
        <h3 style={{ fontSize: "15.5px", fontWeight: 900, margin: "0 0 0.65rem 0" }}>
          📊 Demand-Paging Effective Access Time: EAT = (1 − p) × ma + p × (Page Fault Time)
        </h3>
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "center", fontSize: "13px", fontWeight: 800 }}>
          <label>
            RAM Access (ma): <strong>{memAccessNs} ns</strong>
            <input type="range" min={50} max={300} step={50} value={memAccessNs} onChange={(e) => setMemAccessNs(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
          </label>
          <label>
            Page Fault Service: <strong>{faultTimeMs} ms</strong>
            <input type="range" min={1} max={15} value={faultTimeMs} onChange={(e) => setFaultTimeMs(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
          </label>
          <label>
            Fault Rate p: <strong>{(faultRateP * 100).toFixed(2)}%</strong>
            <input type="range" min={0} max={0.01} step={0.0005} value={faultRateP} onChange={(e) => setFaultRateP(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
          </label>
          <span style={{ background: "#0f172a", color: "#38bdf8", padding: "0.4rem 0.85rem", borderRadius: 8 }}>
            EAT = {eatNs.toLocaleString()} ns ({slowdown}× slowdown)
          </span>
        </div>
      </div>
    </div>
  );
}
