import React, { useState } from "react";

const FONT = "'Lexend', sans-serif";

const QUESTIONS = [
  {
    q: "What is the primary goal of Virtual Memory in Operating Systems?",
    options: [
      "Force every running process to fit contiguously inside L2 CPU cache.",
      "Separate logical memory from physical RAM so only active pages need to be loaded, enabling programs larger than physical RAM.",
      "Eliminate the CPU MMU completely.",
      "Store all user variables directly inside GPU VRAM."
    ],
    correct: 1,
    explanation: "Virtual Memory decouples programmer logical space from physical RAM frames, allowing partial loading, shared libraries, and execution of binaries exceeding physical memory."
  },
  {
    q: "In Demand Paging, what happens IMMEDIATELY when the CPU accesses a legal page whose Valid-Invalid bit is set to 'i' (invalid)?",
    options: [
      "The process crashes permanently with a fatal Segmentation Fault.",
      "Hardware triggers a Page Fault Trap; the OS loads the missing page from Backing Store into a free frame, flips the bit to 'v', and restarts the instruction.",
      "The CPU skips the instruction and moves to the next line.",
      "The OS formats the swap partition."
    ],
    correct: 1,
    explanation: "A Page Fault for a valid logical page triggers OS intervention to fetch the page from disk, update the Page Table entry to valid ('v'), and restart the interrupted instruction."
  },
  {
    q: "How does Copy-on-Write (COW) dramatically speed up UNIX fork() calls?",
    options: [
      "It compiles the child process twice before starting.",
      "Parent and Child share identical physical frames marked Read-Only; a fresh physical frame copy is allocated ONLY for pages modified by a Write.",
      "It deletes all parent memory pages.",
      "It forces Parent and Child to run strictly sequentially without virtual memory."
    ],
    correct: 1,
    explanation: "COW avoids copying megabytes during fork(). Both processes read shared frames at zero cost until either writes to a page, triggering a private clone of ONLY that modified page."
  },
  {
    q: "What is Belady's Anomaly in Page Replacement?",
    options: [
      "Increasing the number of physical RAM frames can paradoxically INCREASE the number of Page Faults under FIFO replacement.",
      "LRU always produces more faults than FIFO.",
      "Optimal replacement uses a random coin toss.",
      "Copy-on-Write always uses 2× the RAM of eager copying."
    ],
    correct: 0,
    explanation: "FIFO is not a stack algorithm, so allocating more frames (e.g., 3 → 4 on 1,2,3,4,1,2,5,1,2,3,4,5) can increase faults from 9 to 10. OPT and LRU are immune to Belady's Anomaly."
  },
  {
    q: "Why does Equal Frame Allocation (giving every process m/n frames) often perform poorly compared to Proportional Allocation?",
    options: [
      "Tiny utility processes (like a 10 KB shell) waste idle frames while huge applications (like a 127 KB database) starve and page-fault heavily.",
      "Equal allocation disables TLB caching.",
      "Proportional allocation gives 100% of frames to the smallest process.",
      "Equal allocation forces pages onto tape drives."
    ],
    correct: 0,
    explanation: "Proportional Allocation weights frames by virtual process size (s_i / S × m), preventing large workloads from thrashing while small apps hold idle unused frames."
  },
  {
    q: "What defines Thrashing, and how does the Working-Set Model cure it?",
    options: [
      "CPU spins at 100% utilization with zero disk activity; cured by adding more processes.",
      "A process lacks enough frames for its active Working Set and spends more time paging than executing; cured by suspending excess processes until ∑WSSᵢ ≤ available RAM frames.",
      "Two processes share one read-only library; cured by rebooting.",
      "A dirty bit is left set to 0; cured by disabling interrupts."
    ],
    correct: 1,
    explanation: "Thrashing collapses CPU utilization when total Working Set demand exceeds physical frames. Suspending excess processes frees frames so active processes keep their entire Working Sets resident."
  }
];

export default function VirtualMemoryQuizInteractive() {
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
            <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>Chapter 9 Mastery Assessment: Virtual Memory</h2>
            <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 700 }}>
              Demand Paging, Copy-on-Write, Page Replacement, Frame Allocation &amp; Thrashing.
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
            <span style={{ color: "#7c3aed", marginRight: "0.4rem" }}>Q{currentIdx + 1}.</span>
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
                style={{ background: "#000", color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.6rem 1.4rem", fontSize: "14px", fontWeight: 900, cursor: "pointer", boxShadow: "3px 3px 0px #7c3aed" }}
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
            {percent >= 80 ? "Virtual Memory Master!" : "Keep Practicing!"}
          </h2>
          <div style={{ fontSize: "15px", color: "#64748b", marginBottom: "1.5rem" }}>
            You scored <strong>{score} / {QUESTIONS.length}</strong> ({percent}%)
          </div>
          <button
            onClick={handleRestart}
            style={{ background: "#000", color: "#fff", border: "2px solid #000", borderRadius: 8, padding: "0.75rem 1.75rem", fontSize: "14px", fontWeight: 900, cursor: "pointer", boxShadow: "3px 3px 0px #7c3aed" }}
          >
            🔄 Retake Quiz
          </button>
        </div>
      )}
    </div>
  );
}
