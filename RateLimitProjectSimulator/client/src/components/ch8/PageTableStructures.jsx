import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function PageTableStructures() {
  const [selectedStruct, setSelectedStruct] = useState("hierarchical"); // "hierarchical" | "hashed" | "inverted"
  const [addrBits, setAddrBits] = useState(32);
  const [traceStep, setTraceStep] = useState(0);

  // Quick 64-bit Page Table Explosion Math:
  // If 4KB page (2^12), entries = 2^(bits - 12), each 4 or 8 bytes.
  const pageBits = addrBits - 12;
  const approxEntries = addrBits === 32 ? "1 Million (2²⁰)" : "4 Trillion (2⁵²)";
  const tableSizeStr = addrBits === 32 ? "4 MB per process" : "~32 Million GB (32 PB!) per process";

  const advanceTrace = () => {
    setTraceStep((s) => (s >= 3 ? 1 : s + 1));
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#faf5ff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🗂️ Structure of the Page Table: Hierarchical, Hashed &amp; Inverted Tables
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          Modern CPUs support vast logical address spaces (2<sup>32</sup> to 2<sup>64</sup> bytes). A flat contiguous page table for a 64-bit process would require more storage than exists on Earth! Here is how Operating Systems compress and organize page tables cleanly.
        </p>
      </div>

      {/* ── Memory Explosion Toggle ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 12, padding: "1rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", boxShadow: "3px 3px 0px #000" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: "14px" }}>💣 Why Naive Single-Level Page Tables Explode</div>
          <div style={{ fontSize: "12.5px", color: "#475569" }}>
            With 4 KB Pages (2<sup>12</sup>), switching from 32-bit to 64-bit adds {pageBits} page number bits → <strong>{approxEntries} entries</strong> → <strong>{tableSizeStr}</strong>!
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          {[32, 64].map((b) => (
            <button
              key={b}
              onClick={() => setAddrBits(b)}
              style={{
                background: addrBits === b ? "#7c3aed" : "#ffffff",
                color: addrBits === b ? "#ffffff" : "#000000",
                border: "1.5px solid #000", borderRadius: 8, padding: "0.4rem 0.9rem", fontSize: "13px", fontWeight: 900, cursor: "pointer"
              }}
            >
              {b}-Bit CPU
            </button>
          ))}
        </div>
      </div>

      {/* ── Student-Driven Page Table Structure Inquiry Lab ── */}
      <StudentInquiryLab
        title="Comparing Page Table Architectures"
        accentColor="#7c3aed"
        askPrompt="Suppose a system has 16 GB of physical RAM (4 Million physical frames) and runs 1,000 tiny processes. Standard forward page tables allocate ONE table per process (1,000 tables!). Which structure creates ONLY ONE SINGLE Page Table in the entire Operating System?"
        predictOptions={[
          {
            id: "hier",
            label: "Hierarchical Two-Level Paging (every process shares 1 outer directory).",
            isCorrect: false,
            feedback: "Every process still needs its own private Page Directory and inner page tables in Hierarchical Paging!"
          },
          {
            id: "inverted",
            label: "Inverted Page Table! One global table with 1 slot per PHYSICAL RAM frame, storing <PID, Page#>.",
            isCorrect: true,
            feedback: "Spot on! Because physical RAM only holds 4M frames total, an Inverted Page Table has a fixed size matching Physical RAM — regardless of 100 or 10,000 processes!"
          },
          {
            id: "hashed",
            label: "Hashed Page Table.",
            isCorrect: false,
            feedback: "Hashed tables handle sparse 64-bit spaces well, though each process still normally maps its own logical pages unless inverted."
          }
        ]}
        explainPrompt="If an Inverted Page Table saves huge amounts of RAM, WHY don't all CPUs use it exclusively? What is its major lookup & sharing drawback?"
        explainOptions={[
          {
            id: "search_share",
            label: "Searching by <PID, Page#> requires scanning/hashing instead of direct array indexing, AND shared memory (2 processes mapping the same physical frame) becomes very difficult!",
            isCorrect: true,
            feedback: "100% textbook precision! One slot per physical frame means only ONE <PID, Page#> fits in that slot directly unless extra chained structures handle aliases."
          },
          {
            id: "too_fast",
            label: "Because Inverted Page Tables make TLB lookups take 0 nanoseconds.",
            isCorrect: false,
            feedback: "Actually, Inverted Page Tables rely HEAVILY on the TLB because a TLB miss takes longer to search/hash!"
          }
        ]}
        applyChallenge={{
          prompt: "Apply & Trace All 3 Structures: Select 'Inverted Page Table' below and step through its 3-step lookup trace, then compare with Hierarchical and Hashed!",
          hint: "Click '3. Inverted Page Table' and click '▶ Step Translation Lookup' until all 3 steps complete.",
          successCheck: () => selectedStruct === "inverted" && traceStep >= 3,
          successMessage: "All 3 Page Table architectures traced! You know when to use Multi-Level (32-bit), Hashed (64-bit sparse), and Inverted (RAM-constrained) tables."
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                {[
                  { id: "hierarchical", label: "1. Two-Level Hierarchical" },
                  { id: "hashed", label: "2. Hashed Page Table (64-bit)" },
                  { id: "inverted", label: "3. Inverted Page Table" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { setSelectedStruct(t.id); setTraceStep(0); }}
                    style={{
                      background: selectedStruct === t.id ? "#0f172a" : "#ffffff",
                      color: selectedStruct === t.id ? "#ffffff" : "#000000",
                      border: "1.5px solid #000", borderRadius: 8, padding: "0.4rem 0.85rem", fontSize: "12.5px", fontWeight: 800, cursor: "pointer"
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                disabled={!canDemonstrate}
                onClick={() => { advanceTrace(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#7c3aed",
                  color: "#ffffff", border: "2px solid #000", borderRadius: 8, padding: "0.45rem 1rem", fontSize: "12.5px", fontWeight: 900,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Trace" : `▶ Step Lookup (${traceStep}/3)`}
              </button>
            </div>

            {/* Interactive Diagram per Structure */}
            {selectedStruct === "hierarchical" && (
              <div style={{ background: "#ffffff", border: "1.5px solid #000", borderRadius: 10, padding: "1rem" }}>
                <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.6rem" }}>
                  Two-Level 32-Bit Hierarchical Paging: Address = [ p₁ (10b) | p₂ (10b) | d (12b) ]
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.65rem", fontSize: "12.5px" }}>
                  <div style={{ background: traceStep >= 1 ? "#dbeafe" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 1: Outer Directory (p₁)</strong>
                    <div>p₁ indexes into Outer Page Table (1024 entries). Unallocated 4MB regions take ZERO inner table RAM!</div>
                  </div>
                  <div style={{ background: traceStep >= 2 ? "#fef3c7" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 2: Inner Page Table (p₂)</strong>
                    <div>Outer entry points to inner 4 KB Page Table; p₂ selects exact Frame # (e.g., Frame 14).</div>
                  </div>
                  <div style={{ background: traceStep >= 3 ? "#dcfce7" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 3: Combine with Offset d</strong>
                    <div>Physical Address = (Frame 14 × 4096) + d! (Requires 4-level paging on x86-64).</div>
                  </div>
                </div>
              </div>
            )}

            {selectedStruct === "hashed" && (
              <div style={{ background: "#ffffff", border: "1.5px solid #000", borderRadius: 10, padding: "1rem" }}>
                <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.6rem" }}>
                  Hashed Page Table (Ideal for Sparse 64-Bit Addresses)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.65rem", fontSize: "12.5px" }}>
                  <div style={{ background: traceStep >= 1 ? "#dbeafe" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 1: Hash(p)</strong>
                    <div>52-bit Virtual Page # is hashed into a compact Hash Bucket index h(p).</div>
                  </div>
                  <div style={{ background: traceStep >= 2 ? "#fef3c7" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 2: Walk Linked List</strong>
                    <div>Each chain node holds &lt;Virtual Page p, Mapped Frame f, Next*&gt;. Compare nodes until p matches!</div>
                  </div>
                  <div style={{ background: traceStep >= 3 ? "#dcfce7" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 3: Physical Frame + d</strong>
                    <div>Clustered Page Tables extend each node to map 16 consecutive pages at once for huge efficiency!</div>
                  </div>
                </div>
              </div>
            )}

            {selectedStruct === "inverted" && (
              <div style={{ background: "#ffffff", border: "1.5px solid #000", borderRadius: 10, padding: "1rem" }}>
                <div style={{ fontWeight: 900, fontSize: "14px", marginBottom: "0.6rem" }}>
                  Inverted Page Table: 1 Global Table Sized Strictly by Physical RAM Frames!
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.65rem", fontSize: "12.5px" }}>
                  <div style={{ background: traceStep >= 1 ? "#dbeafe" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 1: CPU Tuple &lt;PID, p, d&gt;</strong>
                    <div>CPU sends Process ID (PID=104) alongside logical Page # p and Offset d.</div>
                  </div>
                  <div style={{ background: traceStep >= 2 ? "#fef3c7" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 2: Scan / Hash Global Table</strong>
                    <div>Search the global table for slot i holding &lt;PID=104, p&gt;. Wait — the slot INDEX i IS the Physical Frame #!</div>
                  </div>
                  <div style={{ background: traceStep >= 3 ? "#dcfce7" : "#f8fafc", border: "2px solid #000", borderRadius: 8, padding: "0.7rem" }}>
                    <strong>Step 3: Output &lt;i, d&gt;</strong>
                    <div>Physical Address = (Slot Index i × Page Size) + d. Only ONE table needed for the entire machine!</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </StudentInquiryLab>
    </div>
  );
}
