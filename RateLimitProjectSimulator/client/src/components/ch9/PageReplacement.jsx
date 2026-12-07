import React, { useState, useMemo } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

const PRESET_STRINGS = [
  { id: "belady", label: "Belady Anomaly String", str: "1,2,3,4,1,2,5,1,2,3,4,5" },
  { id: "classic", label: "Textbook Classic String", str: "7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1" },
];

function simulateReplacement(refs, frameCount, algo) {
  const frames = [];
  const fifoQueue = [];
  const lastUsed = new Map();
  const columns = [];
  let faults = 0;

  refs.forEach((page, stepIdx) => {
    const hit = frames.includes(page);
    let evicted = null;

    if (!hit) {
      faults++;
      if (frames.length < frameCount) {
        frames.push(page);
        fifoQueue.push(page);
      } else {
        let victimPage;
        if (algo === "FIFO") {
          victimPage = fifoQueue.shift();
          fifoQueue.push(page);
        } else if (algo === "LRU") {
          let oldestIdx = Infinity;
          frames.forEach((f) => {
            const u = lastUsed.get(f) ?? -1;
            if (u < oldestIdx) {
              oldestIdx = u;
              victimPage = f;
            }
          });
        } else {
          // OPTIMAL
          let farthestUse = -1;
          frames.forEach((f) => {
            const nextUse = refs.slice(stepIdx + 1).indexOf(f);
            const dist = nextUse === -1 ? Infinity : nextUse;
            if (dist > farthestUse) {
              farthestUse = dist;
              victimPage = f;
            }
          });
        }
        evicted = victimPage;
        const idx = frames.indexOf(victimPage);
        frames[idx] = page;
      }
    }

    lastUsed.set(page, stepIdx);
    columns.push({
      step: stepIdx + 1,
      page,
      hit,
      evicted,
      snapshot: [...frames],
    });
  });

  return { columns, faults, hits: refs.length - faults };
}

export default function PageReplacement() {
  const [algo, setAlgo] = useState("FIFO");
  const [frameCount, setFrameCount] = useState(3);
  const [refInput, setRefInput] = useState("1,2,3,4,1,2,5,1,2,3,4,5");
  const [dirtyBitActive, setDirtyBitActive] = useState(true);
  const [tested4FramesFIFO, setTested4FramesFIFO] = useState(false);
  const [testedLRU4, setTestedLRU4] = useState(false);

  const refs = useMemo(
    () =>
      refInput
        .split(/[\s,]+/)
        .map((x) => parseInt(x, 10))
        .filter((n) => !isNaN(n))
        .slice(0, 22),
    [refInput]
  );

  const result = useMemo(
    () => simulateReplacement(refs, frameCount, algo),
    [refs, frameCount, algo]
  );

  const handleParamChange = (nextAlgo, nextFrames) => {
    setAlgo(nextAlgo);
    setFrameCount(nextFrames);
    if (nextAlgo === "FIFO" && nextFrames === 4) setTested4FramesFIFO(true);
    if ((nextAlgo === "LRU" || nextAlgo === "OPT") && nextFrames === 4) setTestedLRU4(true);
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fef2f2", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🔄 Page Replacement Algorithms: FIFO, Optimal (OPT), LRU &amp; Belady's Anomaly
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          When all physical frames are full and a Page Fault occurs, the OS must pick a <strong>victim frame</strong> to evict to Backing Store.
          Using a hardware <strong>Modify (Dirty) Bit</strong> cuts page-fault disk I/O in half because clean unmodified pages don't need to be written back to disk!
        </p>
      </div>

      {/* ── Student-Driven Belady's Anomaly & Page Replacement Lab ── */}
      <StudentInquiryLab
        title="Page Replacement Trace Grid & Belady's Anomaly Paradox"
        accentColor="#dc2626"
        askPrompt="Look at the Belady Anomaly Reference String: 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5. With 3 Physical Frames, FIFO suffers 9 Page Faults. Suppose we buy MORE RAM — increasing physical frames from 3 to 4 — while still using FIFO. What happens to the Page Fault count?"
        predictOptions={[
          {
            id: "fewer_faults",
            label: "More RAM ALWAYS lowers page faults (e.g., 9 drops down to 6 or 7 faults).",
            isCorrect: false,
            feedback: "Surprise!! That intuition fails for FIFO! Increasing RAM from 3 frames to 4 frames under FIFO actually JUMPS faults from 9 UP to 10!"
          },
          {
            id: "more_faults",
            label: "Belady's Anomaly! Increasing frames from 3 to 4 under FIFO INCREASES page faults from 9 to 10!",
            isCorrect: true,
            feedback: "Spot on! FIFO is NOT a stack algorithm — the pages kept in 4 frames aren't always a superset of the pages kept in 3 frames, causing 10 faults!"
          }
        ]}
        explainPrompt="Test 4 Frames with FIFO below, then switch to LRU or Optimal (OPT). WHY do Optimal and LRU NEVER suffer from Belady's Anomaly?"
        explainOptions={[
          {
            id: "stack_algo",
            label: "OPT and LRU are 'Stack Algorithms': the set of pages kept in N frames is ALWAYS a subset of the pages kept in N+1 frames — so more frames can NEVER cause more faults!",
            isCorrect: true,
            feedback: "100% textbook theorem! Notice on 4 frames: FIFO has 10 faults, while LRU drops to 8 faults and Optimal hits the theoretical minimum of 6 faults!"
          },
          {
            id: "ignore_refs",
            label: "Because LRU skips every other page reference automatically.",
            isCorrect: false,
            feedback: "LRU inspects every reference — its recency property satisfies the stack subset inclusion invariant."
          }
        ]}
        applyChallenge={{
          prompt: "Apply & Beat FIFO: Test 'FIFO with 4 Frames' to witness the 10-fault Belady Anomaly, then switch to 'LRU' or 'OPT' on 4 Frames to drop Page Faults strictly below FIFO!",
          hint: "Click '4 Frames' with FIFO selected, then click 'LRU' or 'OPT' while keeping 4 Frames!",
          successCheck: () => testedLRU4 && frameCount === 4 && (algo === "LRU" || algo === "OPT"),
          successMessage: "Verified! With 4 Frames on this string: FIFO=10 faults (Belady's Anomaly!), whereas LRU=8 faults and OPT=6 faults!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Controls */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {["FIFO", "LRU", "OPT"].map((a) => (
                  <button
                    key={a}
                    disabled={!canDemonstrate}
                    onClick={() => { handleParamChange(a, frameCount); markDemonstrated(); }}
                    style={{
                      background: !canDemonstrate ? "#cbd5e1" : algo === a ? "#0f172a" : "#ffffff",
                      color: algo === a ? "#ffffff" : "#000000",
                      border: "1.5px solid #000", borderRadius: 8, padding: "0.4rem 0.9rem", fontSize: "12.5px", fontWeight: 900,
                      cursor: !canDemonstrate ? "not-allowed" : "pointer"
                    }}
                  >
                    {a === "OPT" ? "Optimal (OPT)" : a}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ fontSize: "12.5px", fontWeight: 800 }}>Physical Frames:</span>
                {[2, 3, 4, 5].map((fc) => (
                  <button
                    key={fc}
                    disabled={!canDemonstrate}
                    onClick={() => { handleParamChange(algo, fc); markDemonstrated(); }}
                    style={{
                      background: !canDemonstrate ? "#cbd5e1" : frameCount === fc ? "#dc2626" : "#ffffff",
                      color: frameCount === fc ? "#ffffff" : "#000000",
                      border: "1.5px solid #000", borderRadius: 6, padding: "0.3rem 0.7rem", fontSize: "12.5px", fontWeight: 900,
                      cursor: !canDemonstrate ? "not-allowed" : "pointer"
                    }}
                  >
                    {fc}
                  </button>
                ))}
              </div>
            </div>

            {/* String Input & Presets */}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "12px", fontWeight: 800 }}>Reference String:</span>
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                style={{ flex: 1, minWidth: 220, border: "1.5px solid #000", borderRadius: 6, padding: "0.35rem 0.6rem", fontFamily: "monospace", fontSize: "13px", fontWeight: 800 }}
              />
              {PRESET_STRINGS.map((ps) => (
                <button
                  key={ps.id}
                  onClick={() => setRefInput(ps.str)}
                  style={{ background: "#fff", border: "1.5px solid #000", borderRadius: 6, padding: "0.35rem 0.65rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer" }}
                >
                  {ps.label}
                </button>
              ))}
            </div>

            {/* Trace Table */}
            {canDemonstrate && (
              <>
                <div style={{ overflowX: "auto", background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.75rem" }}>
                  <div style={{ display: "flex", gap: "0.35rem", minWidth: "fit-content" }}>
                    {result.columns.map((col) => (
                      <div key={col.step} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25rem", minWidth: 42 }}>
                        {/* Referenced Page */}
                        <div style={{
                          width: 38, height: 32, borderRadius: 6, border: "2px solid #000",
                          background: "#0f172a", color: "#fff", fontWeight: 900, fontSize: "14px",
                          display: "flex", alignItems: "center", justifyContent: "center"
                        }}>
                          {col.page}
                        </div>
                        {/* Frames */}
                        {Array.from({ length: frameCount }).map((_, fIdx) => {
                          const val = col.snapshot[fIdx];
                          const isNewlyPlaced = !col.hit && val === col.page;
                          return (
                            <div key={fIdx} style={{
                              width: 38, height: 30, borderRadius: 5,
                              border: "1.5px solid #64748b",
                              background: isNewlyPlaced ? "#fee2e2" : val !== undefined ? "#eff6ff" : "#f8fafc",
                              color: isNewlyPlaced ? "#991b1b" : "#000",
                              fontWeight: 900, fontSize: "13px",
                              display: "flex", alignItems: "center", justifyContent: "center"
                            }}>
                              {val !== undefined ? val : "—"}
                            </div>
                          );
                        })}
                        {/* Hit or Fault Tag */}
                        <div style={{
                          fontSize: "10px", fontWeight: 900, padding: "2px 4px", borderRadius: 4,
                          background: col.hit ? "#dcfce7" : "#dc2626",
                          color: col.hit ? "#166534" : "#ffffff"
                        }}>
                          {col.hit ? "HIT" : "MISS"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Metrics Row */}
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center", background: "#0f172a", color: "#fff", padding: "0.75rem 1rem", borderRadius: 8, fontSize: "13px", fontWeight: 800 }}>
                  <span>Algorithm: <strong style={{ color: "#38bdf8" }}>{algo}</strong> ({frameCount} Frames)</span>
                  <span>Page Faults: <strong style={{ color: "#fca5a5" }}>{result.faults}</strong> / {refs.length}</span>
                  <span>Page Hits: <strong style={{ color: "#86efac" }}>{result.hits}</strong></span>
                  <span>Hit Rate: <strong style={{ color: "#fde047" }}>{refs.length ? ((result.hits / refs.length) * 100).toFixed(1) : 0}%</strong></span>
                </div>
              </>
            )}
          </div>
        )}
      </StudentInquiryLab>

      {/* ── Dirty Bit Optimization Note ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 12, padding: "1rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: "14.5px" }}>💾 Hardware Modify (Dirty) Bit Optimization</div>
          <div style={{ fontSize: "13px", color: "#475569", marginTop: "2px" }}>
            {dirtyBitActive
              ? "Active: Hardware sets dirty=1 on any store instruction. If victim page has dirty=0 (clean), NO disk write-back is needed — saving 50% of page-fault disk I/O!"
              : "Disabled: Every evicted page must blindly be written back to Backing Store disk (2 disk transfers per page fault!)."}
          </div>
        </div>
        <button
          onClick={() => setDirtyBitActive((v) => !v)}
          style={{
            background: dirtyBitActive ? "#16a34a" : "#dc2626", color: "#fff",
            border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.9rem", fontSize: "12.5px", fontWeight: 900, cursor: "pointer"
          }}
        >
          Dirty Bit: {dirtyBitActive ? "ON (2× Faster)" : "OFF"}
        </button>
      </div>
    </div>
  );
}
