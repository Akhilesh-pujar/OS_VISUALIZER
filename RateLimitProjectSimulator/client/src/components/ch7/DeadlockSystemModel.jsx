import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

export default function DeadlockSystemModel() {
  // ── Simulator 1: Real-World Narrow Bridge Traffic Model ──
  // lanes: 3 positions on East side, 1 bridge slot, 3 positions on West side
  const [eastCarPos, setEastCarPos] = useState(0); // 0=waiting before bridge, 1=on bridge edge, 2=center locked
  const [westCarPos, setWestCarPos] = useState(0); // 0=waiting before bridge, 1=on bridge edge, 2=center locked
  const [bridgeMode, setBridgeMode] = useState("uncoordinated"); // "uncoordinated" | "signal_yield"
  const [bridgeLog, setBridgeLog] = useState([
    "Narrow 1-Lane Bridge initialized. Blue Car (P1) heads East; Red Car (P2) heads West."
  ]);

  const addBridgeLog = (msg) => setBridgeLog((p) => [msg, ...p.slice(0, 7)]);

  const stepGridlock = () => {
    setEastCarPos(1);
    setWestCarPos(1);
    addBridgeLog("🚗 Both Blue (P1) and Red (P2) enter the single-lane bridge simultaneously!");
    setTimeout(() => {
      setEastCarPos(2);
      setWestCarPos(2);
      addBridgeLog("🚨 HEAD-ON GRIDLOCK! P1 holds Left Half & requests Right Half; P2 holds Right Half & requests Left Half. Zero forward progress!");
    }, 500);
  };

  const resetBridge = () => {
    setEastCarPos(0);
    setWestCarPos(0);
    addBridgeLog("Bridge cleared. Both vehicles back at starting entrances.");
  };

  const crossSafely = () => {
    setEastCarPos(1);
    setWestCarPos(0);
    addBridgeLog("🚦 Protocol Active: Red (P2) yields. Blue (P1) acquires entire bridge.");
    setTimeout(() => {
      setEastCarPos(3);
      addBridgeLog("✅ Blue (P1) crossed & released bridge! Now Red (P2) proceeds safely.");
      setTimeout(() => {
        setWestCarPos(3);
        addBridgeLog("✅ Red (P2) crossed! Both processes terminated cleanly.");
      }, 650);
    }, 600);
  };

  // ── Simulator 2: OS System Model (Request -> Use -> Release) ──
  const [lifecycleStep, setLifecycleStep] = useState(0); // 0:Idle, 1:Request, 2:Use, 3:Release
  const [selectedMethod, setSelectedMethod] = useState("avoid");

  const isDeadlockedBridge = eastCarPos === 2 && westCarPos === 2;
  const bothCrossed = eastCarPos === 3 && westCarPos === 3;

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner ── */}
      <div style={{ background: "#fef2f2", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.4rem" }}>
          <span style={{ fontSize: "1.6rem" }}>🚧</span>
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>
              The Deadlock Problem &amp; OS System Model
            </h2>
            <div style={{ fontSize: "13px", color: "#991b1b", fontWeight: 700 }}>
              A set of blocked processes each holding a resource and waiting to acquire a resource held by another process in the set.
            </div>
          </div>
        </div>
        <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
          In an Operating System, resources are partitioned into <strong>resource types</strong> (R<sub>1</sub>, R<sub>2</sub>, …, R<sub>m</sub>) such as CPU cycles, files, mutex locks, and printers, each with W<sub>i</sub> identical instances.
          Every process follows the <strong>Request → Use → Release</strong> protocol. If processes hold allocated instances while blocked waiting for others, a deadlock freezes them forever.
        </p>
      </div>

      {/* ── Student-Driven Bridge Inquiry Lab ── */}
      <StudentInquiryLab
        title="The Single-Lane Bridge Deadlock Analogy"
        accentColor="#dc2626"
        askPrompt="Two cars approach a 1-lane narrow bridge from opposite directions (P1 needs Left→Right spaces; P2 needs Right→Left spaces). Both drivers enter the bridge without checking traffic signals. What happens?"
        predictOptions={[
          {
            id: "squeeze",
            label: "Both cars will squeeze past slowly with reduced throughput.",
            isCorrect: false,
            feedback: "A single-lane bridge has capacity = 1 (Mutual Exclusion)! Two cars cannot occupy the same lane space simultaneously."
          },
          {
            id: "gridlock",
            label: "Total Gridlock (Deadlock): Each car occupies half the bridge and blocks the other forever.",
            isCorrect: true,
            feedback: "Spot on! P1 holds the West half waiting for the East half; P2 holds the East half waiting for the West half. Neither can advance."
          },
          {
            id: "os_teleport",
            label: "The bridge naturally pushes both cars backward automatically.",
            isCorrect: false,
            feedback: "Unless an external recovery action (reversing / preemption) intervenes, normal forward driving rules keep both cars stuck."
          }
        ]}
        explainPrompt="Looking at the red deadlock banner in the simulation: WHY couldn't either car finish crossing once they met in the middle?"
        explainOptions={[
          {
            id: "speed",
            label: "Because Red Car entered 1 millisecond slower than Blue Car.",
            isCorrect: false,
            feedback: "Even if one starts slightly earlier, as long as both enter before releasing the bridge, they collide in the middle."
          },
          {
            id: "hold_wait",
            label: "Neither driver would release the lane space they already held (No Preemption + Hold & Wait) while requesting the space held by the other.",
            isCorrect: true,
            feedback: "Exactly! Deadlock occurs when resources are held exclusively and each competing process waits for a resource held by the other without yielding."
          },
          {
            id: "ram",
            label: "Because the backing bridge asphalt exceeded 100% CPU utilization.",
            isCorrect: false,
            feedback: "Actually, deadlocked processes consume 0% productive progress while staying blocked forever!"
          }
        ]}
        applyChallenge={{
          prompt: "Apply Fix: Reset the bridge, switch Mode to 'Coordinated Bridge Signal', and run 'Execute Safe Crossing' so both cars cross cleanly!",
          hint: "Click '↺ Reset Bridge', toggle 'Coordinated Signal', and press '🚦 Execute Safe Crossing'.",
          successCheck: () => bothCrossed && bridgeMode === "signal_yield",
          successMessage: "Bridge traffic cleared! By serializing access via traffic control (Deadlock Avoidance/Prevention), both P1 and P2 finished crossing!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <div style={{ fontWeight: 900, fontSize: "14px" }}>
                🌉 Narrow 1-Lane Bridge Simulator
              </div>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  onClick={() => { setBridgeMode("uncoordinated"); resetBridge(); }}
                  style={{
                    background: bridgeMode === "uncoordinated" ? "#dc2626" : "#ffffff",
                    color: bridgeMode === "uncoordinated" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000000", borderRadius: 6, padding: "0.3rem 0.7rem", fontSize: "12px", fontWeight: 800, cursor: "pointer"
                  }}
                >
                  Uncoordinated Entry
                </button>
                <button
                  onClick={() => { setBridgeMode("signal_yield"); resetBridge(); }}
                  style={{
                    background: bridgeMode === "signal_yield" ? "#16a34a" : "#ffffff",
                    color: bridgeMode === "signal_yield" ? "#ffffff" : "#000000",
                    border: "1.5px solid #000000", borderRadius: 6, padding: "0.3rem 0.7rem", fontSize: "12px", fontWeight: 800, cursor: "pointer"
                  }}
                >
                  Coordinated Signal
                </button>
              </div>
            </div>

            {/* Bridge Graphic */}
            <div style={{
              background: isDeadlockedBridge ? "#fef2f2" : bothCrossed ? "#f0fdf4" : "#e2e8f0",
              border: `2px solid ${isDeadlockedBridge ? "#dc2626" : bothCrossed ? "#16a34a" : "#000000"}`,
              borderRadius: 10, padding: "1.25rem 1rem", position: "relative", overflow: "hidden"
            }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr", alignItems: "center", gap: "0.5rem", textAlign: "center" }}>
                {/* West Bank */}
                <div style={{ background: "#bbf7d0", border: "1.5px solid #000", borderRadius: 8, padding: "0.6rem", fontSize: "12px", fontWeight: 800 }}>
                  <div>WEST BANK</div>
                  <div style={{ fontSize: "1.5rem", marginTop: "0.25rem" }}>
                    {eastCarPos === 0 ? "🚙 (P1)" : westCarPos === 3 ? "🚗 (P2 Done)" : "—"}
                  </div>
                </div>

                {/* Narrow 1-Lane Bridge Span */}
                <div style={{
                  background: "#475569", color: "#ffffff", border: "2px solid #000", borderRadius: 8,
                  padding: "0.8rem 0.5rem", display: "flex", justifyContent: "space-around", alignItems: "center", minHeight: 75
                }}>
                  <div style={{ fontSize: "1.4rem", transition: "all 0.3s" }}>
                    {eastCarPos === 1 ? "🚙 →" : eastCarPos === 2 ? "🚙🛑" : ""}
                  </div>
                  <div style={{ fontSize: "11px", fontWeight: 900, letterSpacing: "0.05em", color: isDeadlockedBridge ? "#fca5a5" : "#cbd5e1" }}>
                    {isDeadlockedBridge ? "💥 GRIDLOCKED!" : "1-LANE BRIDGE"}
                  </div>
                  <div style={{ fontSize: "1.4rem", transition: "all 0.3s" }}>
                    {westCarPos === 1 ? "← 🚗" : westCarPos === 2 ? "🛑🚗" : ""}
                  </div>
                </div>

                {/* East Bank */}
                <div style={{ background: "#bbf7d0", border: "1.5px solid #000", borderRadius: 8, padding: "0.6rem", fontSize: "12px", fontWeight: 800 }}>
                  <div>EAST BANK</div>
                  <div style={{ fontSize: "1.5rem", marginTop: "0.25rem" }}>
                    {westCarPos === 0 ? "🚗 (P2)" : eastCarPos === 3 ? "🚙 (P1 Done)" : "—"}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center" }}>
              {bridgeMode === "uncoordinated" ? (
                <button
                  disabled={!canDemonstrate || isDeadlockedBridge}
                  onClick={() => { stepGridlock(); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#94a3b8" : "#dc2626", color: "#ffffff",
                    border: "2px solid #000000", borderRadius: 8, padding: "0.5rem 1rem",
                    fontSize: "13px", fontWeight: 900, cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  {!canDemonstrate ? "🔒 Predict Above to Run" : "▶ Drive Both Cars Onto Bridge"}
                </button>
              ) : (
                <button
                  disabled={!canDemonstrate || bothCrossed}
                  onClick={() => { crossSafely(); markDemonstrated(); }}
                  style={{
                    background: !canDemonstrate ? "#94a3b8" : "#16a34a", color: "#ffffff",
                    border: "2px solid #000000", borderRadius: 8, padding: "0.5rem 1rem",
                    fontSize: "13px", fontWeight: 900, cursor: !canDemonstrate ? "not-allowed" : "pointer"
                  }}
                >
                  🚦 Execute Safe Crossing
                </button>
              )}

              <button
                onClick={resetBridge}
                style={{
                  background: "#ffffff", border: "2px solid #000000", borderRadius: 8,
                  padding: "0.5rem 0.9rem", fontSize: "13px", fontWeight: 800, cursor: "pointer"
                }}
              >
                ↺ Reset Bridge
              </button>
            </div>

            <div style={{ background: "#0f172a", color: "#f8fafc", borderRadius: 8, padding: "0.6rem 0.85rem", fontFamily: "monospace", fontSize: "12px", maxHeight: 90, overflowY: "auto" }}>
              {bridgeLog.map((l, i) => (
                <div key={i} style={{ color: i === 0 ? "#38bdf8" : "#94a3b8" }}>› {l}</div>
              ))}
            </div>
          </div>
        )}
      </StudentInquiryLab>

      {/* ── OS System Model: Request -> Use -> Release Interactive Stepper ── */}
      <div style={{ background: "#ffffff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <h3 style={{ fontSize: "16px", fontWeight: 900, margin: "0 0 0.75rem 0" }}>
          🔄 System Model: How a Process Uses Any OS Resource
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.75rem", marginBottom: "1rem" }}>
          {[
            { step: 1, title: "1. Request", code: "request(R_i)", desc: "Process calls open(), lock(), or allocate(). If resource is unavailable, OS puts process into a Waiting state." },
            { step: 2, title: "2. Use", code: "operate_on(R_i)", desc: "Process has exclusive/shared ownership: prints document, reads file, or executes Critical Section." },
            { step: 3, title: "3. Release", code: "release(R_i)", desc: "Process calls close() or unlock(). Kernel frees instance and wakes up any blocked process waiting on R_i." }
          ].map((item) => {
            const active = lifecycleStep === item.step;
            return (
              <div
                key={item.step}
                onClick={() => setLifecycleStep(item.step)}
                style={{
                  background: active ? "#eff6ff" : "#f8fafc",
                  border: active ? "2px solid #2563eb" : "1.5px solid #000000",
                  borderRadius: 10, padding: "0.85rem", cursor: "pointer",
                  boxShadow: active ? "3px 3px 0px #2563eb" : "none"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                  <span style={{ fontWeight: 900, fontSize: "14px" }}>{item.title}</span>
                  <code style={{ background: "#0f172a", color: "#38bdf8", padding: "2px 6px", borderRadius: 4, fontSize: "11px" }}>{item.code}</code>
                </div>
                <div style={{ fontSize: "12.5px", color: "#475569", lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            );
          })}
        </div>

        {/* Methods for Handling Deadlocks */}
        <h3 style={{ fontSize: "16px", fontWeight: 900, margin: "1rem 0 0.6rem 0" }}>
          🛡️ Three High-Level Strategies for Handling Deadlocks
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "0.75rem" }}>
          {[
            {
              id: "avoid",
              title: "1. Prevent or Avoid Never-Enter Protocol",
              badge: "Proactive",
              color: "#16a34a",
              bg: "#f0fdf4",
              desc: "Ensure the system NEVER enters a deadlocked state using either Prevention (break 1 of 4 Coffman conditions) or Avoidance (Banker's Algorithm inspects requests in advance)."
            },
            {
              id: "detect",
              title: "2. Allow, Detect & Recover",
              badge: "Reactive",
              color: "#d97706",
              bg: "#fffbeb",
              desc: "Let the system enter deadlocks freely, run a periodic cycle/matrix detection algorithm, and break deadlocks by killing processes or preempting resources."
            },
            {
              id: "ostrich",
              title: "3. Ignore Completely (Ostrich Algorithm)",
              badge: "Linux / Windows / macOS",
              color: "#6d28d9",
              bg: "#faf5ff",
              desc: "Pretend deadlocks never occur! Because prevention & avoidance carry high runtime overhead and kernel deadlocks are rare, most consumer OSes leave deadlock handling to application developers."
            }
          ].map((m) => (
            <div
              key={m.id}
              onClick={() => setSelectedMethod(m.id)}
              style={{
                background: selectedMethod === m.id ? m.bg : "#ffffff",
                border: selectedMethod === m.id ? `2px solid ${m.color}` : "1.5px solid #000000",
                borderRadius: 10, padding: "0.85rem", cursor: "pointer"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem", gap: "0.4rem" }}>
                <span style={{ fontWeight: 900, fontSize: "13.5px" }}>{m.title}</span>
                <span style={{ fontSize: "10px", fontWeight: 800, background: "#ffffff", border: "1px solid #000", padding: "1px 6px", borderRadius: 4, color: m.color }}>
                  {m.badge}
                </span>
              </div>
              <div style={{ fontSize: "12.5px", color: "#334155", lineHeight: 1.5 }}>{m.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
