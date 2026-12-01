import React, { useState } from "react";
import StudentInquiryLab from "../shared/StudentInquiryLab.jsx";

const FONT = "'Lexend', sans-serif";

const INITIAL_PROCESSES = [
  { id: "P0", alloc: [0, 1, 0], max: [7, 5, 3] },
  { id: "P1", alloc: [2, 0, 0], max: [3, 2, 2] },
  { id: "P2", alloc: [3, 0, 2], max: [9, 0, 2] },
  { id: "P3", alloc: [2, 1, 1], max: [2, 2, 2] },
  { id: "P4", alloc: [0, 0, 2], max: [4, 3, 3] },
];
const TOTAL_RES = [10, 5, 7];

function computeAvailable(procs) {
  const sum = [0, 0, 0];
  procs.forEach((p) => {
    sum[0] += p.alloc[0];
    sum[1] += p.alloc[1];
    sum[2] += p.alloc[2];
  });
  return [TOTAL_RES[0] - sum[0], TOTAL_RES[1] - sum[1], TOTAL_RES[2] - sum[2]];
}

function runBankersSafety(procs, avail) {
  const work = [...avail];
  const finish = procs.map(() => false);
  const seq = [];
  const trace = [];

  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < procs.length; i++) {
      if (!finish[i]) {
        const need = procs[i].max.map((m, k) => m - procs[i].alloc[k]);
        if (need[0] <= work[0] && need[1] <= work[1] && need[2] <= work[2]) {
          trace.push(
            `✓ ${procs[i].id}: Need (${need.join(",")}) ≤ Work (${work.join(",")}) → Runs & releases Alloc (${procs[i].alloc.join(",")}). New Work = (${work.map((w, k) => w + procs[i].alloc[k]).join(",")})`
          );
          work[0] += procs[i].alloc[0];
          work[1] += procs[i].alloc[1];
          work[2] += procs[i].alloc[2];
          finish[i] = true;
          seq.push(procs[i].id);
          progress = true;
        }
      }
    }
  }

  const isSafe = finish.every(Boolean);
  if (!isSafe) {
    const stuck = procs.filter((_, i) => !finish[i]).map((p) => p.id).join(", ");
    trace.push(`🚨 STUCK at Work = (${work.join(",")})! Remaining [${stuck}] cannot meet Need ≤ Work → UNSAFE STATE!`);
  }
  return { isSafe, seq, trace };
}

export default function DeadlockAvoidance() {
  const [procs, setProcs] = useState(INITIAL_PROCESSES);
  const [reqPid, setReqPid] = useState("P0");
  const [reqVec, setReqVec] = useState([0, 3, 0]);
  const [safetyReport, setSafetyReport] = useState(null);
  const [testedSafeGrant, setTestedSafeGrant] = useState(false);

  const available = computeAvailable(procs);

  const testResourceRequest = (customPid = reqPid, customVec = reqVec) => {
    const idx = procs.findIndex((p) => p.id === customPid);
    const proc = procs[idx];
    const need = proc.max.map((m, k) => m - proc.alloc[k]);

    // Check Request <= Need
    if (customVec.some((v, k) => v > need[k])) {
      setSafetyReport({
        granted: false,
        status: "ERROR_NEED",
        msg: `❌ Rejected: Request (${customVec.join(",")}) exceeds ${proc.id}'s claimed Need (${need.join(",")})!`,
        trace: []
      });
      return;
    }

    // Check Request <= Available
    if (customVec.some((v, k) => v > available[k])) {
      setSafetyReport({
        granted: false,
        status: "WAIT_AVAIL",
        msg: `⏳ ${proc.id} must WAIT: Request (${customVec.join(",")}) exceeds currently Available (${available.join(",")}).`,
        trace: []
      });
      return;
    }

    // Tentatively allocate
    const trialProcs = procs.map((p, i) =>
      i === idx
        ? { ...p, alloc: p.alloc.map((a, k) => a + customVec[k]) }
        : p
    );
    const trialAvail = computeAvailable(trialProcs);
    const result = runBankersSafety(trialProcs, trialAvail);

    if (result.isSafe) {
      setProcs(trialProcs);
      if (customPid === "P1" && customVec[0] === 1 && customVec[2] === 2) {
        setTestedSafeGrant(true);
      }
      setSafetyReport({
        granted: true,
        status: "SAFE",
        msg: `✅ SAFE STATE! Request (${customVec.join(",")}) GRANTED to ${proc.id}. Safe Sequence: <${result.seq.join(", ")}>`,
        trace: result.trace
      });
    } else {
      setSafetyReport({
        granted: false,
        status: "UNSAFE",
        msg: `🛑 UNSAFE STATE DETECTED! Request (${customVec.join(",")}) DENIED to ${proc.id} — granting it would leave Available = (${trialAvail.join(",")}) with NO safe sequence!`,
        trace: result.trace
      });
    }
  };

  const resetBanker = () => {
    setProcs(INITIAL_PROCESSES);
    setReqPid("P0");
    setReqVec([0, 3, 0]);
    setSafetyReport(null);
    setTestedSafeGrant(false);
  };

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1200, margin: "0 auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Banner + Safe/Unsafe Concept ── */}
      <div style={{ background: "#f0fdf4", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem", boxShadow: "3px 3px 0px #000000" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "1rem", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 900, margin: "0 0 0.4rem 0" }}>
              🏦 Deadlock Avoidance: Safe States &amp; Dijkstra's Banker's Algorithm
            </h2>
            <p style={{ fontSize: "13.5px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
              Deadlock Avoidance requires processes to declare their <strong>Maximum (Max)</strong> resource claim in advance.
              Before granting any request, the OS simulates the allocation and executes the <strong>Safety Algorithm</strong>:
              is there at least one order &lt;P<sub>i1</sub>, P<sub>i2</sub>, …, P<sub>in</sub>&gt; where every process can still obtain its remaining <code>Need = Max − Allocation</code>?
              If <strong>NO</strong>, the state is <strong>Unsafe</strong> and the request is deferred!
            </p>
          </div>

          {/* Safe vs Unsafe Concentric Diagram */}
          <div style={{ background: "#ffffff", border: "1.5px solid #000000", borderRadius: 10, padding: "0.75rem", textAlign: "center" }}>
            <div style={{ background: "#fee2e2", border: "1.5px solid #dc2626", borderRadius: 8, padding: "0.45rem", fontSize: "11px", fontWeight: 900, color: "#991b1b" }}>
              UNSAFE REGION (May enter Deadlock!)
              <div style={{ background: "#dc2626", color: "#fff", borderRadius: 6, padding: "0.25rem", marginTop: "0.3rem", fontSize: "10.5px" }}>
                💀 DEADLOCKED STATES
              </div>
            </div>
            <div style={{ background: "#dcfce7", border: "1.5px solid #16a34a", borderRadius: 8, padding: "0.45rem", marginTop: "0.35rem", fontSize: "11px", fontWeight: 900, color: "#166534" }}>
              SAFE REGION (Guaranteed 0 Deadlocks!)
            </div>
          </div>
        </div>
      </div>

      {/* ── Student-Driven Banker's Discovery Lab ── */}
      <StudentInquiryLab
        title="Banker's Algorithm Safety Testbench"
        accentColor="#16a34a"
        askPrompt="Look at the initial table below: Available Resources = (A:3, B:3, C:2). Suppose P0 requests (0, 3, 0). Since (0, 3, 0) ≤ Available (3, 3, 2), we COULD physically hand those B resources to P0 right now. Should the Banker GRANT P0's request?"
        predictOptions={[
          {
            id: "grant_yes",
            label: "Yes! Since Available has B=3, granting (0, 3, 0) is completely safe.",
            isCorrect: false,
            feedback: "Look closer! Leaving Available = (3, 0, 2) means B becomes 0 — and EVERY waiting process except P2 needs B ≥ 1, while P2 needs A=6 > 3!"
          },
          {
            id: "deny_unsafe",
            label: "No! Granting (0, 3, 0) leaves Available = (3, 0, 2), trapping all 5 processes in an UNSAFE state.",
            isCorrect: true,
            feedback: "Sharp eye! That is the whole brilliance of Banker's Algorithm — even though resources exist right now, lending them breaks the safety net!"
          }
        ]}
        explainPrompt="After running the Safety Algorithm on P0's (0, 3, 0) request: WHY is an 'Unsafe State' NOT identical to a 'Deadlock', yet still rejected by Banker's Algorithm?"
        explainOptions={[
          {
            id: "risk",
            label: "In an unsafe state, processes aren't stuck YET (P0 might release early without requesting Max), BUT if all processes request up to their declared Max, the OS cannot prevent deadlock.",
            isCorrect: true,
            feedback: "Spot on! Unsafe means 'no guaranteed escape route if worst-case Max requests occur'. Deadlock Avoidance conservatively refuses to cross into the unsafe zone."
          },
          {
            id: "same",
            label: "Unsafe and Deadlock mean the exact same thing: zero instructions can execute immediately.",
            isCorrect: false,
            feedback: "Processes in an unsafe state can still run briefly until they actually ask for the missing resources."
          }
        ]}
        applyChallenge={{
          prompt: "Apply Banker's Algorithm: Click '↺ Reset Matrix', then test Preset Request 'P1 requests (1, 0, 2)' and prove that it IS Safe (and observe the resulting Safe Sequence!).",
          hint: "Click '↺ Reset', select Preset 'P1 → (1, 0, 2)', and click '🔍 Run Banker's Safety Check'.",
          successCheck: () => testedSafeGrant,
          successMessage: "Verified! Granting P1 (1, 0, 2) leaves Available=(2,3,0), allowing safe completion sequence <P1, P3, P4, P0, P2>!"
        }}
      >
        {({ canDemonstrate, markDemonstrated }) => (
          <div style={{ background: "#f8fafc", border: "1.5px solid #000000", borderRadius: 10, padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Top Available Display */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <span style={{ fontWeight: 900, fontSize: "14px" }}>Current Available Vector:</span>
                {["A", "B", "C"].map((r, k) => (
                  <span key={r} style={{ background: "#0f172a", color: "#38bdf8", padding: "0.3rem 0.7rem", borderRadius: 6, fontWeight: 900, fontSize: "13px" }}>
                    {r} = {available[k]}
                  </span>
                ))}
              </div>

              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                <button
                  onClick={() => { setReqPid("P0"); setReqVec([0, 3, 0]); }}
                  style={{ background: "#fef2f2", border: "1.5px solid #dc2626", borderRadius: 6, padding: "0.3rem 0.65rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer" }}
                >
                  Preset: P0 → (0,3,0)
                </button>
                <button
                  onClick={() => { setReqPid("P1"); setReqVec([1, 0, 2]); }}
                  style={{ background: "#f0fdf4", border: "1.5px solid #16a34a", borderRadius: 6, padding: "0.3rem 0.65rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer" }}
                >
                  Preset: P1 → (1,0,2)
                </button>
                <button
                  onClick={resetBanker}
                  style={{ background: "#ffffff", border: "1.5px solid #000", borderRadius: 6, padding: "0.3rem 0.65rem", fontSize: "11.5px", fontWeight: 800, cursor: "pointer" }}
                >
                  ↺ Reset Matrix
                </button>
              </div>
            </div>

            {/* Matrix Table */}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", background: "#ffffff", border: "2px solid #000000", fontSize: "13px", textAlign: "center" }}>
                <thead>
                  <tr style={{ background: "#0f172a", color: "#ffffff" }}>
                    <th style={{ padding: "0.5rem", border: "1px solid #334155" }}>Process</th>
                    <th style={{ padding: "0.5rem", border: "1px solid #334155" }}>Allocation (A B C)</th>
                    <th style={{ padding: "0.5rem", border: "1px solid #334155" }}>Max (A B C)</th>
                    <th style={{ padding: "0.5rem", border: "1px solid #334155", color: "#fde047" }}>Need = Max − Alloc</th>
                  </tr>
                </thead>
                <tbody>
                  {procs.map((p) => {
                    const need = p.max.map((m, k) => m - p.alloc[k]);
                    const isSelected = reqPid === p.id;
                    return (
                      <tr key={p.id} style={{ background: isSelected ? "#eff6ff" : "#ffffff", fontWeight: isSelected ? 800 : 500 }}>
                        <td style={{ padding: "0.45rem", border: "1px solid #cbd5e1", fontWeight: 900 }}>{p.id}</td>
                        <td style={{ padding: "0.45rem", border: "1px solid #cbd5e1", fontFamily: "monospace" }}>{p.alloc.join("   ")}</td>
                        <td style={{ padding: "0.45rem", border: "1px solid #cbd5e1", fontFamily: "monospace" }}>{p.max.join("   ")}</td>
                        <td style={{ padding: "0.45rem", border: "1px solid #cbd5e1", fontFamily: "monospace", fontWeight: 900, color: "#1d4ed8" }}>{need.join("   ")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Custom Request Builder */}
            <div style={{ background: "#ffffff", border: "1.5px solid #000000", borderRadius: 8, padding: "0.85rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span style={{ fontWeight: 800, fontSize: "13px" }}>Incoming Request:</span>
                <select
                  value={reqPid}
                  onChange={(e) => setReqPid(e.target.value)}
                  style={{ border: "1.5px solid #000", borderRadius: 6, padding: "0.3rem 0.5rem", fontWeight: 800 }}
                >
                  {procs.map((p) => (
                    <option key={p.id} value={p.id}>{p.id}</option>
                  ))}
                </select>
                {["A", "B", "C"].map((lbl, idx) => (
                  <label key={lbl} style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "12.5px", fontWeight: 800 }}>
                    {lbl}:
                    <input
                      type="number"
                      min={0}
                      max={9}
                      value={reqVec[idx]}
                      onChange={(e) => {
                        const v = Math.max(0, Math.min(9, Number(e.target.value) || 0));
                        setReqVec((prev) => prev.map((x, k) => (k === idx ? v : x)));
                      }}
                      style={{ width: 44, border: "1.5px solid #000", borderRadius: 4, padding: "0.25rem", textAlign: "center", fontWeight: 800 }}
                    />
                  </label>
                ))}
              </div>

              <button
                disabled={!canDemonstrate}
                onClick={() => { testResourceRequest(); markDemonstrated(); }}
                style={{
                  background: !canDemonstrate ? "#94a3b8" : "#000000",
                  color: "#ffffff",
                  border: "2px solid #000000", borderRadius: 8,
                  padding: "0.5rem 1.1rem", fontSize: "13px", fontWeight: 900,
                  cursor: !canDemonstrate ? "not-allowed" : "pointer",
                  boxShadow: canDemonstrate ? "2px 2px 0px #16a34a" : "none"
                }}
              >
                {!canDemonstrate ? "🔒 Predict Above to Run" : "🔍 Run Banker's Safety Check"}
              </button>
            </div>

            {/* Safety Report & Trace */}
            {safetyReport && (
              <div style={{
                background: safetyReport.granted ? "#dcfce7" : "#fee2e2",
                border: `2px solid ${safetyReport.granted ? "#16a34a" : "#dc2626"}`,
                borderRadius: 10, padding: "0.85rem 1rem"
              }}>
                <div style={{ fontWeight: 900, fontSize: "13.5px", marginBottom: safetyReport.trace.length ? "0.5rem" : 0 }}>
                  {safetyReport.msg}
                </div>
                {safetyReport.trace.length > 0 && (
                  <div style={{ background: "#0f172a", color: "#f8fafc", borderRadius: 6, padding: "0.6rem 0.8rem", fontFamily: "monospace", fontSize: "11.5px", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                    {safetyReport.trace.map((line, i) => (
                      <div key={i} style={{ color: line.startsWith("🚨") ? "#fca5a5" : "#86efac" }}>{line}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </StudentInquiryLab>
    </div>
  );
}
