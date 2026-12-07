import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function SwappingViz() {
  const [procSizeMB, setProcSizeMB] = useState(100);
  const [diskSpeedMBs, setDiskSpeedMBs] = useState(50);
  const [seekLatencyMs, setSeekLatencyMs] = useState(8);
  const [swapStage, setSwapStage] = useState("idle"); // "idle" | "out" | "disk" | "in" | "done"
  const [swapHistory, setSwapHistory] = useState([
    "Ready Queue holds P1 (Waiting for I/O) & P2 (Ready on Disk). RAM is 100% full."
  ]);
  const [appliedFastDisk, setAppliedFastDisk] = useState(false);

  const addLog = (msg) => setSwapHistory((p) => [msg, ...p.slice(0, 6)]);

  // Total time for swap-out + swap-in (2 transfers + 2 seek latencies)
  const oneWayTransferMs = Math.round((procSizeMB / diskSpeedMBs) * 1000);
  const totalSwapTimeMs = 2 * (oneWayTransferMs + seekLatencyMs);

  const runStandardSwap = () => {
    setSwapStage("out");
    addLog(`📤 Phase 1 (Swap-Out): Moving inactive P1 (${procSizeMB} MB) from RAM → Backing Store (${oneWayTransferMs + seekLatencyMs} ms)...`);
    setTimeout(() => {
      setSwapStage("disk");
      addLog(`💽 P1 parked cleanly in Swap Space. RAM frames freed for P2!`);
      setTimeout(() => {
        setSwapStage("in");
        addLog(`📥 Phase 2 (Swap-In): Loading P2 (${procSizeMB} MB) from Backing Store → RAM (${oneWayTransferMs + seekLatencyMs} ms)...`);
        setTimeout(() => {
          setSwapStage("done");
          if (diskSpeedMBs >= 200 || procSizeMB <= 40) {
            setAppliedFastDisk(true);
          }
          addLog(`✅ Swap Cycle Complete! Total context-switch swap overhead = ${totalSwapTimeMs} ms!`);
        }, 650);
      }, 650);
    }, 650);
  };

  const resetSwap = () => {
    setSwapStage("idle");
    setSwapHistory(["Reset. Ready Queue & Backing Store ready."]);
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fffbeb", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>
          💽 Swapping: Standard Swapping, Backing Store &amp; Mobile OS Differences
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: "0.4rem 0 0 0", color: "#1f2937" }}>
          To execute, a process must reside in RAM. However, a process can be temporarily <strong>swapped out</strong> of memory to a fast disk <strong>Backing Store</strong> and later <strong>swapped back in</strong> to continue execution, allowing total virtual process memory across all apps to exceed physical RAM!
        </p>
      </div>

      {/* ── Student-Driven Swapping Inquiry Lab ── */}
      <StudentInquiryLab
        title="Standard Swapping Overhead & Context Switch Time Lab"
        accentColor="#d97706"
        askPrompt="Suppose RAM is full. Process P1 (100 MB) must be swapped out to disk, and Process P2 (100 MB) swapped into RAM. If the disk transfers at 50 MB/s (with 8 ms seek latency per transfer) and CPU quantum is 10 ms, what happens to system responsiveness?"
        predictOptions={[
          {
            id: "instant",
            label: "About 20 ms total — nearly as fast as a normal register context switch.",
            isCorrect: false,
            feedback: "Check the arithmetic! 100 MB at 50 MB/s = 2,000 ms ONE way — and swapping requires BOTH swap-out and swap-in!"
          },
          {
            id: "huge_stall",
            label: "Over 4,000 ms (4+ seconds!) spent just transferring memory — swapping takes 400× longer than the 10 ms CPU slice!",
            isCorrect: true,
            feedback: "Spot on! Total transfer = 2 × (2,000 + 8) = 4,016 ms! That is why standard whole-process swapping is too slow for modern multitasking and was replaced by Page Swapping!"
          }
        ]}
        explainPrompt="After running the swap animation and seeing the ~4,016 ms overhead: Why do mobile operating systems like iOS and Android refuse to support standard disk swapping to flash storage?"
        explainOptions={[
          {
            id: "flash_wear",
            label: "Flash storage has limited write cycles (wear-out) and narrower bus bandwidth — so mobile OSes instead compress memory or ask apps to save state and terminate them cleanly!",
            isCorrect: true,
            feedback: "Exact Silberschatz textbook answer! Both iOS and Android reclaim RAM by compressing unused data pages or terminating background processes rather than wearing out flash cells with heavy disk swapping."
          },
          {
            id: "no_ram",
            label: "Because mobile phones have no RAM and run directly from the SSD.",
            isCorrect: false,
            feedback: "Smartphones have several gigabytes of high-speed LPDDR RAM — they simply avoid wearing down flash storage via swap writes."
          }
        ]}
        applyChallenge={{
          prompt: "Apply Optimization: Use the sliders below to switch to an NVMe SSD (≥ 200 MB/s) OR shrink the swapped working footprint (≤ 40 MB) so total swap time drops below 1,000 ms, then re-run '🔄 Animate Full Swap Cycle'!",
          hint: "Drag 'Backing Store Speed' ≥ 200 MB/s (or Process Size ≤ 40 MB) and click '🔄 Animate Full Swap Cycle'.",
          successCheck: () => appliedFastDisk && swapStage === "done" && totalSwapTimeMs < 1050,
          successMessage: "Verified! Reducing transferred bytes (just like swapping individual Pages instead of entire 100MB images!) + high-speed NVMe drops swap delay dramatically!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "1rem", alignItems: "center" }}>
              <div style={{
                background: swapStage === "done" ? "#dcfce7" : "#eff6ff",
                border: "2px solid #2563eb", borderRadius: 10, padding: "1rem", textAlign: "center", minHeight: 110
              }}>
                <div style={{ fontWeight: 900, fontSize: "14px" }}>🧠 Main Memory (RAM)</div>
                <div style={{ marginTop: "0.5rem", fontSize: "13px", fontWeight: 800 }}>
                  {swapStage === "idle" && `P1 (${procSizeMB} MB) Loaded — RAM Full`}
                  {swapStage === "out" && `📤 Writing P1 out to Backing Store...`}
                  {swapStage === "disk" && `🕳️ RAM Frames Temporarily Free`}
                  {swapStage === "in" && `📥 Loading P2 into RAM...`}
                  {swapStage === "done" && `✅ P2 (${procSizeMB} MB) Active & Running!`}
                </div>
              </div>

              <div style={{ textAlign: "center", fontSize: "12px", fontWeight: 900 }}>
                <div>{diskSpeedMBs} MB/s + {seekLatencyMs}ms seek</div>
                <div style={{ fontSize: "1.6rem" }}>⇄</div>
                <div style={{ color: totalSwapTimeMs > 1500 ? "#dc2626" : "#16a34a", fontSize: "13.5px" }}>
                  Total = {totalSwapTimeMs.toLocaleString()} ms
                </div>
              </div>

              <div style={{
                background: "#fffbeb", border: "2px solid #d97706", borderRadius: 10, padding: "1rem", textAlign: "center", minHeight: 110
              }}>
                <div style={{ fontWeight: 900, fontSize: "14px" }}>💽 Backing Store (Fast Disk)</div>
                <div style={{ marginTop: "0.5rem", fontSize: "13px", fontWeight: 800 }}>
                  {swapStage === "idle" && `P2 (${procSizeMB} MB) Ready in Queue`}
                  {swapStage === "out" && `📥 Receiving P1...`}
                  {swapStage === "disk" && `💤 P1 Parked | P2 Ready`}
                  {swapStage === "in" && `📤 Streaming P2 to RAM...`}
                  {swapStage === "done" && `💤 P1 (${procSizeMB} MB) Parked on Disk`}
                </div>
              </div>
            </div>

            {/* Sliders */}
            <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", background: "#ffffff", border: "1.5px solid #000", borderRadius: 8, padding: "0.75rem 1rem", fontSize: "12.5px", fontWeight: 800 }}>
              <label>
                Process Size: <strong>{procSizeMB} MB</strong>
                <input type="range" min={10} max={250} step={10} value={procSizeMB} onChange={(e) => setProcSizeMB(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
              </label>
              <label>
                Backing Store Speed: <strong>{diskSpeedMBs} MB/s</strong>
                <input type="range" min={25} max={400} step={25} value={diskSpeedMBs} onChange={(e) => setDiskSpeedMBs(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
              </label>
              <label>
                Seek Latency: <strong>{seekLatencyMs} ms</strong>
                <input type="range" min={0} max={20} step={2} value={seekLatencyMs} onChange={(e) => setSeekLatencyMs(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
              </label>
            </div>

            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button
                disabled={!canDemonstrate || swapStage === "out" || swapStage === "disk" || swapStage === "in"}
                onClick={() => { runStandardSwap(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#d97706", color: "#ffffff",
                  border: "2px solid #000", borderRadius: 8, padding: "0.5rem 1.1rem", fontSize: "13px", fontWeight: 900,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Run" : "🔄 Animate Full Swap Cycle"}
              </button>
              <button
                onClick={resetSwap}
                style={{ background: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.5rem 0.9rem", fontSize: "13px", fontWeight: 800, cursor: "pointer" }}
              >
                ↺ Reset
              </button>
            </div>

            <div style={{ background: "#0f172a", color: "#f8fafc", borderRadius: 8, padding: "0.6rem 0.85rem", fontFamily: "monospace", fontSize: "12px", maxHeight: 85, overflowY: "auto" }}>
              {swapHistory.map((l, i) => <div key={i} style={{ color: i === 0 ? "#38bdf8" : "#94a3b8" }}>› {l}</div>)}
            </div>
          </div>
        )}
      </StudentInquiryLab>

      {/* Constraints & Swapping with Paging */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.85rem" }}>
        <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.9rem" }}>
          <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.3rem" }}>⚠️ Pending I/O Constraint</div>
          <div style={{ fontSize: "12.5px", color: "#334155", lineHeight: 1.5 }}>Never swap out a process with pending async DMA Disk I/O! Otherwise, the DMA device would write directly into the newly swapped-in process's RAM! Solution: execute I/O only into OS kernel buffers (double buffering).</div>
        </div>
        <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.9rem" }}>
          <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.3rem" }}>🚀 Modern Evolution: Swapping with Paging</div>
          <div style={{ fontSize: "12.5px", color: "#334155", lineHeight: 1.5 }}>Instead of swapping entire processes, Linux/Windows/macOS swap out individual 4 KB pages (<strong>Page Out / Page In</strong>) — bridging directly into Chapter 9: Virtual Memory!</div>
        </div>
      </div>
    </div>
  );
}
