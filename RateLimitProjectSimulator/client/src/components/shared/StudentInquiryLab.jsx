import React, { useState } from "react";

const DEFAULT_FONT = "'Lexend', sans-serif";

/**
 * StudentInquiryLab — Enforces the 5-step student-driven pedagogical pattern:
 *   1. ASK       — Poses a concrete, real-world/OS scenario question
 *   2. PREDICT   — Requires students to lock in their hypothesis before running
 *   3. DEMONSTRATE — Unlocks the interactive simulator / 3D / algorithm run
 *   4. EXPLAIN   — Prompts the student to reason *why* the behavior occurred
 *   5. APPLY     — Gives an interactive fix/challenge directly on the visualizer
 *
 * Props:
 * - title: string
 * - fontFamily?: string
 * - accentColor?: string
 * - askPrompt: string
 * - predictOptions: Array<{ id: string, label: string, isCorrect?: boolean, feedback?: string }>
 * - explainPrompt: string
 * - explainOptions: Array<{ id: string, label: string, isCorrect: boolean, feedback: string }>
 * - applyChallenge: { prompt: string, hint: string, successCheck?: () => boolean, successMessage?: string }
 * - children: ({ predictionLocked, userPrediction, hasDemonstrated, markDemonstrated, activePhase }) => ReactNode
 * - freeExploreAllowed?: boolean
 */
export default function StudentInquiryLab({
  title = "Guided Student Discovery Lab",
  fontFamily = DEFAULT_FONT,
  accentColor = "#2563eb",
  askPrompt,
  predictOptions = [],
  explainPrompt,
  explainOptions = [],
  applyChallenge,
  hideUntilPredict = false,
  children,
}) {
  // Phase index: 0=Ask/Predict, 1=Demonstrate, 2=Explain, 3=Apply
  const [selectedPred, setSelectedPred] = useState(null);
  const [predictionLocked, setPredictionLocked] = useState(false);
  const [hasDemonstrated, setHasDemonstrated] = useState(false);
  const [selectedExplain, setSelectedExplain] = useState(null);
  const [explainLocked, setExplainLocked] = useState(false);
  const [showApplyHint, setShowApplyHint] = useState(false);
  const [bypassMode, setBypassMode] = useState(false);

  const selectedPredObj = predictOptions.find((o) => o.id === selectedPred);
  const selectedExplainObj = explainOptions.find((o) => o.id === selectedExplain);

  const canDemonstrate = predictionLocked || bypassMode;
  const currentStep = !canDemonstrate
    ? 1 // Ask & Predict
    : !hasDemonstrated
    ? 2 // Demonstrate
    : !explainLocked
    ? 3 // Explain
    : 4; // Apply

  const PHASES = [
    { num: 1, name: "Ask & Predict", icon: "❓" },
    { num: 2, name: "Demonstrate", icon: "🎬" },
    { num: 3, name: "Explain Why", icon: "🧠" },
    { num: 4, name: "Apply & Fix", icon: "🛠️" },
  ];

  const markDemonstrated = () => {
    setHasDemonstrated(true);
  };

  const resetInquiry = () => {
    setSelectedPred(null);
    setPredictionLocked(false);
    setHasDemonstrated(false);
    setSelectedExplain(null);
    setExplainLocked(false);
    setShowApplyHint(false);
    setBypassMode(false);
  };

  const applySolved =
    applyChallenge?.successCheck && hasDemonstrated && explainLocked
      ? applyChallenge.successCheck()
      : false;

  return (
    <div
      style={{
        fontFamily,
        background: "#ffffff",
        border: "2px solid #000000",
        borderRadius: 14,
        padding: "1.1rem 1.25rem",
        boxShadow: "4px 4px 0px #000000",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      {/* ── Top 5-Stage Progress Ribbon ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          borderBottom: "1.5px solid #e2e8f0",
          paddingBottom: "0.75rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
          <span
            style={{
              background: accentColor,
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: 900,
              padding: "0.2rem 0.6rem",
              borderRadius: 6,
              border: "1.5px solid #000000",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Student-Driven Lab
          </span>
          <span style={{ fontWeight: 900, fontSize: "15px", color: "#000000" }}>
            {title}
          </span>
        </div>

        {/* Stepper Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
          {PHASES.map((ph) => {
            const isDone = ph.num < currentStep || (ph.num === 4 && applySolved);
            const isActive = ph.num === currentStep;
            return (
              <div
                key={ph.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  padding: "0.22rem 0.6rem",
                  borderRadius: 20,
                  fontSize: "11px",
                  fontWeight: 800,
                  border: isActive ? `2px solid ${accentColor}` : "1.5px solid #000000",
                  background: isDone ? "#dcfce7" : isActive ? "#eff6ff" : "#f8fafc",
                  color: isDone ? "#166534" : isActive ? "#1e3a8a" : "#64748b",
                }}
              >
                <span>{isDone ? "✓" : ph.icon}</span>
                <span>
                  {ph.num}. {ph.name}
                </span>
              </div>
            );
          })}
          <button
            onClick={resetInquiry}
            title="Restart Guided Inquiry"
            style={{
              background: "#ffffff",
              border: "1.5px solid #000000",
              borderRadius: 6,
              padding: "0.22rem 0.55rem",
              fontSize: "11px",
              fontWeight: 800,
              cursor: "pointer",
              marginLeft: "0.25rem",
            }}
          >
            ↺ Reset Lab
          </button>
        </div>
      </div>

      {/* ── PHASE 1 & 2: ASK → PREDICT ── */}
      <div
        style={{
          background: canDemonstrate ? "#f8fafc" : "#fffbeb",
          border: `2px solid ${canDemonstrate ? "#94a3b8" : "#d97706"}`,
          borderRadius: 10,
          padding: "0.95rem 1.1rem",
          transition: "all 0.2s ease",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.45rem",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          <div style={{ fontSize: "12px", fontWeight: 900, textTransform: "uppercase", color: "#92400e" }}>
            Step 1 &amp; 2 · Ask → Predict (Commit Before Running!)
          </div>
          {!canDemonstrate && (
            <button
              onClick={() => setBypassMode(true)}
              style={{
                background: "transparent",
                border: "none",
                fontSize: "11px",
                color: "#64748b",
                textDecoration: "underline",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Skip to Sandbox →
            </button>
          )}
        </div>

        <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          {askPrompt}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.55rem" }}>
          {predictOptions.map((opt) => {
            const isSel = selectedPred === opt.id;
            return (
              <button
                key={opt.id}
                disabled={predictionLocked}
                onClick={() => setSelectedPred(opt.id)}
                style={{
                  background: isSel ? "#0f172a" : "#ffffff",
                  color: isSel ? "#ffffff" : "#000000",
                  border: isSel ? `2px solid ${accentColor}` : "1.5px solid #000000",
                  borderRadius: 8,
                  padding: "0.55rem 0.75rem",
                  textAlign: "left",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: predictionLocked ? "default" : "pointer",
                  boxShadow: isSel ? `2px 2px 0px ${accentColor}` : "none",
                }}
              >
                {isSel ? "◉ " : "○ "}
                {opt.label}
              </button>
            );
          })}
        </div>

        {!predictionLocked && !bypassMode && (
          <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              disabled={!selectedPred}
              onClick={() => setPredictionLocked(true)}
              style={{
                background: selectedPred ? accentColor : "#cbd5e1",
                color: "#ffffff",
                border: "2px solid #000000",
                borderRadius: 8,
                padding: "0.45rem 1.1rem",
                fontSize: "13px",
                fontWeight: 900,
                cursor: selectedPred ? "pointer" : "not-allowed",
                boxShadow: selectedPred ? "2px 2px 0px #000000" : "none",
              }}
            >
              🔒 Lock Prediction &amp; Unlock Simulation ▶
            </button>
            {!selectedPred && (
              <span style={{ fontSize: "12px", color: "#92400e", fontWeight: 700 }}>
                Select an outcome above to test your hypothesis!
              </span>
            )}
          </div>
        )}

        {predictionLocked && selectedPredObj && (
          <div
            style={{
              marginTop: "0.65rem",
              fontSize: "12.5px",
              fontWeight: 700,
              padding: "0.5rem 0.75rem",
              borderRadius: 8,
              background: hasDemonstrated
                ? selectedPredObj.isCorrect
                  ? "#dcfce7"
                  : "#fee2e2"
                : "#eff6ff",
              border: "1.5px solid #000000",
              color: "#0f172a",
            }}
          >
            {!hasDemonstrated ? (
              <span>
                📝 Prediction locked: <em>"{selectedPredObj.label}"</em> — Now run the demonstration below to test it!
              </span>
            ) : (
              <span>
                {selectedPredObj.isCorrect ? "✅ Spot on!" : "❌ Interesting surprise!"} You predicted{" "}
                <em>"{selectedPredObj.label}"</em>.{" "}
                {selectedPredObj.feedback}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── PHASE 3: DEMONSTRATE (Interactive Visualizer Area) ── */}
      <div style={{ position: "relative" }}>
        {!canDemonstrate && (
          <div
            style={{
              background: "#f1f5f9",
              border: "2px dashed #64748b",
              borderRadius: 10,
              padding: "0.75rem 1rem",
              marginBottom: hideUntilPredict ? 0 : "0.75rem",
              textAlign: "center",
              color: "#475569",
              fontSize: "13px",
              fontWeight: 800,
            }}
          >
            🔒 Simulation Trigger Locked — Lock in your prediction above first to run the experiment!
          </div>
        )}

        {(!hideUntilPredict || canDemonstrate) && (
          <div>
            {typeof children === "function"
              ? children({
                  canDemonstrate,
                  predictionLocked,
                  userPrediction: selectedPred,
                  hasDemonstrated,
                  markDemonstrated,
                  activePhase: currentStep,
                })
              : children}
          </div>
        )}
      </div>

      {/* ── PHASE 4: EXPLAIN (Unlocks once student runs Demonstration) ── */}
      {canDemonstrate && hasDemonstrated && explainPrompt && (
        <div
          style={{
            background: explainLocked ? "#f0fdf4" : "#faf5ff",
            border: `2px solid ${explainLocked ? "#16a34a" : "#7c3aed"}`,
            borderRadius: 10,
            padding: "0.95rem 1.1rem",
          }}
        >
          <div style={{ fontSize: "12px", fontWeight: 900, textTransform: "uppercase", color: "#5b21b6", marginBottom: "0.4rem" }}>
            Step 4 · Explain Why (Connect Observation to Theory)
          </div>
          <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a", marginBottom: "0.75rem", lineHeight: 1.5 }}>
            {explainPrompt}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            {explainOptions.map((opt) => {
              const isSel = selectedExplain === opt.id;
              let bg = "#ffffff";
              let border = "1.5px solid #000000";
              if (explainLocked) {
                if (opt.isCorrect) {
                  bg = "#dcfce7";
                  border = "2px solid #16a34a";
                } else if (isSel) {
                  bg = "#fee2e2";
                  border = "2px solid #dc2626";
                }
              } else if (isSel) {
                bg = "#ede9fe";
                border = "2px solid #7c3aed";
              }

              return (
                <button
                  key={opt.id}
                  disabled={explainLocked}
                  onClick={() => {
                    setSelectedExplain(opt.id);
                    setExplainLocked(true);
                  }}
                  style={{
                    background: bg,
                    border,
                    borderRadius: 8,
                    padding: "0.55rem 0.8rem",
                    textAlign: "left",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: explainLocked ? "default" : "pointer",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {explainLocked && selectedExplainObj && (
            <div
              style={{
                marginTop: "0.75rem",
                background: "#ffffff",
                border: "1.5px solid #000000",
                borderRadius: 8,
                padding: "0.65rem 0.85rem",
                fontSize: "13px",
                lineHeight: 1.55,
              }}
            >
              <strong>{selectedExplainObj.isCorrect ? "✅ Correct Reasoning:" : "💡 Core Insight:"}</strong>{" "}
              {selectedExplainObj.feedback}
            </div>
          )}
        </div>
      )}

      {/* ── PHASE 5: APPLY (Unlocks after Explain) ── */}
      {canDemonstrate && hasDemonstrated && explainLocked && applyChallenge && (
        <div
          style={{
            background: applySolved ? "#dcfce7" : "#eff6ff",
            border: `2px solid ${applySolved ? "#16a34a" : "#2563eb"}`,
            borderRadius: 10,
            padding: "0.95rem 1.1rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ fontSize: "12px", fontWeight: 900, textTransform: "uppercase", color: "#1d4ed8" }}>
              Step 5 · Apply &amp; Experiment Directly in Simulator
            </div>
            {applyChallenge.hint && (
              <button
                onClick={() => setShowApplyHint((v) => !v)}
                style={{
                  background: "#ffffff",
                  border: "1px solid #000000",
                  borderRadius: 6,
                  padding: "0.2rem 0.55rem",
                  fontSize: "11px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {showApplyHint ? "Hide Hint" : "💡 Need a Hint?"}
              </button>
            )}
          </div>
          <div style={{ fontSize: "13.5px", fontWeight: 800, color: "#0f172a", lineHeight: 1.5 }}>
            {applyChallenge.prompt}
          </div>
          {showApplyHint && (
            <div style={{ marginTop: "0.45rem", fontSize: "12.5px", color: "#1e3a8a", background: "#dbeafe", padding: "0.45rem 0.7rem", borderRadius: 6, border: "1px solid #93c5fd" }}>
              <strong>Hint:</strong> {applyChallenge.hint}
            </div>
          )}
          {applySolved && applyChallenge.successMessage && (
            <div style={{ marginTop: "0.55rem", fontSize: "13px", fontWeight: 900, color: "#166534", background: "#ffffff", padding: "0.45rem 0.7rem", borderRadius: 6, border: "1.5px solid #16a34a" }}>
              🏆 {applyChallenge.successMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
