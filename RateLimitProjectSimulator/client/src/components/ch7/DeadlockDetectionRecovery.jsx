import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

// P0, P1, P2 form a deadlocked cycle over R0, R1, R2. P3 has zero pending requests (finishes cleanly!)
const INITIAL_PROCS = [
  { id: "P0", holding: "R0 (Printer)", requesting: "R1 (Scanner)", cost: 90, status: "blocked" },
  { id: "P1", holding: "R1 (Scanner)", requesting: "R2 (Database)", cost: 15, status: "blocked" },
  { id: "P2", holding: "R2 (Database)", requesting: "R0 (Printer)", cost: 65, status: "blocked" },
  { id: "P3", holding: "R3 (Audio)", requesting: null, cost: 40, status: "running" },
];

export default function DeadlockDetectionRecovery() {
  const [procs, setProcs] = useState(INITIAL_PROCS);
  const [scanExecuted, setScanExecuted] = useState(false);
  const [recoveryAction, setRecoveryAction] = useState("terminate_one"); // "terminate_one" | "preempt"
  const [log, setLog] = useState([
    "Deadlock Detector standing by. 4 active processes on system."
  ]);

  const addLog = (msg) => setLog((p) => [msg, ...p.slice(0, 8)]);

  const blockedSet = procs.filter((p) => p.status === "blocked");
  const isCyclePresent = blockedSet.length >= 2 && blockedSet.every((p) =>
    blockedSet.some((other) => other.holding === p.requesting)
  );

  const runDetectionScan = () => {
    setScanExecuted(true);
    // P3 is finished cleanly because requesting === null
    setProcs((prev) =>
      prev.map((p) => (p.id === "P3" ? { ...p, status: "done", holding: "Released" } : p))
    );
    if (isCyclePresent) {
      addLog("🔍 Wait-For Graph Scan Complete: P3 finished cleanly, BUT cycle P0 → P1 → P2 → P0 detected! 3 Deadlocked processes.");
    } else {
      addLog("✅ Wait-For Graph Scan Complete: Zero cycles! All active processes can terminate.");
    }
  };

  const recoverProcess = (pid, method) => {
    if (!scanExecuted) runDetectionScan();
    setProcs((prev) => {
      const target = prev.find((p) => p.id === pid);
      if (!target || target.status !== "blocked") return prev;

      const updated = prev.map((p) => {
        if (p.id === pid) {
          return {
            ...p,
            status: method === "abort" ? "aborted" : "rolled_back",
            holding: "Freed!",
            requesting: null
          };
        }
        return p;
      });

      // Now unblock remaining processes sequentially since cycle is broken!
      return updated.map((p) =>
        p.status === "blocked" ? { ...p, status: "done" } : p
      );
    });

    if (method === "abort") {
      addLog(`💀 Recovery (Process Termination): Aborted lowest-cost victim ${pid}! Its held resource freed, breaking the Wait-For cycle so remaining processes complete!`);
    } else {
      addLog(`⏮️ Recovery (Resource Preemption): Rolled ${pid} back to safe checkpoint and preempted its resource. Remaining processes unblocked!`);
    }
  };

  const resetDetector = () => {
    setProcs(INITIAL_PROCS);
    setScanExecuted(false);
    setLog(["Reset Wait-For Graph & Detection Table."]);
  };

  const allUnblocked = scanExecuted && !procs.some((p) => p.status === "blocked");

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#eff6ff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
          🔎 Deadlock Detection (Wait-For Graph) &amp; System Recovery
        </h2>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          If a system does not prevent or avoid deadlocks, it must periodically invoke a <strong>Detection Algorithm</strong> (O(n²) for single-instance Wait-For Graphs, or O(m · n²) matrix reduction for multi-instance resources) and then execute a <strong>Recovery Protocol</strong>.
        </p>
      </div>

      {/* ── Student-Driven Detection & Recovery Inquiry Lab ── */}
      <StudentInquiryLab
        title="Wait-For Graph Cycle Detector & Minimum-Cost Recovery"
        accentColor="#2563eb"
        askPrompt="Examine the 4 processes below: P0 holds Printer & waits for Scanner; P1 holds Scanner & waits for Database; P2 holds Database & waits for Printer; P3 holds Audio & waits for NOTHING. When we run the Deadlock Detection algorithm, which processes are actually deadlocked?"
        predictOptions={[
          {
            id: "all4",
            label: "All 4 processes (P0, P1, P2, P3) are deadlocked.",
            isCorrect: false,
            feedback: "Look closely at P3: P3 is NOT requesting any resource! So P3 completes normally."
          },
          {
            id: "only_cycle",
            label: "Only P0, P1, and P2 (Cycle P0 → P1 → P2 → P0). P3 finishes cleanly.",
            isCorrect: true,
            feedback: "Exact match! Only processes participating in (or waiting directly on) the dependency cycle are deadlocked."
          },
          {
            id: "none",
            label: "None — Wait-For Graphs cannot detect 3-way cycles.",
            isCorrect: false,
            feedback: "A Wait-For Graph specifically collapses resources into edges Pi → Pj, exposing cycles of any length (2, 3, or N)."
          }
        ]}
        explainPrompt="Now suppose you must recover by aborting ONE process to break the cycle with minimal damage. Looking at the 'Restart Cost' column (P0=90, P1=15, P2=65), WHY is aborting P1 the optimal victim choice?"
        explainOptions={[
          {
            id: "victim_cost",
            label: "Breaking ANY single edge in a simple cycle breaks the whole cycle — picking P1 frees Scanner at the lowest recomputation cost (15 vs 90).",
            isCorrect: true,
            feedback: "Exactly! Once P1 frees Scanner, P0 acquires Scanner, finishes, frees Printer, and P2 finishes — minimizing lost CPU work!"
          },
          {
            id: "highest_cost",
            label: "Because the OS always prefers killing the process that did the most work first.",
            isCorrect: false,
            feedback: "Victim selection tries to MINIMIZE total lost work and rollback cost, not maximize it!"
          }
        ]}
        applyChallenge={{
          prompt: "Apply Recovery: Use the Action Buttons below to execute Recovery (Abort or Rollback) on the lowest-cost victim P1, and confirm all remaining blocked processes finish!",
          hint: "Click 'Abort P1 (Cost 15)' or 'Preempt & Rollback P1' in P1's row.",
          successCheck: () => allUnblocked,
          successMessage: "System Recovered! Zero deadlocked cycles remain and all surviving processes completed execution!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
              <button
                disabled={!canDemonstrate}
                onClick={() => { runDetectionScan(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#2563eb",
                  color: "#ffffff", border: "2px solid #000000", borderRadius: 8,
                  padding: "0.5rem 1.1rem", fontSize: "13px", fontWeight: 900,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Scan" : "🔍 Run Wait-For Graph Detector"}
              </button>

              <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
                <span style={{ fontSize: "12px", fontWeight: 800 }}>Recovery Mode:</span>
                <button
                  onClick={() => setRecoveryAction("terminate_one")}
                  style={{
                    background: recoveryAction === "terminate_one" ? "#0f172a" : "#ffffff",
                    color: recoveryAction === "terminate_one" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000", borderRadius: 6, padding: "0.3rem 0.65rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer"
                  }}
                >
                  Process Termination
                </button>
                <button
                  onClick={() => setRecoveryAction("preempt")}
                  style={{
                    background: recoveryAction === "preempt" ? "#0f172a" : "#ffffff",
                    color: recoveryAction === "preempt" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000", borderRadius: 6, padding: "0.3rem 0.65rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer"
                  }}
                >
                  Resource Preemption
                </button>
                <button
                  onClick={resetDetector}
                  style={{ background: "#ffffff", border: "1.5px solid #000", borderRadius: 6, padding: "0.3rem 0.65rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer" }}
                >
                  ↺ Reset
                </button>
              </div>
            </div>

            {/* Process Wait-For Status Table */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.75rem" }}>
              {procs.map((p) => {
                const isDeadlocked = scanExecuted && p.status === "blocked";
                const isDone = p.status === "done";
                const isVictim = p.status === "aborted" || p.status === "rolled_back";
                return (
                  <div
                    key={p.id}
                    style={{
                      background: isDeadlocked ? "#fef2f2" : isDone ? "#f0fdf4" : isVictim ? "#fffbeb" : "#ffffff",
                      border: `2px solid ${isDeadlocked ? "#dc2626" : isDone ? "#16a34a" : "#000000"}`,
                      borderRadius: 10, padding: "0.85rem",
                      display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.45rem"
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                        <span style={{ fontWeight: 900, fontSize: "15px" }}>{p.id}</span>
                        <span style={{
                          fontSize: "10.5px", fontWeight: 900, padding: "2px 6px", borderRadius: 4,
                          background: isDeadlocked ? "#dc2626" : isDone ? "#16a34a" : isVictim ? "#d97706" : "#64748b",
                          color: "#ffffff"
                        }}>
                          {isDeadlocked ? "DEADLOCKED" : isDone ? "FINISHED ✓" : isVictim ? p.status.toUpperCase() : "PENDING"}
                        </span>
                      </div>
                      <div style={{ fontSize: "12px", color: "#334155" }}>Holds: <strong>{p.holding}</strong></div>
                      <div style={{ fontSize: "12px", color: "#dc2626" }}>Waits for: <strong>{p.requesting || "None"}</strong></div>
                      <div style={{ fontSize: "12px", color: "#475569" }}>Recovery Cost: <strong>{p.cost} units</strong></div>
                    </div>

                    {p.status === "blocked" && (
                      <button
                        disabled={!canDemonstrate || !scanExecuted}
                        onClick={() => recoverProcess(p.id, recoveryAction === "terminate_one" ? "abort" : "preempt")}
                        style={{
                          background: !canDemonstrate || !scanExecuted ? "#cbd5e1" : "#000000",
                          color: "#ffffff", border: "1.5px solid #000", borderRadius: 6,
                          padding: "0.4rem", fontSize: "11.5px", fontWeight: 800,
                          cursor: !canDemonstrate || !scanExecuted ? "not-allowed" : "pointer"
                        }}
                      >
                        {recoveryAction === "terminate_one" ? `💀 Abort ${p.id} (Cost ${p.cost})` : `⏮️ Preempt & Rollback ${p.id}`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Event Log */}
            <div style={{ background: "#0f172a", color: "#f8fafc", borderRadius: 8, padding: "0.6rem 0.85rem", fontFamily: "monospace", fontSize: "12px", maxHeight: 90, overflowY: "auto" }}>
              {log.map((l, i) => (
                <div key={i} style={{ color: i === 0 ? "#38bdf8" : "#94a3b8" }}>› {l}</div>
              ))}
            </div>
          </div>
        )}
      </StudentInquiryLab>

      {/* ── Recovery Trade-offs Summary ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000000", borderRadius: 12, padding: "1.1rem 1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h3 style={{ fontSize: "15px", fontWeight: 900, margin: "0 0 0.65rem 0" }}>
          ⚕️ Recovery Options &amp; The Starvation Caveat
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "0.75rem", fontSize: "13px" }}>
          <div style={{ background: "#fef2f2", border: "1.5px solid #000", borderRadius: 8, padding: "0.8rem" }}>
            <strong>1. Process Termination</strong>
            <ul style={{ margin: "0.4rem 0 0 1.1rem", padding: 0, lineHeight: 1.5 }}>
              <li><strong>Abort ALL deadlocked processes:</strong> Fast, guaranteed, but wastes massive prior computation.</li>
              <li><strong>Abort ONE at a time:</strong> Runs detection after each kill; chooses minimum-cost victim (priority, run time, resources held).</li>
            </ul>
          </div>
          <div style={{ background: "#fffbeb", border: "1.5px solid #000", borderRadius: 8, padding: "0.8rem" }}>
            <strong>2. Resource Preemption (3 Issues)</strong>
            <ul style={{ margin: "0.4rem 0 0 1.1rem", padding: 0, lineHeight: 1.5 }}>
              <li><strong>Selecting a Victim:</strong> Minimize cost &amp; disruption.</li>
              <li><strong>Rollback:</strong> Return preempted process to a saved safe checkpoint and restart.</li>
              <li><strong>Starvation Guard:</strong> Include # of rollbacks in the victim cost formula so the same process isn't picked forever!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
