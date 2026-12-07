import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import VMBackground from "./ch9/VMBackground.jsx";
import DemandPaging from "./ch9/DemandPaging.jsx";
import CopyOnWrite from "./ch9/CopyOnWrite.jsx";
import PageReplacement from "./ch9/PageReplacement.jsx";
import FrameAllocation from "./ch9/FrameAllocation.jsx";
import ThrashingViz from "./ch9/ThrashingViz.jsx";
import VirtualMemoryQuizInteractive from "./ch9/VirtualMemoryQuizInteractive.jsx";

const FONT = "'Lexend', sans-serif";

const TOPICS = [
  {
    id: "background",
    num: "01",
    title: "Background & Virtual Address Space",
    icon: "🌌",
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#93c5fd",
    tag: "Logical > Physical",
    summary: "Run programs larger than physical RAM via partial loading, sparse Stack-Heap holes, and shared read-only library frames.",
    keyPoints: ["Partial RAM Loading", "Shared libc Frames", "Sparse Virtual Space", "Ask → Predict → Apply"],
    component: VMBackground,
  },
  {
    id: "demand-paging",
    num: "02",
    title: "Demand Paging & Page Faults",
    icon: "⚡",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde047",
    tag: "Valid-Invalid Bit",
    summary: "Lazy Pager loading via Valid-Invalid bit ('v'/'i'), animated 6-step Page Fault Trap Handler, and Page-Fault EAT slowdown calculator.",
    keyPoints: ["Valid-Invalid Bit", "6-Step Fault Handler", "Disk Backing Store", "Demand Paging EAT"],
    component: DemandPaging,
  },
  {
    id: "cow",
    num: "03",
    title: "Copy-on-Write (COW fork())",
    icon: "🐑",
    color: "#7c3aed",
    bg: "#faf5ff",
    border: "#d8b4fe",
    tag: "Zero-Copy fork()",
    summary: "Share identical read-only frames across Parent & Child after fork(), allocating a private physical frame ONLY when a Write occurs.",
    keyPoints: ["Instant fork() Sharing", "Read-Only Trap", "Private Write Cloning", "RAM Savings"],
    component: CopyOnWrite,
  },
  {
    id: "replacement",
    num: "04",
    title: "Page Replacement (FIFO, OPT, LRU)",
    icon: "🔄",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fca5a5",
    tag: "Belady's Anomaly",
    summary: "Interactive trace grid comparing FIFO (with Belady's Anomaly on 3→4 frames!), Optimal (OPT), LRU, and hardware Dirty Bit savings.",
    keyPoints: ["FIFO vs OPT vs LRU", "Belady's Anomaly", "Stack Algorithms", "Dirty Bit 2× Boost"],
    component: PageReplacement,
  },
  {
    id: "allocation",
    num: "05",
    title: "Allocation of Frames",
    icon: "⚖️",
    color: "#16a34a",
    bg: "#f0fdf4",
    border: "#86efac",
    tag: "Equal vs Proportional",
    summary: "Minimum frame hardware rules, Equal vs. Proportional frame partitioning across tiny & massive apps, and Global vs. Local replacement.",
    keyPoints: ["Min Frame Rule", "Equal vs Proportional", "Global vs Local", "Starvation Guard"],
    component: FrameAllocation,
  },
  {
    id: "thrashing",
    num: "06",
    title: "Thrashing, Working-Set & PFF",
    icon: "🔥",
    color: "#be185d",
    bg: "#fdf2f8",
    border: "#fbcfe8",
    tag: "Working-Set Δ",
    summary: "Diagnose CPU utilization collapse in the Thrashing zone, trace Denning's Working-Set Window (Δ), and apply Page-Fault Frequency suspension.",
    keyPoints: ["CPU Collapse Curve", "Working-Set Model Δ", "∑WSSᵢ ≤ RAM Frames", "PFF Thresholds"],
    component: ThrashingViz,
  },
  {
    id: "quiz",
    num: "07",
    title: "Student Knowledge Assessment",
    icon: "🎓",
    color: "#000000",
    bg: "#f8fafc",
    border: "#000000",
    tag: "Exam Readiness",
    summary: "6 exam-grade questions covering Demand Paging, Copy-on-Write, Belady's Anomaly, Proportional Allocation, and Working-Set thrashing prevention.",
    keyPoints: ["6 Conceptual Questions", "Instant Explanations", "Anomaly & EAT", "Mastery Badge"],
    component: VirtualMemoryQuizInteractive,
  },
];

export default function VirtualMemoryConcepts({ onBack, defaultTopic }) {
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
              background: "#faf5ff", color: "#6d28d9", border: "1.5px solid #000000",
              fontSize: "14px", fontWeight: 900, padding: "0.2rem 0.6rem",
              borderRadius: 6, textTransform: "uppercase",
            }}>
              Chapter 9
            </span>
            <span style={{ fontSize: "16px", fontWeight: 900, color: "#000000" }}>
              Virtual Memory Management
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
                  Select Topic (Chapter 9)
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
              Chapter 9: Virtual Memory Management
            </h1>
            <p style={{ fontSize: "15px", color: "#4b5563", maxWidth: 740, margin: "0 auto", lineHeight: 1.6 }}>
              Demand Paging, Copy-on-Write, Page Replacement (FIFO, OPT, LRU &amp; Belady's Anomaly), Frame Allocation, and Working-Set / PFF Thrashing Prevention — each powered by <strong>Ask → Predict → Demonstrate → Explain → Apply</strong> interactive discovery labs.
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
