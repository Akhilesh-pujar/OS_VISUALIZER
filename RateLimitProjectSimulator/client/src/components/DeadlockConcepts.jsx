import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DeadlockSystemModel from "./ch7/DeadlockSystemModel.jsx";
import DeadlockCharacterization from "./ch7/DeadlockCharacterization.jsx";
import DeadlockPrevention from "./ch7/DeadlockPrevention.jsx";
import DeadlockAvoidance from "./ch7/DeadlockAvoidance.jsx";
import DeadlockDetectionRecovery from "./ch7/DeadlockDetectionRecovery.jsx";
import DeadlockQuizInteractive from "./ch7/DeadlockQuizInteractive.jsx";

const FONT = "'Lexend', sans-serif";

const TOPICS = [
  {
    id: "model",
    num: "01",
    title: "Deadlock Problem, System Model & Strategies",
    icon: "🚧",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fca5a5",
    tag: "Fundamentals",
    summary: "Interactive 1-lane bridge gridlock lab, Request → Use → Release resource model, and Prevention vs. Detection vs. Ostrich handling strategies.",
    keyPoints: ["Bridge Gridlock Lab", "Request-Use-Release", "Ostrich vs Avoidance", "Ask → Predict → Apply"],
    component: DeadlockSystemModel,
  },
  {
    id: "characterization",
    num: "02",
    title: "Deadlock Characterization & RAG Cycles",
    icon: "🕸️",
    color: "#7c3aed",
    bg: "#faf5ff",
    border: "#d8b4fe",
    tag: "4 Coffman Conditions",
    summary: "Master the 4 necessary conditions and inspect single vs. multi-instance Resource-Allocation Graph cycles interactively.",
    keyPoints: ["4 Necessary Conditions", "RAG Cycle Trap Lab", "Single vs Multi-Instance", "Cycle ≠ Always Deadlock"],
    component: DeadlockCharacterization,
  },
  {
    id: "prevention",
    num: "03",
    title: "Deadlock Prevention (Total Ordering)",
    icon: "🛡️",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde047",
    tag: "Eliminate 1 Condition",
    summary: "Systematically eliminate Mutual Exclusion, Hold & Wait, No Preemption, or Circular Wait via interactive Total Resource Ordering F(R).",
    keyPoints: ["Break Circular Wait", "F(Ri) Hierarchy Proof", "Hold & Wait Trade-offs", "Interactive Lock Race"],
    component: DeadlockPrevention,
  },
  {
    id: "avoidance",
    num: "04",
    title: "Deadlock Avoidance & Banker's Algorithm",
    icon: "🏦",
    color: "#16a34a",
    bg: "#f0fdf4",
    border: "#86efac",
    tag: "Safe States & Safety Check",
    summary: "Simulate Safe vs. Unsafe state transitions with an interactive Banker's Algorithm matrix, Need calculator, and Safety Trace runner.",
    keyPoints: ["Safe vs Unsafe State", "Need = Max - Alloc", "Safety Trace Runner", "Custom Request Tester"],
    component: DeadlockAvoidance,
  },
  {
    id: "detection",
    num: "05",
    title: "Deadlock Detection & System Recovery",
    icon: "🔎",
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#93c5fd",
    tag: "Wait-For Graph & Rollback",
    summary: "Scan Wait-For Graphs for cycles, identify deadlocked processes vs. unaffected ones, and recover via minimum-cost termination or preemption.",
    keyPoints: ["Wait-For Graph Scanner", "Victim Cost Selection", "Rollback Checkpoints", "Starvation Guard"],
    component: DeadlockDetectionRecovery,
  },
  {
    id: "quiz",
    num: "06",
    title: "Student Knowledge Assessment",
    icon: "🎓",
    color: "#000000",
    bg: "#f8fafc",
    border: "#000000",
    tag: "Exam Readiness",
    summary: "6 conceptual & matrix questions verifying your mastery of Deadlock characterization, Banker's safety checks, and recovery.",
    keyPoints: ["6 Conceptual Questions", "Instant Explanations", "Safe Sequence Math", "Mastery Badge"],
    component: DeadlockQuizInteractive,
  },
];

export default function DeadlockConcepts({ onBack, defaultTopic }) {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate("/"));
  const [activeTopic, setActiveTopic] = useState(topicId || defaultTopic || "overview");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (topicId) setActiveTopic(topicId);
  }, [topicId]);

  const currentTopicIndex = TOPICS.findIndex((t) => t.id === activeTopic);
  const currentTopicObj = currentTopicIndex !== -1 ? TOPICS[currentTopicIndex] : null;
  const ActiveComponent = currentTopicObj?.component;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNext = () => {
    if (currentTopicIndex >= 0 && currentTopicIndex < TOPICS.length - 1) {
      setActiveTopic(TOPICS[currentTopicIndex + 1].id);
      setDropdownOpen(false);
    }
  };

  const handlePrev = () => {
    if (currentTopicIndex > 0) {
      setActiveTopic(TOPICS[currentTopicIndex - 1].id);
      setDropdownOpen(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#ffffff", fontFamily: FONT, color: "#000000", display: "flex", flexDirection: "column" }}>
      {/* Top Sticky Bar */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100, background: "#ffffff",
        borderBottom: "2px solid #000000", padding: "0.75rem 2rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            onClick={activeTopic === "overview" ? handleBack : () => setActiveTopic("overview")}
            style={{
              background: "#ffffff", border: "2px solid #000000", borderRadius: 8,
              padding: "0.45rem 1rem", fontSize: "14px", fontWeight: 800, color: "#000000",
              cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem",
            }}
          >
            {activeTopic === "overview" ? "← Home Portal" : "← Chapter Overview"}
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <span style={{
              background: "#fef2f2", color: "#dc2626", border: "1.5px solid #000000",
              fontSize: "14px", fontWeight: 900, padding: "0.2rem 0.6rem",
              borderRadius: 6, textTransform: "uppercase",
            }}>
              Chapter 7
            </span>
            <span style={{ fontSize: "16px", fontWeight: 900, color: "#000000" }}>
              Deadlocks
            </span>
          </div>
        </div>

        {currentTopicObj && (
          <div ref={dropdownRef} style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ fontSize: "14px", fontWeight: 900, textTransform: "uppercase" }}>Topic:</span>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{
                  background: "#ffffff", border: "2px solid #000000", borderRadius: 8,
                  padding: "0.45rem 1rem", fontSize: "14px", fontWeight: 800, color: "#000000",
                  cursor: "pointer", display: "flex", alignItems: "center", gap: "0.6rem",
                  minWidth: "300px", justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span>{currentTopicObj.icon}</span>
                  <span>Topic {currentTopicObj.num}: {currentTopicObj.title}</span>
                </div>
                <span style={{ fontSize: "12px" }}>▼</span>
              </button>
            </div>

            {dropdownOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 8px)", right: 0, width: "380px",
                background: "#ffffff", border: "2px solid #000000", borderRadius: 12,
                boxShadow: "0 12px 28px rgba(0,0,0,0.15)", overflow: "hidden", zIndex: 999,
              }}>
                <div style={{ background: "#f8fafc", padding: "0.6rem 1rem", borderBottom: "1.5px solid #000", fontSize: "12px", fontWeight: 900, textTransform: "uppercase" }}>
                  Select Topic (Chapter 7)
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {TOPICS.map((topic, idx) => {
                    const isSelected = activeTopic === topic.id;
                    return (
                      <button
                        key={topic.id}
                        onClick={() => { setActiveTopic(topic.id); setDropdownOpen(false); }}
                        style={{
                          background: isSelected ? topic.bg : "#ffffff", border: "none",
                          borderBottom: idx < TOPICS.length - 1 ? "1px solid #e2e8f0" : "none",
                          padding: "0.85rem 1rem", textAlign: "left", cursor: "pointer",
                          display: "flex", alignItems: "flex-start", gap: "0.75rem",
                          borderLeft: isSelected ? `4px solid ${topic.color}` : "4px solid transparent",
                        }}
                      >
                        <span style={{ fontSize: "1.3rem" }}>{topic.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: "14px", fontWeight: 900 }}>Topic {topic.num}: {topic.title}</div>
                          <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>{topic.summary.slice(0, 80)}…</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {currentTopicObj ? (
        <>
          <div style={{
            background: "#f8fafc", borderBottom: "2px solid #000000", padding: "1rem 2rem",
            display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{
                width: 48, height: 48, borderRadius: 10, background: currentTopicObj.bg,
                border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.6rem"
              }}>
                {currentTopicObj.icon}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.2rem" }}>
                  <span style={{ fontSize: "13px", fontWeight: 900, background: currentTopicObj.bg, border: "1px solid #000", borderRadius: 6, padding: "0.15rem 0.5rem" }}>
                    Topic {currentTopicObj.num} of {String(TOPICS.length).padStart(2, "0")}
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 800, background: "#fff", border: "1px solid #000", borderRadius: 6, padding: "0.15rem 0.5rem" }}>
                    {currentTopicObj.tag}
                  </span>
                </div>
                <h1 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>{currentTopicObj.title}</h1>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {currentTopicObj.keyPoints.map((pt, i) => (
                  <span key={i} style={{ fontSize: "12px", background: "#fff", padding: "0.25rem 0.6rem", borderRadius: 6, fontWeight: 700, border: "1px solid #000" }}>
                    ✓ {pt}
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  onClick={handlePrev}
                  disabled={currentTopicIndex === 0}
                  style={{
                    background: currentTopicIndex === 0 ? "#e2e8f0" : "#ffffff",
                    border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.85rem", fontSize: "14px", fontWeight: 800,
                    cursor: currentTopicIndex === 0 ? "not-allowed" : "pointer",
                  }}
                >
                  ◀ Prev
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentTopicIndex === TOPICS.length - 1}
                  style={{
                    background: currentTopicIndex === TOPICS.length - 1 ? "#e2e8f0" : currentTopicObj.bg,
                    border: "2px solid #000", borderRadius: 8, padding: "0.45rem 0.85rem", fontSize: "14px", fontWeight: 900,
                    cursor: currentTopicIndex === TOPICS.length - 1 ? "not-allowed" : "pointer",
                  }}
                >
                  Next ▶
                </button>
              </div>
            </div>
          </div>

          <main style={{ flex: 1, padding: "1.25rem 1rem 3rem" }}>
            <ActiveComponent />
          </main>
        </>
      ) : (
        <main style={{ flex: 1, padding: "2rem", maxWidth: 1200, margin: "0 auto", width: "100%" }}>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <h1 style={{ fontSize: "28px", fontWeight: 900, margin: "0 0 0.5rem 0" }}>
              Chapter 7: System Deadlocks
            </h1>
            <p style={{ fontSize: "15px", color: "#4b5563", maxWidth: 740, margin: "0 auto", lineHeight: 1.6 }}>
              Develop a rigorous model of deadlocks preventing concurrent processes from completing, and explore Prevention, Banker's Avoidance, Detection, and Recovery using our <strong>Ask → Predict → Demonstrate → Explain → Apply</strong> interactive labs.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1.5rem" }}>
            {TOPICS.map((topic) => (
              <div
                key={topic.id}
                onClick={() => setActiveTopic(topic.id)}
                style={{
                  background: "#ffffff", border: "2px solid #000000", borderRadius: 14, padding: "1.5rem",
                  cursor: "pointer", display: "flex", flexDirection: "column", justifyContent: "space-between",
                  boxShadow: "4px 4px 0px #000000", transition: "all 0.15s ease",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: topic.bg, border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>
                      {topic.icon}
                    </div>
                    <span style={{ fontSize: "12px", fontWeight: 900, background: topic.bg, border: "1px solid #000", padding: "0.2rem 0.6rem", borderRadius: 6 }}>
                      TOPIC {topic.num}
                    </span>
                  </div>
                  <h3 style={{ fontSize: "17px", fontWeight: 900, margin: "0 0 0.5rem 0" }}>{topic.title}</h3>
                  <p style={{ fontSize: "13px", color: "#475569", lineHeight: 1.5, margin: "0 0 1rem 0" }}>{topic.summary}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginBottom: "1.25rem" }}>
                    {topic.keyPoints.map((kp, i) => (
                      <span key={i} style={{ fontSize: "11px", fontWeight: 700, background: "#f8fafc", border: "1px solid #cbd5e1", padding: "0.15rem 0.5rem", borderRadius: 4, color: "#334155" }}>
                        {kp}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0", fontSize: "13px", fontWeight: 900, color: topic.color }}>
                  <span>Explore Student Discovery Lab</span>
                  <span>→</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}
    </div>
  );
}
