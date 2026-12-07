import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function CopyOnWrite() {
  const [forked, setForked] = useState(false);
  const [childWroteC, setChildWroteC] = useState(false);

  const resetCow = () => {
    setForked(false);
    setChildWroteC(false);
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#faf5ff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🐑 Copy-on-Write (COW): Blazing-Fast Process Creation via fork()
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          Recall Chapter 3's <code>fork()</code>: traditionally, creating a child duplicated the parent's entire address space. Since children usually call <code>exec()</code> immediately afterward, copying 100 MB is pure waste!
          <strong> Copy-on-Write (COW)</strong> lets Parent and Child share the exact same physical frames marked <strong>Read-Only</strong> — copying ONLY the specific page modified when either process writes!
        </p>
      </div>

      {/* ── Student-Driven COW Inquiry Lab ── */}
      <StudentInquiryLab
        title="Copy-on-Write fork() Frame Allocation Simulator"
        accentColor="#7c3aed"
        askPrompt="Parent Process P1 owns 3 physical frames in RAM: Page A (Code), Page B (Heap), and Page C (Variables). P1 calls fork() to spawn Child P2 using Copy-on-Write. Immediately after fork(), how many NEW physical data frames are copied in RAM?"
        predictOptions={[
          {
            id: "all_3",
            label: "3 new frames copied immediately (6 frames used in RAM total).",
            isCorrect: false,
            feedback: "Copying all 3 upfront is old naive fork() — COW avoids duplicating unmodified frames!"
          },
          {
            id: "zero_shared",
            label: "0 new data frames copied! Child P2 points directly to the SAME 3 physical frames marked Read-Only (COW).",
            isCorrect: true,
            feedback: "Spot on! Process creation happens in microseconds because only the lightweight page table pointers are duplicated!"
          }
        ]}
        explainPrompt="Suppose Child P2 now executes `x = 99` inside Page C. Why MUST the hardware mark shared COW pages Read-Only so a protection trap fires on Write?"
        explainOptions={[
          {
            id: "isolate_write",
            label: "Without trapping the write, Child P2 would overwrite Parent P1's variable in RAM! The Read-Only trap lets the OS allocate 1 fresh frame for Page C Copy and keep A & B shared!",
            isCorrect: true,
            feedback: "Exact mechanism! The COW trap clones ONLY Page C into a new writable frame for Child P2, while Page A and Page B remain safely shared."
          },
          {
            id: "delete_parent",
            label: "To permanently block Parent P1 from ever running again.",
            isCorrect: false,
            feedback: "Parent P1 continues running independently — cloning Page C isolates Parent and Child writes cleanly."
          }
        ]}
        applyChallenge={{
          prompt: "Apply COW Write Isolation: If not already done, click '🐣 Execute fork() (COW)' and then click '✏️ Child Writes to Page C' to observe ONLY Page C being cloned into Frame 8!",
          hint: "Click '🐣 Execute fork() (COW)', then click '✏️ Child Writes to Page C'.",
          successCheck: () => forked && childWroteC,
          successMessage: "COW Lifecycle Complete! Page C got its private copy in Frame 8, while Pages A & B still save 66% RAM!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <button
                disabled={!canDemonstrate || forked}
                onClick={() => { setForked(true); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate || forked ? "#cbd5e1" : "#7c3aed",
                  color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 1rem", fontSize: "12.5px", fontWeight: 900,
                  cursor: !canDemonstrate || forked ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above" : "🐣 Execute fork() (COW)"}
              </button>
              <button
                disabled={!canDemonstrate || !forked || childWroteC}
                onClick={() => { setChildWroteC(true); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate || !forked || childWroteC ? "#cbd5e1" : "#dc2626",
                  color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 1rem", fontSize: "12.5px", fontWeight: 900,
                  cursor: !canDemonstrate || !forked || childWroteC ? "not-allowed" : "pointer"
                }}
              >
                ✏️ Child Writes to Page C
              </button>
              <button
                onClick={resetCow}
                style={{ background: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.9rem", fontSize: "12.5px", fontWeight: 800, cursor: "pointer" }}
              >
                ↺ Reset
              </button>
            </div>

            {/* 3-Column Visual: Parent Page Table | Physical RAM | Child Page Table */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.9rem" }}>
              {/* Parent */}
              <div style={{ background: "#eff6ff", border: "2px solid #2563eb", borderRadius: 10, padding: "0.85rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", color: "#1d4ed8", marginBottom: "0.45rem" }}>👨 Parent Process P1</div>
                {["A", "B", "C"].map((pg, idx) => (
                  <div key={pg} style={{ background: "#fff", border: "1.5px solid #000", borderRadius: 6, padding: "0.4rem 0.6rem", marginBottom: "0.35rem", display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 800 }}>
                    <span>Page {pg} → Frame {idx + 1}</span>
                    <span style={{ color: forked && (!childWroteC || pg !== "C") ? "#7c3aed" : "#16a34a" }}>
                      {forked && (!childWroteC || pg !== "C") ? "COW (RO)" : "RW Private"}
                    </span>
                  </div>
                ))}
              </div>

              {/* Physical RAM */}
              <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.85rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: "0.45rem" }}>🧠 Physical RAM Frames</div>
                {[
                  { f: 1, label: "Page A", owner: forked ? "Shared P1 + P2" : "P1 Only" },
                  { f: 2, label: "Page B", owner: forked ? "Shared P1 + P2" : "P1 Only" },
                  { f: 3, label: "Page C (Orig)", owner: forked && !childWroteC ? "Shared P1 + P2" : "P1 Exclusive" },
                  { f: 8, label: "Page C (Copy)", owner: childWroteC ? "Cloned for Child P2!" : "Free in Zero-Fill Pool", active: childWroteC },
                ].map((fr) => (
                  <div key={fr.f} style={{
                    background: fr.active ? "#fef2f2" : fr.f === 8 ? "#f1f5f9" : "#f0fdf4",
                    border: `1.5px solid ${fr.active ? "#dc2626" : "#000"}`,
                    borderRadius: 6, padding: "0.38rem 0.6rem", marginBottom: "0.35rem",
                    display: "flex", justifyContent: "space-between", fontSize: "11.5px", fontWeight: 800
                  }}>
                    <span>F{fr.f}: {fr.label}</span>
                    <span>{fr.owner}</span>
                  </div>
                ))}
              </div>

              {/* Child */}
              <div style={{ background: forked ? "#fdf2f8" : "#f1f5f9", border: `2px solid ${forked ? "#be185d" : "#94a3b8"}`, borderRadius: 10, padding: "0.85rem" }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", color: forked ? "#9d174d" : "#64748b", marginBottom: "0.45rem" }}>
                  🐣 Child Process P2 {!forked && "(Not Forked Yet)"}
                </div>
                {forked ? ["A", "B", "C"].map((pg, idx) => {
                  const frameNum = pg === "C" && childWroteC ? 8 : idx + 1;
                  return (
                    <div key={pg} style={{ background: pg === "C" && childWroteC ? "#fee2e2" : "#fff", border: "1.5px solid #000", borderRadius: 6, padding: "0.4rem 0.6rem", marginBottom: "0.35rem", display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 800 }}>
                      <span>Page {pg} → Frame {frameNum}</span>
                      <span style={{ color: pg === "C" && childWroteC ? "#dc2626" : "#7c3aed" }}>
                        {pg === "C" && childWroteC ? "RW Private Copy" : "COW (RO)"}
                      </span>
                    </div>
                  );
                }) : (
                  <div style={{ fontSize: "12px", color: "#64748b", padding: "1rem 0" }}>Waiting for fork()...</div>
                )}
              </div>
            </div>
          </div>
        )}
      </StudentInquiryLab>
    </div>
  );
}
