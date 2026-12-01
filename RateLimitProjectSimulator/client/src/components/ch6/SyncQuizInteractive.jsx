import React, { useState } from "react";

const FONT = "'Lexend', sans-serif";

const QUESTIONS = [
  {
    q: "Which of the following is NOT one of the three golden requirements for a solution to the Critical-Section Problem?",
    options: [
      "Mutual Exclusion (At most one process in CS at a time)",
      "Progress (Processes in remainder cannot block others from entering)",
      "Bounded Waiting (A bound exists on turns before a waiting process enters)",
      "Dynamic Priority Scheduling (Higher CPU priority must always preempt locks)"
    ],
    correct: 3,
    explanation: "The three golden criteria established by Edsger Dijkstra and Peter Denning are Mutual Exclusion, Progress, and Bounded Waiting. Dynamic Priority is a CPU scheduling policy, not a correctness criterion for critical sections."
  },
  {
    q: "Why does Peterson's Solution fail on modern multi-core Intel, AMD, and ARM processors?",
    options: [
      "Because Peterson's solution only supports processes written in Pascal.",
      "Modern out-of-order processors and optimizing compilers reorder independent read/write instructions without memory fences.",
      "Because shared boolean arrays cannot exceed 1 element in hardware.",
      "Because Peterson's algorithm requires a hardware GPU rasterizer."
    ],
    correct: 1,
    explanation: "To maximize superscalar performance, modern CPUs and compilers reorder instructions (e.g. reading flag[j] before writing flag[i]=true). Without explicit memory barrier instructions (MFENCE/DMB), Peterson's solution loses mutual exclusion."
  },
  {
    q: "What makes hardware instructions like test_and_set() and compare_and_swap() (CAS) atomic?",
    options: [
      "They run at a higher clock frequency than arithmetic instructions.",
      "The CPU memory controller asserts a bus lock (LOCK#) or cache coherence lock, making the read-modify-write indivisible in one cycle.",
      "They duplicate the process address space into ROM.",
      "They disable keyboard and mouse interrupts."
    ],
    correct: 1,
    explanation: "Hardware atomicity means the instruction executes as a single, uninterrupted unit of work at the silicon level. The memory bus or cache line is locked so no other CPU core can read or alter the memory location midway through the operation."
  },
  {
    q: "How does a Block/Wakeup Semaphore differ fundamentally from a Spinlock (Busy-Waiting Semaphore)?",
    options: [
      "Spinlocks never consume CPU cycles; block/wakeup semaphores waste 100% CPU.",
      "Block/wakeup semaphores place blocked processes onto a waiting queue and yield the CPU; spinlocks continuously execute while-loops checking the condition.",
      "Spinlocks can only be used on single-core systems.",
      "Block/wakeup semaphores cannot protect shared variables."
    ],
    correct: 1,
    explanation: "Spinlocks execute a tight while-loop (busy-waiting) burning CPU cycles. Block/wakeup semaphores invoke block() to put the process into the waiting state, freeing the CPU core for other ready tasks, and invoke wakeup() when signal() is called."
  },
  {
    q: "In the 1997 Mars Pathfinder incident, what synchronization anomaly caused frequent system watchdog resets?",
    options: [
      "Mutual Exclusion failure causing sensor memory corruption.",
      "Priority Inversion: A medium-priority task prevented a low-priority task from releasing a shared mutex needed by the high-priority information bus task.",
      "A race condition between the left and right wheel motors.",
      "An unhandled floating-point divide-by-zero error."
    ],
    correct: 1,
    explanation: "Priority Inversion occurred because the medium-priority communications task preempted the low-priority meteorological task holding a shared mutex. The critical high-priority task starved waiting for the mutex, triggering the system watchdog reset timer."
  },
  {
    q: "In the Dining Philosophers Problem with 5 philosophers, how can circular wait deadlock be guaranteed to be avoided?",
    options: [
      "Force all philosophers to always pick up their left fork simultaneously.",
      "Asymmetric solution: An odd-numbered philosopher picks up the left fork first, while an even-numbered philosopher picks up the right fork first.",
      "Increase the number of plates to 10.",
      "Remove the think state completely so philosophers eat continuously."
    ],
    correct: 1,
    explanation: "Deadlock requires a circular wait condition. By making odd and even philosophers pick up their forks in opposite order (or allowing at most 4 philosophers to sit at once), the circular wait chain is mathematically broken."
  }
];

export default function SyncQuizInteractive() {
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
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setShowAnswer(false);
    if (currentIdx + 1 < QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
    }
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
      {/* ── Banner ── */}
      <div style={{
        background: "#ffffff",
        border: "2px solid #000000",
        borderRadius: 12,
        padding: "1.25rem 1.5rem",
        marginBottom: "1.5rem",
        boxShadow: "3px 3px 0px #000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "1rem"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "2rem" }}>🎓</span>
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>
              Chapter 6 Mastery Assessment: Process Synchronization
            </h2>
            <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 700 }}>
              Test your understanding of race conditions, Peterson's proof, hardware atomicity, semaphores & classic problems.
            </div>
          </div>
        </div>

        <div style={{
          background: "#f8fafc",
          border: "1.5px solid #000000",
          borderRadius: 8,
          padding: "0.4rem 0.8rem",
          fontSize: "13px",
          fontWeight: 800
        }}>
          Question {currentIdx + 1} of {QUESTIONS.length}
        </div>
      </div>

      {!quizFinished ? (
        <div style={{
          background: "#ffffff",
          border: "2px solid #000000",
          borderRadius: 14,
          padding: "1.5rem",
          boxShadow: "4px 4px 0px #000000"
        }}>
          {/* Question Text */}
          <div style={{ fontSize: "16px", fontWeight: 900, color: "#000000", marginBottom: "1.25rem", lineHeight: 1.5 }}>
            <span style={{ color: "#7c3aed", marginRight: "0.4rem" }}>Q{currentIdx + 1}.</span>
            {q.q}
          </div>

          {/* Options */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
            {q.options.map((opt, oIdx) => {
              const isSelected = selectedOpt === oIdx;
              const isCorrect = oIdx === q.correct;

              let bg = "#ffffff";
              let border = "1.5px solid #000000";
              let textColor = "#000000";

              if (showAnswer) {
                if (isCorrect) {
                  bg = "#dcfce7";
                  border = "2px solid #16a34a";
                  textColor = "#166534";
                } else if (isSelected) {
                  bg = "#fee2e2";
                  border = "2px solid #dc2626";
                  textColor = "#991b1b";
                }
              } else if (isSelected) {
                bg = "#f1f5f9";
              }

              return (
                <button
                  key={oIdx}
                  onClick={() => handleSelect(oIdx)}
                  disabled={showAnswer}
                  style={{
                    background: bg,
                    border: border,
                    borderRadius: 10,
                    padding: "0.85rem 1.1rem",
                    textAlign: "left",
                    cursor: showAnswer ? "default" : "pointer",
                    fontSize: "14px",
                    fontWeight: 700,
                    color: textColor,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    transition: "all 0.15s ease",
                    boxShadow: isSelected ? "2px 2px 0px #000000" : "none"
                  }}
                >
                  <span style={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    border: "1.5px solid #000000",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 900,
                    background: isSelected ? "#000000" : "#ffffff",
                    color: isSelected ? "#ffffff" : "#000000",
                    flexShrink: 0
                  }}>
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span style={{ flex: 1 }}>{opt}</span>
                  {showAnswer && isCorrect && <span style={{ fontSize: "1.2rem", fontWeight: 900 }}>✅</span>}
                  {showAnswer && isSelected && !isCorrect && <span style={{ fontSize: "1.2rem", fontWeight: 900 }}>❌</span>}
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          {showAnswer && (
            <div style={{
              background: "#eff6ff",
              border: "1.5px solid #2563eb",
              borderRadius: 10,
              padding: "1rem",
              marginBottom: "1.25rem",
              fontSize: "13px",
              lineHeight: 1.6,
              color: "#1e3a8a"
            }}>
              <strong>💡 Explanation:</strong> {q.explanation}
            </div>
          )}

          {/* Action Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: "13px", fontWeight: 800, color: "#64748b" }}>
              Current Score: {score} / {currentIdx + (showAnswer ? 1 : 0)}
            </div>
            {showAnswer && (
              <button
                onClick={handleNext}
                style={{
                  background: "#000000",
                  color: "#ffffff",
                  border: "2px solid #000000",
                  borderRadius: 8,
                  padding: "0.6rem 1.4rem",
                  fontSize: "14px",
                  fontWeight: 900,
                  cursor: "pointer",
                  boxShadow: "3px 3px 0px #7c3aed"
                }}
              >
                {currentIdx + 1 < QUESTIONS.length ? "Next Question →" : "View Final Score 🏆"}
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Quiz Finished Summary */
        <div style={{
          background: "#ffffff",
          border: "2px solid #000000",
          borderRadius: 14,
          padding: "2rem",
          textAlign: "center",
          boxShadow: "4px 4px 0px #000000"
        }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>
            {percent >= 80 ? "🏆" : percent >= 60 ? "🎯" : "📚"}
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: 900, margin: "0 0 0.5rem 0" }}>
            {percent >= 80 ? "Outstanding Mastery!" : percent >= 60 ? "Solid Understanding!" : "Keep Practicing!"}
          </h2>
          <div style={{ fontSize: "15px", color: "#64748b", marginBottom: "1.5rem" }}>
            You scored <strong>{score} out of {QUESTIONS.length}</strong> ({percent}%)
          </div>

          <div style={{
            display: "inline-block",
            background: percent >= 80 ? "#dcfce7" : percent >= 60 ? "#fef3c7" : "#fee2e2",
            border: `2px solid ${percent >= 80 ? "#16a34a" : percent >= 60 ? "#d97706" : "#dc2626"}`,
            borderRadius: 30,
            padding: "0.5rem 1.5rem",
            fontSize: "14px",
            fontWeight: 900,
            color: percent >= 80 ? "#166534" : percent >= 60 ? "#92400e" : "#991b1b",
            marginBottom: "1.75rem"
          }}>
            {percent >= 80 ? "Certified: Synchronization Champion" : percent >= 60 ? "Proficient in Concurrency Fundamentals" : "Review Chapter 6 Visualizers"}
          </div>

          <div>
            <button
              onClick={handleRestart}
              style={{
                background: "#000000",
                color: "#ffffff",
                border: "2px solid #000000",
                borderRadius: 8,
                padding: "0.75rem 1.75rem",
                fontSize: "14px",
                fontWeight: 900,
                cursor: "pointer",
                boxShadow: "3px 3px 0px #7c3aed"
              }}
            >
              🔄 Retake Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
