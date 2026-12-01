import React, { useState } from "react";

const FONT = "'Lexend', sans-serif";

const QUESTIONS = [
  {
    q: "Which four Coffman conditions must hold SIMULTANEOUSLY for a deadlock to occur?",
    options: [
      "Mutual Exclusion, Starvation, Swapping, Circular Wait",
      "Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait",
      "Hold and Wait, Priority Inversion, Preemption, Paging",
      "Circular Wait, Fragmentation, Bus Locking, Thrashing"
    ],
    correct: 1,
    explanation: "Deadlock arises if and only if Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait all hold simultaneously."
  },
  {
    q: "Suppose a Resource-Allocation Graph has a cycle, and EVERY resource type has multiple instances (e.g., 2 printers, 3 tape drives). What can we conclude?",
    options: [
      "The system is strictly guaranteed to be deadlocked.",
      "The system is guaranteed to be deadlock-free.",
      "A deadlock MAY exist, but is NOT guaranteed (a cycle is necessary, not sufficient).",
      "The CPU scheduler has crashed."
    ],
    correct: 2,
    explanation: "A cycle is sufficient for deadlock ONLY when every resource in the cycle has 1 instance. With multiple instances, another process outside the cycle might release a free instance and unblock everyone."
  },
  {
    q: "Which Deadlock Prevention technique breaks the Circular Wait condition cleanly in OS kernels?",
    options: [
      "Using the Ostrich Algorithm (ignoring locks completely).",
      "Imposing a strict total integer ordering F(R) on all resource types and requiring requests in strictly increasing order.",
      "Making printers shareable by two jobs at the exact same millisecond.",
      "Never using Mutex locks anywhere."
    ],
    correct: 1,
    explanation: "Requesting resources strictly in increasing order F(R) makes forming a closed wait loop mathematically impossible."
  },
  {
    q: "In Dijkstra's Banker's Algorithm, how is the 'Need' matrix calculated for process Pi?",
    options: [
      "Need[i] = Allocation[i] + Available",
      "Need[i] = Max[i] − Allocation[i]",
      "Need[i] = Total − Max[i]",
      "Need[i] = Allocation[i] − Max[i]"
    ],
    correct: 1,
    explanation: "Need[i] represents the remaining resources Pi might still request to complete its task: Max[i] − Allocation[i]."
  },
  {
    q: "What is the exact relationship between an UNSAFE state and a DEADLOCKED state?",
    options: [
      "Every Unsafe state is already a Deadlock.",
      "Every Deadlocked state is Unsafe, but not every Unsafe state guarantees a Deadlock.",
      "A Safe state can occasionally enter Deadlock without any bug.",
      "Unsafe states only exist in single-core processors."
    ],
    correct: 1,
    explanation: "Deadlocks are a subset of Unsafe states. An Unsafe state simply means the OS cannot prevent deadlock if processes demand their worst-case maximum claims."
  },
  {
    q: "When recovering from deadlock via Resource Preemption, how do Operating Systems prevent a chosen victim from starving indefinitely?",
    options: [
      "Include the number of prior rollbacks in the victim selection cost metric.",
      "Delete the process executable from disk.",
      "Disable the Wait-For Graph permanently.",
      "Always abort the process with the highest PID."
    ],
    correct: 0,
    explanation: "Adding rollback count to the victim cost factor guarantees a process cannot be repeatedly chosen as the victim forever."
  }
];

export default function DeadlockQuizInteractive() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleSelect = (idx) => {
    if (showAnswer) return;
    setSelectedOpt(idx);
    setShowAnswer(true);
    if (idx === QUESTIONS[currentIdx].correct) {
      setScore((p) => p + 1);
    }
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setShowAnswer(false);
    if (currentIdx + 1 < QUESTIONS.length) setCurrentIdx((p) => p + 1);
    else setQuizFinished(true);
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setShowAnswer(false);
    setQuizFinished(false);
  };

  const q = QUESTIONS[currentIdx];
  const percent = Math.round((score / QUESTIONS.length) * 100);

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 900, margin: "0 auto", padding: "1rem" }}>
      <div style={{
        background: "#ffffff", border: "2px solid #000000", borderRadius: 12,
        padding: "1.25rem 1.5rem", marginBottom: "1.5rem", boxShadow: "3px 3px 0px #000000",
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "2rem" }}>🎓</span>
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>Chapter 7 Mastery Assessment: Deadlocks</h2>
            <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 700 }}>
              Coffman Conditions, RAG Cycles, Banker's Safety, Detection &amp; Recovery.
            </div>
          </div>
        </div>
        <div style={{ background: "#f8fafc", border: "1.5px solid #000", borderRadius: 8, padding: "0.4rem 0.8rem", fontSize: "13px", fontWeight: 800 }}>
          Question {currentIdx + 1} of {QUESTIONS.length}
        </div>
      </div>

      {!quizFinished ? (
        <div style={{ background: "#ffffff", border: "2px solid #000", borderRadius: 14, padding: "1.5rem", boxShadow: "4px 4px 0px #000" }}>
          <div style={{ fontSize: "16px", fontWeight: 900, marginBottom: "1.25rem", lineHeight: 1.5 }}>
            <span style={{ color: "#dc2626", marginRight: "0.4rem" }}>Q{currentIdx + 1}.</span>
            {q.q}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
            {q.options.map((opt, oIdx) => {
              const isSelected = selectedOpt === oIdx;
              const isCorrect = oIdx === q.correct;
              let bg = "#ffffff";
              let border = "1.5px solid #000000";
              let textColor = "#000000";
              if (showAnswer) {
                if (isCorrect) { bg = "#dcfce7"; border = "2px solid #16a34a"; textColor = "#166534"; }
                else if (isSelected) { bg = "#fee2e2"; border = "2px solid #dc2626"; textColor = "#991b1b"; }
              }
              return (
                <button
                  key={oIdx}
                  onClick={() => handleSelect(oIdx)}
                  disabled={showAnswer}
                  style={{
                    background: bg, border, borderRadius: 10, padding: "0.85rem 1.1rem", textAlign: "left",
                    cursor: showAnswer ? "default" : "pointer", fontSize: "14px", fontWeight: 700, color: textColor,
                    display: "flex", alignItems: "center", gap: "0.75rem"
                  }}
                >
                  <span style={{
                    width: 26, height: 26, borderRadius: "50%", border: "1.5px solid #000",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 900,
                    background: isSelected ? "#000" : "#fff", color: isSelected ? "#fff" : "#000", flexShrink: 0
                  }}>
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span style={{ flex: 1 }}>{opt}</span>
                  {showAnswer && isCorrect && <span>✅</span>}
                  {showAnswer && isSelected && !isCorrect && <span>❌</span>}
                </button>
              );
            })}
          </div>

          {showAnswer && (
            <div style={{ background: "#eff6ff", border: "1.5px solid #2563eb", borderRadius: 10, padding: "1rem", marginBottom: "1.25rem", fontSize: "13px", lineHeight: 1.6, color: "#1e3a8a" }}>
              <strong>💡 Explanation:</strong> {q.explanation}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: "13px", fontWeight: 800, color: "#64748b" }}>
              Score: {score} / {currentIdx + (showAnswer ? 1 : 0)}
            </div>
            {showAnswer && (
              <button
                onClick={handleNext}
                style={{ background: "#000", color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.6rem 1.4rem", fontSize: "14px", fontWeight: 900, cursor: "pointer", boxShadow: "3px 3px 0px #dc2626" }}
              >
                {currentIdx + 1 < QUESTIONS.length ? "Next Question →" : "View Final Score 🏆"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div style={{ background: "#fff", border: "2px solid #000", borderRadius: 14, padding: "2rem", textAlign: "center", boxShadow: "4px 4px 0px #000" }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>{percent >= 80 ? "🏆" : "📚"}</div>
          <h2 style={{ fontSize: "22px", fontWeight: 900, margin: "0 0 0.5rem 0" }}>
            {percent >= 80 ? "Deadlock Strategist!" : "Keep Practicing!"}
          </h2>
          <div style={{ fontSize: "15px", color: "#64748b", marginBottom: "1.5rem" }}>
            You scored <strong>{score} / {QUESTIONS.length}</strong> ({percent}%)
          </div>
          <button
            onClick={handleRestart}
            style={{ background: "#000", color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.75rem 1.75rem", fontSize: "14px", fontWeight: 900, cursor: "pointer", boxShadow: "3px 3px 0px #dc2626" }}
          >
            🔄 Retake Quiz
          </button>
        </div>
      )}
    </div>
  );
}
