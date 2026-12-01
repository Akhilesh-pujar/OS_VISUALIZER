import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

// Textbook Silberschatz Contiguous Allocation Challenge!
const INITIAL_HOLES = [
  { id: "H1", cap: 100, free: 100, allocs: [] },
  { id: "H2", cap: 500, free: 500, allocs: [] },
  { id: "H3", cap: 200, free: 200, allocs: [] },
  { id: "H4", cap: 300, free: 300, allocs: [] },
  { id: "H5", cap: 600, free: 600, allocs: [] },
];

const REQUEST_QUEUE = [
  { pid: "P1", size: 212 },
  { pid: "P2", size: 417 },
  { pid: "P3", size: 112 },
  { pid: "P4", size: 426 },
];

export default function ContiguousAllocation() {
  const [strategy, setStrategy] = useState("first_fit"); // "first_fit" | "best_fit" | "worst_fit"
  const [holes, setHoles] = useState(INITIAL_HOLES);
  const [nextReqIdx, setNextReqIdx] = useState(0);
  const [compacted, setCompacted] = useState(false);
  const [log, setLog] = useState([
    "RAM Variable Partitions ready: Holes [100K, 500K, 200K, 300K, 600K]. Waiting queue: P1(212K), P2(417K), P3(112K), P4(426K)."
  ]);

  const addLog = (msg) => setLog((p) => [msg, ...p.slice(0, 8)]);

  const resetSim = (newStrat) => {
    if (newStrat) setStrategy(newStrat);
    setHoles(INITIAL_HOLES);
    setNextReqIdx(0);
    setCompacted(false);
    addLog(`Reset RAM partitions. Selected strategy: ${(newStrat || strategy).replace("_", "-").toUpperCase()}.`);
  };

  const runNextOrAll = (runAll = false) => {
    let currHoles = holes.map((h) => ({ ...h, allocs: [...h.allocs] }));
    let idx = nextReqIdx;

    const allocateOne = () => {
      if (idx >= REQUEST_QUEUE.length) return false;
      const req = REQUEST_QUEUE[idx];

      let chosenIndex = -1;
      if (strategy === "first_fit") {
        chosenIndex = currHoles.findIndex((h) => h.free >= req.size);
      } else if (strategy === "best_fit") {
        let bestDiff = Infinity;
        currHoles.forEach((h, i) => {
          if (h.free >= req.size && h.free - req.size < bestDiff) {
            bestDiff = h.free - req.size;
            chosenIndex = i;
          }
        });
      } else if (strategy === "worst_fit") {
        let maxFree = -1;
        currHoles.forEach((h, i) => {
          if (h.free >= req.size && h.free > maxFree) {
            maxFree = h.free;
            chosenIndex = i;
          }
        });
      }

      if (chosenIndex === -1) {
        addLog(`❌ FAILED to allocate ${req.pid} (${req.size} KB) under ${strategy.toUpperCase()}! Total free RAM = ${currHoles.reduce((s, h) => s + h.free, 0)} KB, but NO single contiguous hole ≥ ${req.size} KB! (External Fragmentation!)`);
        return false;
      } else {
        const target = currHoles[chosenIndex];
        target.allocs.push({ pid: req.pid, size: req.size });
        target.free -= req.size;
        addLog(`✅ ${strategy.toUpperCase()}: Placed ${req.pid} (${req.size}K) into ${target.id} (${target.cap}K slot) → ${target.free}K hole remains.`);
        idx++;
        return true;
      }
    };

    if (runAll) {
      while (idx < REQUEST_QUEUE.length) {
        const ok = allocateOne();
        if (!ok) break;
      }
    } else {
      allocateOne();
    }

    setHoles(currHoles);
    setNextReqIdx(idx);
  };

  const compactMemory = () => {
    const allAllocs = holes.flatMap((h) => h.allocs);
    const usedTotal = allAllocs.reduce((s, a) => s + a.size, 0);
    const totalRam = holes.reduce((s, h) => s + h.cap, 0);
    const freeTotal = totalRam - usedTotal;

    const newHoles = [
      { id: "COMPACTED_USED", cap: usedTotal, free: 0, allocs: allAllocs },
      { id: "ONE_BIG_HOLE", cap: freeTotal, free: freeTotal, allocs: [] },
    ];
    setHoles(newHoles);
    setCompacted(true);
    addLog(`🧹 COMPACTION COMPLETE: Shuffled all allocated processes together! Combined scattered free holes into ONE contiguous ${freeTotal} KB block!`);
  };

  const totalFreeKB = holes.reduce((s, h) => s + h.free, 0);
  const all4Allocated = nextReqIdx === REQUEST_QUEUE.length;

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fffbeb", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🧱 Contiguous Memory Allocation: First-Fit, Best-Fit, Worst-Fit &amp; Compaction
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          In contiguous variable partitioning, each process must sit in a single unbroken chunk of RAM.
          When processes finish and leave behind scattered <strong>free holes</strong>, the OS must solve the <strong>Dynamic Storage-Allocation Problem</strong> — otherwise <strong>External Fragmentation</strong> strands megabytes of usable RAM across tiny unusable gaps!
        </p>
      </div>

      {/* ── Student-Driven Classic Fragmentation Inquiry Lab ── */}
      <StudentInquiryLab
        title="The Classic 5-Hole Allocation Race (First-Fit vs Best-Fit vs Worst-Fit)"
        accentColor="#d97706"
        askPrompt="We have 5 free RAM holes: [100K, 500K, 200K, 300K, 600K]. Four processes arrive in order: P1(212K), P2(417K), P3(112K), P4(426K). If we use FIRST-FIT (always pick the first hole big enough), will ALL FOUR processes fit?"
        predictOptions={[
          {
            id: "ff_yes",
            label: "Yes! Total free memory is 1,700 KB and total needed is only 1,167 KB.",
            isCorrect: false,
            feedback: "Look at what happens! First-Fit puts P1(212K) in 500K (leaving 288K), P2(417K) in 600K (leaving 183K), P3(112K) in 288K — leaving NO single 426K hole for P4!"
          },
          {
            id: "ff_fails_p4",
            label: "No! P4 (426 KB) FAILS under First-Fit because P1 & P2 consume the two biggest holes, leaving scattered small holes (External Fragmentation).",
            isCorrect: true,
            feedback: "Exact match! Over 950 KB of total RAM is still free, yet P4 cannot run because contiguous space is fragmented!"
          }
        ]}
        explainPrompt="After observing First-Fit get stuck at P4: WHY does Best-Fit manage to fit all 4 processes on this exact workload, while First-Fit and Worst-Fit fail?"
        explainOptions={[
          {
            id: "best_preserves_600",
            label: "Best-Fit fits P1(212K) tightly into the 300K hole and P2(417K) into 500K, preserving the huge 600K hole until P4(426K) arrives!",
            isCorrect: true,
            feedback: "Spot on! Tightly matching holes avoids needlessly breaking apart large free blocks early — though in general Best-Fit tends to leave tiny unusable slivers."
          },
          {
            id: "best_splits",
            label: "Because Best-Fit splits a single process across multiple non-contiguous holes.",
            isCorrect: false,
            feedback: "Splitting across non-contiguous frames is Paging (Topic 4), not Contiguous Allocation!"
          }
        ]}
        applyChallenge={{
          prompt: "Apply Both Fixes: Switch Strategy to 'Best-Fit' and run all 4 requests (OR run 'First-Fit' and click '🧹 Compact Memory' to merge holes and fit P4)!",
          hint: "Try Best-Fit + '▶ Run All Queue', OR under First-Fit click '🧹 Compact RAM' and then '▶ Allocate Next' for P4!",
          successCheck: () => all4Allocated,
          successMessage: "All 4 Processes Allocated! You proved both how smart placement (Best-Fit) and Compaction cure External Fragmentation!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Strategy & Controls */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {[
                  { id: "first_fit", label: "First-Fit" },
                  { id: "best_fit", label: "Best-Fit" },
                  { id: "worst_fit", label: "Worst-Fit" },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => resetSim(s.id)}
                    style={{
                      background: strategy === s.id ? "#0f172a" : "#ffffff",
                      color: strategy === s.id ? "#ffffff" : "#000000",
                      border: "1.5px solid #000000", borderRadius: 8, padding: "0.4rem 0.85rem", fontSize: "12.5px", fontWeight: 800, cursor: "pointer"
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                <button
                  disabled={!canDemonstrate || all4Allocated}
                  onClick={() => { runNextOrAll(false); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate || all4Allocated ? "#cbd5e1" : "#2563eb",
                    color: "#ffffff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.85rem", fontSize: "12.5px", fontWeight: 900,
                    cursor: !canDemonstrate || all4Allocated ? "not-allowed" : "pointer"
                  }}
                >
                  {!canDemonstrate ? "🔒 Predict Above" : "▶ Step Next Process"}
                </button>
                <button
                  disabled={!canDemonstrate || all4Allocated}
                  onClick={() => { runNextOrAll(true); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate || all4Allocated ? "#cbd5e1" : "#16a34a",
                    color: "#ffffff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.85rem", fontSize: "12.5px", fontWeight: 900,
                    cursor: !canDemonstrate || all4Allocated ? "not-allowed" : "pointer"
                  }}
                >
                  ⏩ Run Entire Queue
                </button>
                <button
                  disabled={!canDemonstrate || compacted || all4Allocated}
                  onClick={compactMemory}
                  style={{
                    background: "#7c3aed", color: "#ffffff", border: "2px solid #000", borderRadius: 8,
                    padding: "0.45rem 0.85rem", fontSize: "12.5px", fontWeight: 900, cursor: "pointer",
                    opacity: !canDemonstrate || compacted || all4Allocated ? 0.5 : 1
                  }}
                >
                  🧹 Compact RAM
                </button>
                <button
                  onClick={() => resetSim()}
                  style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.75rem", fontSize: "12.5px", fontWeight: 800, cursor: "pointer" }}
                >
                  ↺ Reset
                </button>
              </div>
            </div>

            {/* Incoming Request Queue Pills */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", fontSize: "12.5px", fontWeight: 800 }}>
              <span>Waiting Queue:</span>
              {REQUEST_QUEUE.map((r, i) => {
                const done = i < nextReqIdx;
                const current = i === nextReqIdx;
                return (
                  <span key={r.pid} style={{
                    padding: "0.25rem 0.65rem", borderRadius: 6,
                    border: current ? "2px solid #dc2626" : "1.5px solid #000",
                    background: done ? "#dcfce7" : current ? "#fef2f2" : "#ffffff",
                    color: done ? "#166534" : "#000000"
                  }}>
                    {done ? "✓ " : current ? "👉 " : ""}{r.pid}: {r.size} KB
                  </span>
                );
              })}
              <span style={{ marginLeft: "auto", color: "#1d4ed8" }}>Total Free RAM: {totalFreeKB} KB</span>
            </div>

            {/* Visual RAM Partitions Bar */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
              {holes.map((h) => (
                <div key={h.id} style={{
                  flex: `${h.cap} 1 130px`, background: "#ffffff", border: "2px solid #000000",
                  borderRadius: 10, padding: "0.6rem", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 110
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: 900, marginBottom: "0.4rem" }}>
                    <span>{h.id}</span>
                    <span>Cap: {h.cap}K</span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: 1 }}>
                    {h.allocs.map((a) => (
                      <div key={a.pid} style={{ background: "#2563eb", color: "#ffffff", borderRadius: 5, padding: "0.25rem 0.45rem", fontSize: "11.5px", fontWeight: 900, textAlign: "center" }}>
                        {a.pid} ({a.size}K)
                      </div>
                    ))}
                    {h.free > 0 && (
                      <div style={{
                        flex: 1, background: "#f1f5f9", border: "1.5px dashed #64748b", borderRadius: 5,
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11.5px", fontWeight: 800, color: "#475569", padding: "0.25rem"
                      }}>
                        Free Hole: {h.free}K
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Event Log */}
            <div style={{ background: "#0f172a", color: "#f8fafc", borderRadius: 8, padding: "0.6rem 0.85rem", fontFamily: "monospace", fontSize: "12px", maxHeight: 95, overflowY: "auto" }}>
              {log.map((l, i) => (
                <div key={i} style={{ color: i === 0 ? "#38bdf8" : "#94a3b8" }}>› {l}</div>
              ))}
            </div>
          </div>
        )}
      </StudentInquiryLab>

      {/* ── External vs Internal Fragmentation Card ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.85rem" }}>
        <div style={{ background: "#fef2f2", border: "2px solid #000", borderRadius: 12, padding: "1rem" }}>
          <div style={{ fontWeight: 900, fontSize: "14.5px", marginBottom: "0.3rem", color: "#991b1b" }}>External Fragmentation (Variable Holes)</div>
          <div style={{ fontSize: "13px", lineHeight: 1.55 }}>Total free memory exists to satisfy a request, but it is broken into non-contiguous chunks. <strong>50-Percent Rule:</strong> For First-Fit with N allocated blocks, roughly 0.5 · N blocks are lost to fragmentation!</div>
        </div>
        <div style={{ background: "#faf5ff", border: "2px solid #000", borderRadius: 12, padding: "1rem" }}>
          <div style={{ fontWeight: 900, fontSize: "14.5px", marginBottom: "0.3rem", color: "#5b21b6" }}>Internal Fragmentation (Fixed Allocations)</div>
          <div style={{ fontSize: "13px", lineHeight: 1.55 }}>When memory is allocated in fixed-size blocks (e.g., 4 KB Pages or small partitions), allocated memory slightly exceeds requested memory — the unused leftover inside the allocated unit is internal fragmentation.</div>
        </div>
      </div>
    </div>
  );
}
