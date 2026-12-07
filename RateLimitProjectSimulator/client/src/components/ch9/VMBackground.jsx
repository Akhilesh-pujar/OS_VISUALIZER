import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function VMBackground() {
  const [loadedMode, setLoadedMode] = useState("partial"); // "full" | "partial"
  const [sharedLibActive, setSharedLibActive] = useState(false);

  // Simulated 16 GB Program (Code 2 GB + Error Handlers 4 GB + Data/Stack/Heap 2 GB + Unused Features 8 GB) on 4 GB Physical RAM
  const VIRTUAL_SEGMENTS = [
    { id: "stack", label: "Stack (Runtime Call Frames)", sizeGB: 1, neededNow: true, color: "#dc2626", bg: "#fef2f2" },
    { id: "lib", label: "Shared Standard C Library (libc)", sizeGB: 2, neededNow: true, shared: true, color: "#7c3aed", bg: "#faf5ff" },
    { id: "heap", label: "Dynamic Heap (malloc)", sizeGB: 2, neededNow: true, color: "#2563eb", bg: "#eff6ff" },
    { id: "err", label: "Rare Error Recovery Routines", sizeGB: 5, neededNow: false, color: "#64748b", bg: "#f1f5f9" },
    { id: "unused", label: "Unused Export / Legacy Modules", sizeGB: 6, neededNow: false, color: "#64748b", bg: "#f1f5f9" },
  ];

  const RAM_CAP_GB = 6;
  const activeVirtualGB = loadedMode === "full"
    ? VIRTUAL_SEGMENTS.reduce((s, v) => s + v.sizeGB, 0)
    : VIRTUAL_SEGMENTS.filter((v) => v.neededNow).reduce((s, v) => s + v.sizeGB, 0);
  const fitsInRam = activeVirtualGB <= RAM_CAP_GB;

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#eff6ff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🌌 Virtual Memory Background: Separating Logical Memory from Physical RAM
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          <strong>Virtual Memory</strong> separates user logical memory from physical memory. Only the active portion of a program needs to sit in RAM for execution!
          Logical Address Spaces can therefore be <em>far larger</em> than physical memory, contain a massive sparse hole between Stack and Heap, and effortlessly share libraries across multiple processes!
        </p>
      </div>

      {/* ── Student-Driven Virtual Address Space Lab ── */}
      <StudentInquiryLab
        title="Running a 16 GB Program on a 6 GB Physical RAM System"
        accentColor="#2563eb"
        askPrompt="Suppose a massive game/database binary occupies 16 GB of Virtual Address Space (including 5 GB of rare crash handlers and 6 GB of unused modules), while your computer only has 6 GB of Physical RAM. If the OS separates Virtual Memory from Physical RAM, can this 16 GB program launch and run?"
        predictOptions={[
          {
            id: "crash",
            label: "No — OS refuses to launch because 16 GB > 6 GB Physical RAM.",
            isCorrect: false,
            feedback: "That was only true BEFORE Virtual Memory! Programs almost never execute 100% of their error handlers and rare features at the same time."
          },
          {
            id: "runs_partial",
            label: "Yes! Only the active 5 GB (Stack, Shared Libs, active Heap) needs to reside in Physical RAM; rare code stays on disk until invoked!",
            isCorrect: true,
            feedback: "Spot on! Virtual memory loads only the currently needed pages, leaving 11 GB of cold error/legacy code safely on backing storage."
          }
        ]}
        explainPrompt="Besides running programs larger than RAM, look at the 'Shared Standard C Library (libc)' block. How does Virtual Memory save gigabytes when 50 processes all use libc?"
        explainOptions={[
          {
            id: "shared_pages",
            label: "All 50 processes map their own Virtual Pages to the EXACT SAME read-only Physical RAM Frames holding libc — zero duplicate physical copies!",
            isCorrect: true,
            feedback: "Exactly! Page tables decouple Virtual Addresses from Physical Frames, so 50 independent virtual spaces can safely point to 1 shared read-only physical copy."
          },
          {
            id: "copies",
            label: "The CPU duplicates libc 50 times in L1 cache.",
            isCorrect: false,
            feedback: "Duplicating it 50 times would waste memory — Virtual Memory maps multiple virtual page tables to a single set of physical frames."
          }
        ]}
        applyChallenge={{
          prompt: "Apply Shared Library Mapping: Toggle '🔗 Map Shared Library to Process P2' below while keeping Virtual Partial Loading active, and inspect how Physical RAM handles both processes!",
          hint: "Ensure 'Virtual Partial Load' is selected, then click '🔗 Map Shared Library to Process P2'.",
          successCheck: () => loadedMode === "partial" && sharedLibActive && fitsInRam,
          successMessage: "Verified! Process P1 and Process P2 run inside 6 GB RAM while sharing a single 2 GB Physical libc block!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Mode Switch */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                <button
                  disabled={!canDemonstrate}
                  onClick={() => { setLoadedMode("full"); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#cbd5e1" : loadedMode === "full" ? "#dc2626" : "#ffffff",
                    color: loadedMode === "full" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000", borderRadius: 8, padding: "0.4rem 0.85rem", fontSize: "12.5px", fontWeight: 800,
                    cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  {!canDemonstrate ? "🔒 Predict Above" : "Naive: Load All 16 GB Into RAM"}
                </button>
                <button
                  disabled={!canDemonstrate}
                  onClick={() => { setLoadedMode("partial"); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#cbd5e1" : loadedMode === "partial" ? "#16a34a" : "#ffffff",
                    color: loadedMode === "partial" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000", borderRadius: 8, padding: "0.4rem 0.85rem", fontSize: "12.5px", fontWeight: 800,
                    cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  {!canDemonstrate ? "🔒 Predict Above" : "Virtual Memory: Load Active 5 GB Only"}
                </button>
              </div>

              <button
                disabled={!canDemonstrate}
                onClick={() => { setSharedLibActive((v) => !v); markDemonstrated(); }}
                style={{
                  background: sharedLibActive ? "#7c3aed" : "#ffffff",
                  color: sharedLibActive ? "#ffffff" : "#000000",
                  border: "1.5px solid #000", borderRadius: 8, padding: "0.4rem 0.85rem", fontSize: "12.5px", fontWeight: 800,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {sharedLibActive ? "✓ Process P2 Sharing libc" : "🔗 Map Shared Library to Process P2"}
              </button>
            </div>

            {/* Dual Column: Virtual Address Space -> Memory Map -> Physical RAM */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem", alignItems: "start" }}>
              {/* Virtual Address Space */}
              <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.9rem" }}>
                <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.5rem" }}>
                  ✨ Virtual Address Space (16 GB Total)
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                  {VIRTUAL_SEGMENTS.map((seg) => {
                    const loaded = loadedMode === "full" || seg.neededNow;
                    return (
                      <div key={seg.id} style={{
                        background: loaded ? seg.bg : "#f8fafc",
                        border: `1.5px ${loaded ? "solid" : "dashed"} ${loaded ? seg.color : "#94a3b8"}`,
                        borderRadius: 6, padding: "0.4rem 0.65rem",
                        display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", fontWeight: 800
                      }}>
                        <span>{seg.label} ({seg.sizeGB} GB)</span>
                        <span style={{ color: loaded ? "#166534" : "#64748b", fontSize: "11px" }}>
                          {loaded ? "→ IN RAM" : "On Disk"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Physical RAM Capacity Bar */}
              <div style={{
                background: fitsInRam ? "#f0fdf4" : "#fef2f2",
                border: `2px solid ${fitsInRam ? "#16a34a" : "#dc2626"}`,
                borderRadius: 10, padding: "0.9rem"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <span style={{ fontWeight: 900, fontSize: "14px" }}>🧠 Physical RAM (Capacity: {RAM_CAP_GB} GB)</span>
                  <span style={{
                    fontSize: "11px", fontWeight: 900, padding: "2px 6px", borderRadius: 4,
                    background: fitsInRam ? "#16a34a" : "#dc2626", color: "#fff"
                  }}>
                    {fitsInRam ? `${activeVirtualGB} / ${RAM_CAP_GB} GB FITS ✓` : `OVERFLOW! ${activeVirtualGB} GB > ${RAM_CAP_GB} GB`}
                  </span>
                </div>

                <div style={{ width: "100%", height: 22, background: "#e2e8f0", borderRadius: 6, border: "1.5px solid #000", overflow: "hidden", marginBottom: "0.65rem" }}>
                  <div style={{
                    width: `${Math.min(100, (activeVirtualGB / RAM_CAP_GB) * 100)}%`,
                    height: "100%",
                    background: fitsInRam ? "#16a34a" : "#dc2626",
                    transition: "width 0.3s ease"
                  }} />
                </div>

                <div style={{ fontSize: "12.5px", lineHeight: 1.5, color: "#1e293b", fontWeight: 700 }}>
                  {fitsInRam
                    ? "✅ Only Stack (1 GB) + Shared libc (2 GB) + Heap (2 GB) reside in Physical RAM! 1 GB remains free."
                    : "❌ Out of Memory! Loading 11 GB of cold error handlers & unused modules overflows 6 GB RAM!"}
                </div>

                {sharedLibActive && (
                  <div style={{ marginTop: "0.6rem", background: "#faf5ff", border: "1.5px solid #7c3aed", borderRadius: 6, padding: "0.45rem 0.65rem", fontSize: "12px", fontWeight: 800, color: "#5b21b6" }}>
                    🔗 Shared Library Benefit: Process P2 also maps its virtual pages directly to the SAME 2 GB Physical libc frames — saving 2 GB of RAM!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </StudentInquiryLab>

      {/* ── Key Virtual Memory Advantages ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
        {[
          { icon: "🧩", title: "Sparse Address Spaces", desc: "A huge unallocated hole between Heap (grows up) and Stack (grows down) uses ZERO physical RAM frames until actually touched!" },
          { icon: "⚡", title: "Faster Process Launch", desc: "Programs start instantly because only the entry-point pages load upfront rather than reading an entire binary off disk." },
          { icon: "🔄", title: "Higher Multiprogramming", desc: "Smaller physical footprint per process lets many more processes stay runnable in RAM concurrently, boosting throughput." },
        ].map((c) => (
          <div key={c.title} style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.9rem" }}>
            <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.3rem" }}>{c.icon} {c.title}</div>
            <div style={{ fontSize: "12.5px", color: "#475569", lineHeight: 1.5 }}>{c.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
