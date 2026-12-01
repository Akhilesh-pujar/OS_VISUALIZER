import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

// Page Table mapping: Page p -> Frame f
const PAGE_TABLE = [
  { page: 0, frame: 5, valid: true },
  { page: 1, frame: 2, valid: true },
  { page: 2, frame: 7, valid: true },
  { page: 3, frame: 1, valid: true },
];

export default function PagingAndTLB() {
  // Page size = 1024 bytes (1 KB) for crisp math
  const PAGE_SIZE = 1024;
  const [logicalInput, setLogicalInput] = useState(2100); // p=2, d=52!
  const [tlbEntries, setTlbEntries] = useState([
    { page: 0, frame: 5 },
    { page: 3, frame: 1 },
  ]);
  const [lookupResult, setLookupResult] = useState(null);

  // EAT Calculator State
  const [tlbTime, setTlbTime] = useState(20);
  const [memTime, setMemTime] = useState(100);
  const [hitRatio, setHitRatio] = useState(80);

  const pageNum = Math.floor(logicalInput / PAGE_SIZE);
  const offset = logicalInput % PAGE_SIZE;

  const translateWithTLB = () => {
    if (pageNum < 0 || pageNum >= PAGE_TABLE.length) {
      setLookupResult({
        status: "INVALID",
        msg: `🚨 Page ${pageNum} out of logical address space (Pages 0–3, Max 4095)!`
      });
      return;
    }

    const hit = tlbEntries.find((e) => e.page === pageNum);
    if (hit) {
      const physAddr = hit.frame * PAGE_SIZE + offset;
      setLookupResult({
        status: "HIT",
        page: pageNum,
        frame: hit.frame,
        offset,
        physAddr,
        timeNs: tlbTime + memTime,
        msg: `⚡ TLB HIT! Page ${pageNum} → Frame ${hit.frame} found in fast TLB cache (${tlbTime}ns), then 1 RAM read (${memTime}ns) → Physical Address ${physAddr} in ${tlbTime + memTime} ns!`
      });
    } else {
      const ptEntry = PAGE_TABLE[pageNum];
      const physAddr = ptEntry.frame * PAGE_SIZE + offset;
      // Add to TLB (2-entry associative replacement for demo clarity)
      setTlbEntries((prev) => [prev[1], { page: pageNum, frame: ptEntry.frame }]);
      setLookupResult({
        status: "MISS",
        page: pageNum,
        frame: ptEntry.frame,
        offset,
        physAddr,
        timeNs: tlbTime + 2 * memTime,
        msg: `🐢 TLB MISS! Searched TLB (${tlbTime}ns) → Read Page Table in RAM (+${memTime}ns) → Found Frame ${ptEntry.frame}, updated TLB → Read Data in RAM (+${memTime}ns) → Physical Address ${physAddr} in ${tlbTime + 2 * memTime} ns!`
      });
    }
  };

  const alpha = hitRatio / 100;
  const eatNs = (alpha * (tlbTime + memTime) + (1 - alpha) * (tlbTime + 2 * memTime)).toFixed(1);

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#f0fdf4", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          📄 Paging &amp; TLB Hardware: Zero External Fragmentation
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          Paging permits a process's physical address space to be <strong>non-contiguous</strong>!
          Physical RAM is divided into fixed-size <strong>Frames</strong>, and logical memory into same-sized <strong>Pages</strong> (Page Size = 1,024 B here).
          Every CPU address splits into <strong>Page Number (p = ⌊addr / 1024⌋)</strong> and <strong>Offset (d = addr mod 1024)</strong> — and the <strong>Translation Look-aside Buffer (TLB)</strong> caches recent (p → f) pairs inside blazing-fast hardware!
        </p>
      </div>

      {/* ── Student-Driven Paging & TLB Discovery Lab ── */}
      <StudentInquiryLab
        title="Paging Address Translator & TLB Cache Hardware Simulator"
        accentColor="#16a34a"
        askPrompt="Look at the current TLB Cache: it only caches Page 0 (Frame 5) and Page 3 (Frame 1). Suppose the CPU accesses Logical Address 2100 (Page 2, Offset 52). Assuming TLB lookup takes 20 ns and RAM access takes 100 ns, how many total RAM accesses and nanoseconds will THIS lookup take?"
        predictOptions={[
          {
            id: "hit_120",
            label: "120 ns (1 RAM access) — Page 2 will hit directly inside the TLB.",
            isCorrect: false,
            feedback: "Check the TLB Cache contents: only Page 0 and Page 3 are cached right now! Page 2 is NOT in the TLB yet."
          },
          {
            id: "miss_220",
            label: "220 ns (TLB Miss = 20 ns TLB + 100 ns Page Table in RAM + 100 ns Target Data in RAM).",
            isCorrect: true,
            feedback: "Spot on! On a TLB Miss, we pay 2 RAM accesses (one to read the Page Table, one to read the actual data byte), AND hardware loads Page 2 into the TLB!"
          }
        ]}
        explainPrompt="Now run the lookup for Logical Address 2100, and notice what happened to the TLB Cache afterwards! If the CPU immediately reads Address 2104 (still Page 2!) next, why is the second access nearly twice as fast?"
        explainOptions={[
          {
            id: "locality",
            label: "Page 2 was cached in the TLB on the miss (Spatial Locality), so Address 2104 is a TLB HIT taking only 120 ns instead of 220 ns!",
            isCorrect: true,
            feedback: "Exactly! Real programs exhibit strong spatial/temporal locality, giving modern CPUs 98–99% TLB hit ratios!"
          },
          {
            id: "eliminates_ram",
            label: "Because TLB stores the entire RAM contents so RAM is never accessed on a hit.",
            isCorrect: false,
            feedback: "The TLB only caches the Page-to-Frame translation, NOT the actual program data — we still do 1 RAM read for the data byte!"
          }
        ]}
        applyChallenge={{
          prompt: "Apply Locality: Now click '⚡ Translate via TLB' a SECOND time on Logical Address 2100 (or 2104) to witness the TLB HIT in action!",
          hint: "Leave Logical Address around 2100–2150 (Page 2) and click '⚡ Translate via TLB' again!",
          successCheck: () => lookupResult?.status === "HIT" && lookupResult?.page === 2,
          successMessage: "TLB HIT Confirmed! Hardware bypassed the RAM Page Table walk and translated Page 2 → Frame 7 in just 120 ns!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Input Bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap" }}>
                <label style={{ fontWeight: 900, fontSize: "13px" }}>Logical Address (0–4095):</label>
                <input
                  type="number"
                  min={0}
                  max={4095}
                  value={logicalInput}
                  onChange={(e) => setLogicalInput(Math.max(0, Number(e.target.value) || 0))}
                  style={{ width: 95, border: "2px solid #000", borderRadius: 8, padding: "0.4rem 0.6rem", fontWeight: 900, fontSize: "14px" }}
                />
                <span style={{ background: "#eff6ff", border: "1.5px solid #2563eb", borderRadius: 6, padding: "0.3rem 0.6rem", fontSize: "12.5px", fontWeight: 800 }}>
                  p = {pageNum} | d = {offset}
                </span>
              </div>

              <button
                disabled={!canDemonstrate}
                onClick={() => { translateWithTLB(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#16a34a",
                  color: "#ffffff", border: "2px solid #000", borderRadius: 8,
                  padding: "0.5rem 1.1rem", fontSize: "13px", fontWeight: 900,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Lookup" : "⚡ Translate via TLB"}
              </button>
            </div>

            {/* 3-Column MMU Hardware Architecture */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.85rem" }}>
              {/* TLB Hardware Cache */}
              <div style={{ background: "#fffbeb", border: "2px solid #d97706", borderRadius: 10, padding: "0.8rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", color: "#92400e", marginBottom: "0.4rem" }}>
                  ⚡ TLB Associative Cache ({tlbTime} ns)
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                  {tlbEntries.map((t, idx) => (
                    <div key={idx} style={{
                      background: lookupResult?.page === t.page ? "#fde047" : "#ffffff",
                      border: "1.5px solid #000", borderRadius: 6, padding: "0.4rem 0.65rem",
                      display: "flex", justifyContent: "space-between", fontSize: "12.5px", fontWeight: 800
                    }}>
                      <span>Page {t.page}</span>
                      <span>→ Frame {t.frame}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* RAM Page Table */}
              <div style={{ background: "#ffffff", border: "2px solid #000000", borderRadius: 10, padding: "0.8rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: "0.4rem" }}>
                  📋 RAM Page Table (+{memTime} ns)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.3rem" }}>
                  {PAGE_TABLE.map((row) => (
                    <div key={row.page} style={{
                      background: lookupResult?.page === row.page ? "#dbeafe" : "#f8fafc",
                      border: "1px solid #000", borderRadius: 5, padding: "0.3rem 0.5rem",
                      fontSize: "12px", fontWeight: 800, display: "flex", justifyContent: "space-between"
                    }}>
                      <span>p={row.page}</span>
                      <span>f={row.frame}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Physical RAM Frames */}
              <div style={{ background: "#f0fdf4", border: "2px solid #16a34a", borderRadius: 10, padding: "0.8rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", color: "#166534", marginBottom: "0.4rem" }}>
                  🧠 Physical RAM (8 Frames)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.3rem" }}>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((f) => {
                    const owner = PAGE_TABLE.find((row) => row.frame === f);
                    const isTarget = lookupResult?.frame === f;
                    return (
                      <div key={f} style={{
                        background: isTarget ? "#16a34a" : owner ? "#dcfce7" : "#ffffff",
                        color: isTarget ? "#ffffff" : "#000000",
                        border: "1.5px solid #000", borderRadius: 5, padding: "0.3rem",
                        textAlign: "center", fontSize: "11px", fontWeight: 800
                      }}>
                        F{f}: {owner ? `P${owner.page}` : "Free"}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {lookupResult && (
              <div style={{
                background: lookupResult.status === "HIT" ? "#dcfce7" : lookupResult.status === "MISS" ? "#fffbeb" : "#fee2e2",
                border: "2px solid #000", borderRadius: 8, padding: "0.75rem 1rem", fontSize: "13px", fontWeight: 800
              }}>
                {lookupResult.msg}
              </div>
            )}
          </div>
        )}
      </StudentInquiryLab>

      {/* ── Effective Access Time (EAT) Interactive Calculator ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000000", borderRadius: 12, padding: "1.15rem 1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h3 style={{ fontSize: "15.5px", fontWeight: 900, margin: "0 0 0.65rem 0" }}>
          ⏱️ Effective Memory Access Time (EAT) Calculator
        </h3>
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "center", fontSize: "13px", fontWeight: 800 }}>
          <label>
            TLB Lookup: <strong>{tlbTime} ns</strong>
            <input type="range" min={1} max={50} value={tlbTime} onChange={(e) => setTlbTime(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
          </label>
          <label>
            RAM Access: <strong>{memTime} ns</strong>
            <input type="range" min={50} max={250} step={10} value={memTime} onChange={(e) => setMemTime(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
          </label>
          <label>
            TLB Hit Ratio (α): <strong>{hitRatio}%</strong>
            <input type="range" min={0} max={100} value={hitRatio} onChange={(e) => setHitRatio(Number(e.target.value))} style={{ marginLeft: "0.4rem" }} />
          </label>
          <div style={{ background: "#0f172a", color: "#38bdf8", padding: "0.45rem 0.9rem", borderRadius: 8, fontSize: "14px", fontWeight: 900 }}>
            EAT = {eatNs} ns
          </div>
        </div>
        <div style={{ marginTop: "0.5rem", fontSize: "12px", color: "#475569", fontFamily: "monospace" }}>
          Formula: EAT = α×(TLB + Mem) + (1 − α)×(TLB + 2×Mem) = {alpha.toFixed(2)}×({tlbTime + memTime}) + {(1 - alpha).toFixed(2)}×({tlbTime + 2 * memTime}) = {eatNs} ns
        </div>
      </div>
    </div>
  );
}
