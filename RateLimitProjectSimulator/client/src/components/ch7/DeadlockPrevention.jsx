import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

const RESOURCES = [
  { id: 0, name: "R_1 (Tape Drive)", order: 1, icon: "📼" },
  { id: 1, name: "R_5 (Disk Drive)", order: 5, icon: "💾" },
  { id: 2, name: "R_12 (Laser Printer)", order: 12, icon: "🖨️" },
];

export default function DeadlockPrevention() {
  const [selectedCondition, setSelectedCondition] = useState("circular");
  const [orderingEnforced, setOrderingEnforced] = useState(false);

  // Interactive Lock Ordering Trace
  const [p1Holds, setP1Holds] = useState([]);
  const [p2Holds, setP2Holds] = useState([]);
  const [p1Wait, setP1Wait] = useState(null);
  const [p2Wait, setP2Wait] = useState(null);
  const [preventionLog, setPreventionLog] = useState([
    "System initialized with Total Resource Ordering F(Tape)=1 < F(Disk)=5 < F(Printer)=12."
  ]);

  const addLog = (msg) => setPreventionLog((p) => [msg, ...p.slice(0, 7)]);

  const runUnorderedRace = () => {
    setOrderingEnforced(false);
    setP1Holds([1]); // P1 locks Tape (1)
    setP2Holds([12]); // P2 locks Printer (12) in reverse!
    setP1Wait(12);
    setP2Wait(1);
    addLog("⚡ UNORDERED MODE: P1 acquired F=1 (Tape) & requests F=12 (Printer). P2 acquired F=12 (Printer) & requests F=1 (Tape)!");
    addLog("🚨 DEADLOCK! Decreasing lock acquisition (12 → 1) closed a circular wait cycle!");
  };

  const runOrderedProtocol = () => {
    setOrderingEnforced(true);
    setP1Wait(null);
    setP2Wait(null);
    setP1Holds([1, 12]); // P1 requested F=1 then F=12
    setP2Holds([]);
    addLog("🛡️ ASCENDING ORDER RULE: Both P1 and P2 MUST request F=1 (Tape) BEFORE F=12 (Printer).");
    addLog("✅ P1 locks F=1 first, then F=12 cleanly. P2 waits cleanly at F=1 without holding F=12! Zero deadlock possible!");
  };

  const resetOrdering = () => {
    setP1Holds([]);
    setP2Holds([]);
    setP1Wait(null);
    setP2Wait(null);
    setPreventionLog(["Reset. Choose Unordered or Ordered Lock Acquisition."]);
  };

  const CONDITION_STRATEGIES = [
    {
      id: "mutex",
      title: "1. Break Mutual Exclusion",
      feasible: "Usually IMPOSSIBLE",
      badgeColor: "#dc2626",
      summary: "Require resources to be shareable simultaneously.",
      prosCons: "Works for Read-Only files (many readers can share safely). FAILS for intrinsically non-shareable hardware like printers, mutex locks, and write buffers."
    },
    {
      id: "holdwait",
      title: "2. Break Hold and Wait",
      feasible: "Possible (Low Utilization)",
      badgeColor: "#d97706",
      summary: "Protocol A: Request & hold ALL resources upfront before starting. Protocol B: Release all held resources before requesting new ones.",
      prosCons: "Guarantees no deadlock, BUT leads to severe Starvation (popular resources stay busy) and Low Resource Utilization (printer held idle for hours)."
    },
    {
      id: "nopreempt",
      title: "3. Break No Preemption",
      feasible: "Works for Saveable State",
      badgeColor: "#7c3aed",
      summary: "If P1 holds R1 and requests R2 (which is busy), all of P1's currently held resources are implicitly preempted (taken away).",
      prosCons: "Easy for CPU registers and RAM pages (context switch saves/restores state). IMPRACTICAL for tape drives, printers, or half-written database locks."
    },
    {
      id: "circular",
      title: "4. Break Circular Wait",
      feasible: "MOST PRACTICAL (Total Ordering)",
      badgeColor: "#16a34a",
      summary: "Assign a unique integer rank F(Ri) to every resource type. Processes must request resources strictly in INCREASING order of F.",
      prosCons: "Mathematically impossible to form a cycle! Widely used inside Linux & Windows kernel lock hierarchies."
    }
  ];

  const isDeadlocked = p1Wait !== null && p2Wait !== null;
  const activeCond = CONDITION_STRATEGIES.find((c) => c.id === selectedCondition);

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fffbeb", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🛡️ Deadlock Prevention: Attacking Each of the 4 Coffman Conditions
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          Since <strong>ALL FOUR</strong> Coffman conditions must hold simultaneously for a deadlock to occur, we can mathematically guarantee deadlock never happens if we systematically make <strong>even ONE</strong> condition impossible!
        </p>
      </div>

      {/* ── 4 Strategy Selector Tabs ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <div style={{ fontSize: "13px", fontWeight: 900, marginBottom: "0.65rem", textTransform: "uppercase", color: "#64748b" }}>
          Click a Condition Strategy to Inspect OS Feasibility:
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.65rem", marginBottom: "1rem" }}>
          {CONDITION_STRATEGIES.map((cs) => {
            const isSel = selectedCondition === cs.id;
            return (
              <button
                key={cs.id}
                onClick={() => setSelectedCondition(cs.id)}
                style={{
                  background: isSel ? "#0f172a" : "#f8fafc",
                  color: isSel ? "#ffffff" : "#000000",
                  border: "2px solid #000000",
                  borderRadius: 10, padding: "0.75rem", textAlign: "left", cursor: "pointer",
                  boxShadow: isSel ? `3px 3px 0px ${cs.badgeColor}` : "none"
                }}
              >
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: "0.25rem" }}>{cs.title}</div>
                <span style={{
                  fontSize: "10.5px", fontWeight: 800, background: cs.badgeColor, color: "#ffffff",
                  padding: "1px 6px", borderRadius: 4
                }}>
                  {cs.feasible}
                </span>
              </button>
            );
          })}
        </div>

        {activeCond && (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "0.95rem 1.1rem" }}>
            <div style={{ fontWeight: 900, fontSize: "15px", marginBottom: "0.35rem" }}>{activeCond.title} — Rule &amp; Trade-Offs</div>
            <div style={{ fontSize: "13.5px", marginBottom: "0.4rem" }}><strong>Mechanism:</strong> {activeCond.summary}</div>
            <div style={{ fontSize: "13px", color: "#475569" }}><strong>Real-World Reality:</strong> {activeCond.prosCons}</div>
          </div>
        )}
      </div>

      {/* ── Student-Driven Total Resource Ordering Lab ── */}
      <StudentInquiryLab
        title="Breaking Circular Wait via Total Resource Ordering F(R)"
        accentColor="#16a34a"
        askPrompt="Suppose F(Tape) = 1 and F(Printer) = 12. Process P1 locks Tape (1) then wants Printer (12). Meanwhile, Process P2 locks Printer (12) FIRST and then wants Tape (1). If we enforce a strict rule: 'You may ONLY request resources with F(new) > F(held)', what happens to P2?"
        predictOptions={[
          {
            id: "deadlock_still",
            label: "P1 and P2 still deadlock when both want Tape and Printer.",
            isCorrect: false,
            feedback: "Think carefully: P2 is FORBIDDEN from locking Printer (12) before Tape (1)! So both race for rank #1 first."
          },
          {
            id: "impossible",
            label: "Circular Wait becomes impossible! P2 must ask for Tape (1) first, so P1 & P2 compete cleanly at rank 1 without ever holding out-of-order locks.",
            isCorrect: true,
            feedback: "Correct! If there were a cycle P0 → P1 → ... → P0, then F(R_last) < F(R_last) would be a mathematical contradiction!"
          },
          {
            id: "printer_deleted",
            label: "The OS deletes Printer (12) so only Tape (1) exists.",
            isCorrect: false,
            feedback: "Both resources remain usable — only the acquisition order is constrained."
          }
        ]}
        explainPrompt="Proof by Contradiction: Why is it mathematically IMPOSSIBLE to have a cycle when every process requests resources in strictly increasing order F(R)?"
        explainOptions={[
          {
            id: "contradiction",
            label: "Any wait chain forces F(R0) < F(R1) < ... < F(Rn) < F(R0) around the loop, yielding F(R0) < F(R0), which is impossible!",
            isCorrect: true,
            feedback: "Exact textbook proof from Silberschatz! Strict inequality cannot loop back onto itself."
          },
          {
            id: "priority",
            label: "Because ascending numbers automatically boost CPU priority.",
            isCorrect: false,
            feedback: "The ordering F(Ri) is purely a partial/total lock hierarchy for resources, unrelated to CPU scheduling priority."
          }
        ]}
        applyChallenge={{
          prompt: "Apply Fix: First observe the Unordered Deadlock if you haven't, then click '🛡️ Enforce Ascending Order F(1) → F(12)' below to clear the deadlock!",
          hint: "Click '🛡️ Enforce Ascending Order F(1) → F(12)' and verify P1 acquires both cleanly.",
          successCheck: () => orderingEnforced && !isDeadlocked && p1Holds.length === 2,
          successMessage: "Verified! With strict ascending lock order F(Tape)=1 < F(Printer)=12, P1 and P2 can NEVER close a circular wait!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              {/* P1 Card */}
              <div style={{ background: "#ffffff", border: "2px solid #2563eb", borderRadius: 10, padding: "0.85rem" }}>
                <div style={{ fontWeight: 900, fontSize: "14px", color: "#1d4ed8", marginBottom: "0.4rem" }}>
                  Process P1 (Tape → Printer)
                </div>
                <div style={{ fontSize: "12.5px", marginBottom: "0.25rem" }}>
                  Holding: <strong>{p1Holds.length ? p1Holds.map((id) => `F=${id}`).join(", ") : "None"}</strong>
                </div>
                <div style={{ fontSize: "12.5px", color: p1Wait ? "#dc2626" : "#16a34a", fontWeight: 800 }}>
                  {p1Wait ? `⏳ Blocked requesting F=${p1Wait}` : p1Holds.length === 2 ? "✅ Running CS safely!" : "Idle"}
                </div>
              </div>

              {/* Hierarchy Bar */}
              <div style={{ background: "#0f172a", color: "#ffffff", border: "2px solid #000", borderRadius: 10, padding: "0.85rem", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "0.4rem" }}>
                <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 800 }}>LOCK HIERARCHY ORDER F(R)</div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "13px", fontWeight: 900 }}>
                  {RESOURCES.map((r, i) => (
                    <React.Fragment key={r.id}>
                      <span style={{ background: "#1e293b", padding: "3px 7px", borderRadius: 6, border: "1px solid #38bdf8" }}>
                        {r.icon} #{r.order}
                      </span>
                      {i < RESOURCES.length - 1 && <span style={{ color: "#38bdf8" }}>&lt;</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* P2 Card */}
              <div style={{ background: "#ffffff", border: "2px solid #be185d", borderRadius: 10, padding: "0.85rem" }}>
                <div style={{ fontWeight: 900, fontSize: "14px", color: "#9d174d", marginBottom: "0.4rem" }}>
                  Process P2 {orderingEnforced ? "(Must: Tape → Printer)" : "(Unordered: Printer → Tape)"}
                </div>
                <div style={{ fontSize: "12.5px", marginBottom: "0.25rem" }}>
                  Holding: <strong>{p2Holds.length ? p2Holds.map((id) => `F=${id}`).join(", ") : "None"}</strong>
                </div>
                <div style={{ fontSize: "12.5px", color: p2Wait ? "#dc2626" : "#475569", fontWeight: 800 }}>
                  {p2Wait ? `⏳ Blocked requesting F=${p2Wait}` : orderingEnforced ? "⏳ Cleanly waits for F=1 (No deadlock!)" : "Idle"}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <button
                disabled={!canDemonstrate}
                onClick={() => { runUnorderedRace(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#dc2626", color: "#ffffff",
                  border: "2px solid #000000", borderRadius: 8, padding: "0.5rem 0.95rem",
                  fontSize: "12.5px", fontWeight: 900, cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Run" : "⚡ Run Unordered (P2: 12 → 1)"}
              </button>

              <button
                disabled={!canDemonstrate}
                onClick={() => { runOrderedProtocol(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#16a34a", color: "#ffffff",
                  border: "2px solid #000000", borderRadius: 8, padding: "0.5rem 0.95rem",
                  fontSize: "12.5px", fontWeight: 900, cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                🛡️ Enforce Ascending Order F(1) → F(12)
              </button>

              <button
                onClick={resetOrdering}
                style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 8, padding: "0.5rem 0.85rem", fontSize: "12.5px", fontWeight: 800, cursor: "pointer" }}
              >
                ↺ Reset
              </button>
            </div>

            <div style={{ background: "#0f172a", color: "#f8fafc", borderRadius: 8, padding: "0.6rem 0.85rem", fontFamily: "monospace", fontSize: "12px", maxHeight: 85, overflowY: "auto" }}>
              {preventionLog.map((l, i) => (
                <div key={i} style={{ color: i === 0 ? "#38bdf8" : "#94a3b8" }}>› {l}</div>
              ))}
            </div>
          </div>
        )}
      </StudentInquiryLab>
    </div>
  );
}
