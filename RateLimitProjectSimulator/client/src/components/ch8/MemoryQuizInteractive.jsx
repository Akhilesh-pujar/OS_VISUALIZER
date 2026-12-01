import React, { useState } from "react";

const FONT = "'Lexend', sans-serif";

const QUESTIONS = [
  {
    q: "A process has Base Register = 250,000 and Limit Register = 40,000. What happens if the CPU issues Logical Address = 42,000?",
    options: [
      "It translates to Physical Address 292,000.",
      "Hardware traps to the OS with an Addressing Error because 42,000 ≥ Limit (40,000).",
      "The MMU waits until RAM swaps the process back from disk.",
      "It resets the Base Register to 0."
    ],
    correct: 1,
    explanation: "The MMU verifies 0 ≤ Logical Address < Limit BEFORE adding Base. Since 42,000 ≥ 40,000, hardware prevents out-of-bounds access via an OS trap."
  },
  {
    q: "Which dynamic contiguous allocation algorithm allocates the smallest free hole that is large enough, and why can External Fragmentation still happen?",
    options: [
      "First-Fit; memory can only be allocated in 4 KB pages.",
      "Best-Fit; scattered unallocated leftover holes between allocated processes are too small individually to fit a large contiguous request.",
      "Worst-Fit; it causes internal fragmentation inside swap files.",
      "Round-Robin Fit; processes swap out every 10 ms."
    ],
    correct: 1,
    explanation: "Best-Fit selects the smallest hole ≥ requested size, often leaving tiny unusable leftover holes scattered across RAM (External Fragmentation)."
  },
  {
    q: "How does Paging eliminate External Fragmentation completely?",
    options: [
      "By periodically copying all processes into one contiguous block via Compaction.",
      "By breaking Physical RAM into fixed-size Frames and allowing a process's Pages to reside in ANY non-contiguous free frames.",
      "By keeping the entire process inside CPU registers.",
      "By doubling the Limit Register size."
    ],
    correct: 1,
    explanation: "Because any free physical frame can be assigned to any process page, zero space between frames is wasted on contiguity constraints!"
  },
  {
    q: "Suppose TLB lookup takes 10 ns, main memory takes 100 ns, and the TLB Hit Ratio α is 90%. What is the Effective Access Time (EAT)?",
    options: [
      "100 ns",
      "110 ns",
      "120 ns",
      "210 ns"
    ],
    correct: 2,
    explanation: "EAT = 0.90 × (10 + 100) + 0.10 × (10 + 2×100) = 0.90 × 110 + 0.10 × 210 = 99 + 21 = 120 ns!"
  },
  {
    q: "Which Page Table structure allocates exactly ONE global table for the entire computer system sized strictly to the number of Physical RAM frames?",
    options: [
      "Two-Level Hierarchical Page Table",
      "Clustered Hashed Page Table",
      "Inverted Page Table",
      "Segment Table"
    ],
    correct: 2,
    explanation: "An Inverted Page Table contains one entry per physical frame storing <PID, Page#>, cutting page-table memory usage drastically regardless of how many processes run."
  },
  {
    q: "In Segmentation, what does the hardware Segment Table check for logical address <s, d>?",
    options: [
      "Checks whether d < Limit[s], then computes Physical Address = Base[s] + d.",
      "Hashes s to find a linked list of free pages.",
      "Swaps segment s out to backing store automatically.",
      "Checks whether s < Base[d]."
    ],
    correct: 0,
    explanation: "Segment s indexes the Segment Table to fetch (Limit, Base). Offset d must be strictly less than Limit; otherwise hardware raises a Segmentation Fault."
  }
];

export default function MemoryQuizInteractive() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleSelect = (idx) => {
    if (showAnswer) return;
    setSelectedOpt(idx);
    setShowAnswer(true);
    if (idx === QUESTIONS[currentIdx].correct) setScore((p) => p + 1);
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
            <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>Chapter 8 Mastery Assessment: Main Memory Management</h2>
            <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 700 }}>
              MMU Relocation, Contiguous Allocation, Paging, TLB EAT, Inverted Tables &amp; Segmentation.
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
            <span style={{ color: "#0891b2", marginRight: "0.4rem" }}>Q{currentIdx + 1}.</span>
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
                style={{ background: "#000", color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.6rem 1.4rem", fontSize: "14px", fontWeight: 900, cursor: "pointer", boxShadow: "3px 3px 0px #0891b2" }}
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
            {percent >= 80 ? "Memory Architecture Architect!" : "Keep Practicing!"}
          </h2>
          <div style={{ fontSize: "15px", color: "#64748b", marginBottom: "1.5rem" }}>
            You scored <strong>{score} / {QUESTIONS.length}</strong> ({percent}%)
          </div>
          <button
            onClick={handleRestart}
            style={{ background: "#000", color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.75rem 1.75rem", fontSize: "14px", fontWeight: 900, cursor: "pointer", boxShadow: "3px 3px 0px #0891b2" }}
          >
            🔄 Retake Quiz
          </button>
        </div>
      )}
    </div>
  );
}
