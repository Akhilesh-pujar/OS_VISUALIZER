import React, { useState, useEffect, useRef } from "react";

const FONT = "'Lexend', sans-serif";

export default function SyncHardware() {
  const [activeTab, setActiveTab] = useState("tas");

  // ══════════════════════════════════════════════════════════════════════════
  // TAB 1: TEST-AND-SET (TAS) — Airplane Restroom Latch Analogy
  // ══════════════════════════════════════════════════════════════════════════
  const [tasLock, setTasLock] = useState(false); // false = Vacant, true = Occupied
  const [activeOccupant, setActiveOccupant] = useState(null); // null, 0, 1, or 2
  const [waitingCores, setWaitingCores] = useState([false, false, false]);
  const [starvationCounts, setStarvationCounts] = useState([0, 0, 0]);
  const [tasBusState, setTasBusState] = useState("IDLE"); // "IDLE" | "ASSERTING_LOCK" | "READ_MODIFY_WRITE"
  const [tasLog, setTasLog] = useState([
    "Restroom door latch initialized to VACANT (lock = false / 0)."
  ]);
  const [autoPlayTAS, setAutoPlayTAS] = useState(false);

  const addTasLog = (msg) => setTasLog((prev) => [msg, ...prev.slice(0, 10)]);

  // Attempt Test-and-Set for a given passenger / core
  const requestTAS = (coreId) => {
    // If someone is already inside, this core joins the spinning queue
    if (activeOccupant !== null) {
      setWaitingCores((prev) => {
        const next = [...prev];
        next[coreId] = true;
        return next;
      });
      // Increment starvation for other waiting cores
      setStarvationCounts((prev) => prev.map((c, i) => (waitingCores[i] && i !== activeOccupant ? c + 1 : c)));
      addTasLog(`⏳ Passenger ${coreId}: Turned latch via test_and_set(). Latch was ALREADY OCCUPIED (returned true)! Passenger ${coreId} bounces back and spins in aisle.`);
      return;
    }

    // Atomic instruction execution in 1 clock cycle:
    setTasBusState("READ_MODIFY_WRITE");
    setTimeout(() => setTasBusState("IDLE"), 600);

    const oldLock = tasLock;
    setTasLock(true); // Latch is locked to true

    if (!oldLock) {
      // Returned false -> Latch was vacant!
      setActiveOccupant(coreId);
      setWaitingCores((prev) => {
        const next = [...prev];
        next[coreId] = false;
        return next;
      });
      addTasLog(`🟢 Passenger ${coreId}: Executed test_and_set(&lock). Old value was VACANT (false). Latch set to OCCUPIED (true). Passenger ${coreId} enters restroom!`);
    } else {
      // Returned true -> already occupied
      setWaitingCores((prev) => {
        const next = [...prev];
        next[coreId] = true;
        return next;
      });
      addTasLog(`⏳ Passenger ${coreId}: Turned latch. Returned OCCUPIED (true). Passenger ${coreId} spins waiting.`);
    }
  };

  const releaseTAS = (coreId) => {
    if (activeOccupant !== coreId) return;
    setTasLock(false);
    setActiveOccupant(null);
    addTasLog(`🔓 Passenger ${coreId}: Exited restroom and flipped latch to VACANT (lock = false).`);
  };

  const resetTAS = () => {
    setTasLock(false);
    setActiveOccupant(null);
    setWaitingCores([false, false, false]);
    setStarvationCounts([0, 0, 0]);
    setTasBusState("IDLE");
    setAutoPlayTAS(false);
    setTasLog(["Reset: Restroom is vacant (lock = false)."]);
  };

  // Auto-play race simulation
  useEffect(() => {
    let timer = null;
    if (autoPlayTAS) {
      timer = setInterval(() => {
        if (activeOccupant !== null) {
          releaseTAS(activeOccupant);
        } else {
          // Biased race: Core 0 (VIP) attempts 70% of the time, Core 2 starves!
          const chosen = Math.random() < 0.65 ? 0 : Math.random() < 0.5 ? 1 : 2;
          requestTAS(chosen);
        }
      }, 1400);
    }
    return () => clearInterval(timer);
  }, [autoPlayTAS, activeOccupant, tasLock, waitingCores]);

  // ══════════════════════════════════════════════════════════════════════════
  // TAB 2: COMPARE-AND-SWAP (CAS) & SWAP — Vault Token Exchange Analogy
  // ══════════════════════════════════════════════════════════════════════════
  const [subModeCAS, setSubModeCAS] = useState("swap"); // "swap" | "cas_counter"
  // Hardware Swap State
  const [sharedLockVal, setSharedLockVal] = useState(false); // false = unlocked, true = locked
  const [coreKeys, setCoreKeys] = useState([true, true]); // Core 0 & Core 1 private keys (start true)
  const [swapHolder, setSwapHolder] = useState(null); // who is inside vault
  const [swapAnim, setSwapAnim] = useState(false);
  const [swapLog, setSwapLog] = useState([
    "Vault lock initialized. Shared lock = false (unlocked). Core private keys = true."
  ]);

  const addSwapLog = (msg) => setSwapLog((p) => [msg, ...p.slice(0, 8)]);

  const executeHardwareSwap = (coreId) => {
    setSwapAnim(true);
    setTimeout(() => setSwapAnim(false), 500);

    // Atomic hardware instruction: void swap(boolean *a, boolean *b)
    const oldShared = sharedLockVal;
    const oldPrivate = coreKeys[coreId];

    // Values exchanged atomically:
    setSharedLockVal(oldPrivate);
    setCoreKeys((prev) => {
      const next = [...prev];
      next[coreId] = oldShared;
      return next;
    });

    if (oldShared === false) {
      // The core received the false key (unlocked!), so it exits the while(key == true) loop!
      setSwapHolder(coreId);
      addSwapLog(`🔑 Core ${coreId}: Executed atomic swap(&lock, &key). Key in hand became FALSE! Core ${coreId} unlocked the vault and entered Critical Section.`);
    } else {
      // The core received true (vault was already locked), so key remains true, spins!
      addSwapLog(`⏳ Core ${coreId}: Executed atomic swap(&lock, &key). Key in hand remained TRUE (vault was locked). Core ${coreId} continues spinning.`);
    }
  };

  const releaseSwap = (coreId) => {
    if (swapHolder !== coreId) return;
    setSharedLockVal(false);
    setCoreKeys((prev) => {
      const next = [...prev];
      next[coreId] = true;
      return next;
    });
    setSwapHolder(null);
    addSwapLog(`🔓 Core ${coreId}: Exited vault. Returned golden key to keyhole (lock = false).`);
  };

  // Lock-Free CAS Counter State
  const [casBalance, setCasBalance] = useState(100);
  const [casHistory, setCasHistory] = useState([]);

  const attemptCasDeposit = (threadId, amount) => {
    const current = casBalance;
    const next = current + amount;
    // Simulate race: 30% chance of a competing write occurring right before CAS executes
    const raceCollision = Math.random() < 0.35;
    if (raceCollision) {
      // Stale read! Someone else changed balance in the microsecond gap
      const staleBalance = current + 10;
      setCasBalance(staleBalance);
      setCasHistory((prev) => [
        `❌ Thread ${threadId}: CAS failed! Expected $${current}, but RAM changed to $${staleBalance}. Thread retrying loop...`,
        ...prev.slice(0, 5)
      ]);
    } else {
      setCasBalance(next);
      setCasHistory((prev) => [
        `✅ Thread ${threadId}: CAS Succeeded! compare_and_swap(&bal, ${current}, ${next}) wrote $${next} atomically!`,
        ...prev.slice(0, 5)
      ]);
    }
  };

  // ══════════════════════════════════════════════════════════════════════════
  // TAB 3: BOUNDED-WAITING ALGORITHM 3 — Circular Relay Baton Hand-off
  // ══════════════════════════════════════════════════════════════════════════
  const [ringWaiting, setRingWaiting] = useState([false, false, false, false]);
  const [globalLock, setGlobalLock] = useState(false);
  const [activeRunner, setActiveRunner] = useState(null); // who is in CS (0..3)
  const [scannerIdx, setScannerIdx] = useState(null); // animated radar scan index
  const [turnWaitTimes, setTurnWaitTimes] = useState([0, 0, 0, 0]);
  const [ringLog, setRingLog] = useState([
    "Circular Relay Track initialized. 4 runners ready. Bounded Waiting guarantee: Wait time ≤ 3 turns."
  ]);
  const [autoPlayRing, setAutoPlayRing] = useState(false);

  const addRingLog = (msg) => setRingLog((p) => [msg, ...p.slice(0, 8)]);

  const runnerRequestCS = (runnerId) => {
    if (activeRunner === runnerId) return;

    // waiting[i] = true; key = true;
    setRingWaiting((prev) => {
      const next = [...prev];
      next[runnerId] = true;
      return next;
    });

    if (!globalLock && activeRunner === null) {
      // First to arrive claims lock via test_and_set
      setGlobalLock(true);
      setRingWaiting((prev) => {
        const next = [...prev];
        next[runnerId] = false;
        return next;
      });
      setActiveRunner(runnerId);
      setTurnWaitTimes((prev) => prev.map((w, i) => (i === runnerId ? 0 : w)));
      addRingLog(`🏃 Runner P${runnerId}: Raised hand (waiting[${runnerId}]=true). Lock was free; acquired lock and entered Track!`);
    } else {
      // Increments wait count for other runners
      setTurnWaitTimes((prev) => prev.map((w, i) => (ringWaiting[i] ? w + 1 : w)));
      addRingLog(`⏳ Runner P${runnerId}: waiting[${runnerId}] = true. Queued at station ${runnerId}.`);
    }
  };

  const runnerExitCS = (runnerId) => {
    if (activeRunner !== runnerId) return;

    // Scan circularly for next waiting runner: j = (i + 1) % n
    let j = (runnerId + 1) % 4;
    setScannerIdx(j);

    // Animated scan progression
    setTimeout(() => {
      while (j !== runnerId && !ringWaiting[j]) {
        j = (j + 1) % 4;
      }
      setScannerIdx(j);

      if (j === runnerId) {
        // No other runners are waiting! Safe to release global lock
        setGlobalLock(false);
        setActiveRunner(null);
        setScannerIdx(null);
        addRingLog(`🏁 Runner P${runnerId}: Exited Track. Scanned full circle — no other runners waiting. Global lock set to FALSE.`);
      } else {
        // DIRECT BATON PASSING:
        // Exiting runner hands baton directly to Pj by setting waiting[j] = false!
        // Notice: globalLock STAYS TRUE! No outsider can steal the track!
        setRingWaiting((prev) => {
          const next = [...prev];
          next[j] = false;
          return next;
        });
        setActiveRunner(j);
        setTurnWaitTimes((prev) => prev.map((w, i) => (i === j ? 0 : ringWaiting[i] ? w + 1 : w)));
        addRingLog(`🎯 Runner P${runnerId}: Exited and passed access baton DIRECTLY to waiting Runner P${j} (waiting[${j}]=false)! Global lock remains true.`);
      }
    }, 450);
  };

  const resetRing = () => {
    setRingWaiting([false, false, false, false]);
    setGlobalLock(false);
    setActiveRunner(null);
    setScannerIdx(null);
    setTurnWaitTimes([0, 0, 0, 0]);
    setAutoPlayRing(false);
    setRingLog(["Circular Track reset."]);
  };

  // Auto-play relay track
  useEffect(() => {
    let timer = null;
    if (autoPlayRing) {
      timer = setInterval(() => {
        if (activeRunner !== null) {
          runnerExitCS(activeRunner);
        } else {
          // Random runners request
          const unserved = [0, 1, 2, 3].filter((i) => ringWaiting[i]);
          if (unserved.length > 0) {
            runnerRequestCS(unserved[0]);
          } else {
            const nextR = Math.floor(Math.random() * 4);
            runnerRequestCS(nextR);
          }
        }
      }, 1600);
    }
    return () => clearInterval(timer);
  }, [autoPlayRing, activeRunner, ringWaiting, globalLock]);

  return (
    <div style={{ fontFamily: FONT, color: "#000000", maxWidth: 1220, margin: "0 auto", padding: "0.5rem" }}>
      {/* ── Sub Navigation Tabs ── */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {[
          { id: "tas", label: "🚪 1. Test-and-Set (Restroom Latch & Starvation Analogy)" },
          { id: "cas", label: "🔑 2. Swap & Compare-and-Swap (Vault Key Exchange)" },
          { id: "bounded", label: "🏃 3. Bounded-Waiting Algorithm 3 (Relay Baton Passing)" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: activeTab === tab.id ? "#000000" : "#ffffff",
              color: activeTab === tab.id ? "#ffffff" : "#000000",
              border: "2px solid #000000",
              borderRadius: 8,
              padding: "0.6rem 1.25rem",
              fontSize: "13px",
              fontWeight: 800,
              cursor: "pointer",
              transition: "all 0.15s ease",
              boxShadow: activeTab === tab.id ? "3px 3px 0px #000000" : "none"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 1: TEST-AND-SET (TAS) WITH AIRPLANE RESTROOM ANALOGY
          ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "tas" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Header Banner */}
          <div style={{ background: "#fefce8", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "1.6rem" }}>⚡</span>
              <div>
                <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>
                  Test-and-Set (`test_and_set`): The Airplane Restroom Latch Analogy
                </h2>
                <div style={{ fontSize: "13px", color: "#854d0e", fontWeight: 700 }}>
                  Atomic Instruction: Reads previous state and sets to 1 in a single indivisible memory bus cycle.
                </div>
              </div>
            </div>
            <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
              Think of an airplane restroom door. When you twist the latch bolt, you do two things in one physical motion:
              <strong> 1) You feel whether it was already locked</strong>, and <strong>2) You lock it behind you</strong>.
              If it was VACANT (0), you enter! If it was already OCCUPIED (1), your attempt fails and you must wait in the aisle.
              <br />
              <strong style={{ color: "#dc2626" }}>The Fatal Flaw:</strong> When the door is unlocked, waiting passengers race to grab the latch.
              One lucky passenger can repeatedly grab it while another starves indefinitely!
            </p>
          </div>

          {/* Interactive 3D Restroom & Bus Visualizer */}
          <div style={{
            background: "#ffffff",
            border: "2px solid #000000",
            borderRadius: 14,
            padding: "1.25rem",
            boxShadow: "4px 4px 0px #000000",
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: "1.25rem",
            alignItems: "center"
          }}>
            {/* Visual Airplane Restroom Booth */}
            <div style={{
              background: "#f8fafc",
              border: "2px solid #000000",
              borderRadius: 12,
              padding: "1.25rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "relative",
              minHeight: "260px",
              justifyContent: "center"
            }}>
              {/* Door Sign & Latch Indicator */}
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                background: tasLock ? "#fee2e2" : "#dcfce7",
                border: `2px solid ${tasLock ? "#dc2626" : "#16a34a"}`,
                borderRadius: 30,
                padding: "0.45rem 1.25rem",
                marginBottom: "1rem",
                transition: "all 0.3s ease",
                boxShadow: "2px 2px 0px #000000"
              }}>
                <span style={{ fontSize: "1.4rem" }}>{tasLock ? "🔒" : "🔓"}</span>
                <div>
                  <div style={{ fontSize: "10px", fontWeight: 900, textTransform: "uppercase", color: "#64748b" }}>
                    Physical Door Latch Bolt
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: 900, color: tasLock ? "#991b1b" : "#166534" }}>
                    {tasLock ? "OCCUPIED (lock = 1 / true)" : "VACANT (lock = 0 / false)"}
                  </div>
                </div>
              </div>

              {/* Inside Restroom Chamber (Critical Section) */}
              <div style={{
                width: "90%",
                height: "110px",
                borderRadius: 10,
                border: "2px dashed #000000",
                background: activeOccupant !== null ? "#eff6ff" : "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                transition: "all 0.3s ease"
              }}>
                {activeOccupant !== null ? (
                  <div style={{ textAlign: "center", animation: "bounce 0.4s ease" }}>
                    <div style={{ fontSize: "2rem" }}>👤</div>
                    <div style={{ fontWeight: 900, fontSize: "14px", color: "#1d4ed8" }}>
                      Passenger P{activeOccupant} is Inside Restroom (Critical Section)
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                      Exclusive private access guaranteed!
                    </div>
                  </div>
                ) : (
                  <div style={{ color: "#94a3b8", fontWeight: 800, fontSize: "13px" }}>
                    [ Restroom is Vacant — Ready for test_and_set ]
                  </div>
                )}
              </div>

              {/* Bus Atomic Pulse Bar */}
              <div style={{
                marginTop: "0.85rem",
                width: "90%",
                background: tasBusState === "READ_MODIFY_WRITE" ? "#fde047" : "#e2e8f0",
                border: "1.5px solid #000000",
                borderRadius: 6,
                padding: "0.35rem 0.6rem",
                fontSize: "11px",
                fontWeight: 800,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transition: "background 0.2s ease"
              }}>
                <span>Hardware Bus Line LOCK#</span>
                <span style={{ color: tasBusState === "READ_MODIFY_WRITE" ? "#b45309" : "#475569" }}>
                  {tasBusState === "READ_MODIFY_WRITE" ? "⚡ ATOMIC MEMORY BUS LOCKED (1 CYCLE)" : "BUS IDLE"}
                </span>
              </div>
            </div>

            {/* 3 Competing Passengers / Cores */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <div style={{ fontSize: "13px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em", color: "#64748b" }}>
                Waiting Aisle: 3 Competing Passengers (CPU Cores)
              </div>

              {[0, 1, 2].map((pid) => {
                const isInside = activeOccupant === pid;
                const isWaiting = waitingCores[pid];
                const starvCount = starvationCounts[pid];
                const isStarved = starvCount >= 4;

                return (
                  <div
                    key={pid}
                    style={{
                      background: isInside ? "#eff6ff" : isStarved ? "#fef2f2" : "#ffffff",
                      border: isInside ? "2px solid #2563eb" : isStarved ? "2px solid #dc2626" : "1.5px solid #000000",
                      borderRadius: 10,
                      padding: "0.75rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      boxShadow: isInside ? "3px 3px 0px #2563eb" : "2px 2px 0px #000000",
                      transition: "all 0.2s"
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <span style={{ fontSize: "1.2rem" }}>{pid === 0 ? "👑" : pid === 1 ? "🏃" : "🚶"}</span>
                        <span style={{ fontWeight: 900, fontSize: "13px" }}>
                          Passenger P{pid} {pid === 0 ? "(VIP Core)" : pid === 2 ? "(Unlucky Core)" : "(Normal Core)"}
                        </span>
                      </div>
                      <div style={{ fontSize: "11px", color: isInside ? "#1d4ed8" : isWaiting ? "#d97706" : "#64748b", marginTop: "2px" }}>
                        Status: <strong>{isInside ? "INSIDE CS" : isWaiting ? "SPINNING in aisle (while loop)" : "IDLE"}</strong>
                      </div>
                      <div style={{ fontSize: "10px", color: isStarved ? "#dc2626" : "#64748b", fontWeight: 700, marginTop: "1px" }}>
                        Starved Count: {starvCount} turns missed {isStarved ? "⚠️ STARVATION DETECTED!" : ""}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "0.35rem" }}>
                      <button
                        onClick={() => requestTAS(pid)}
                        disabled={isInside}
                        style={{
                          background: isInside ? "#e2e8f0" : "#000000",
                          color: isInside ? "#94a3b8" : "#ffffff",
                          border: "1.5px solid #000000",
                          borderRadius: 6,
                          padding: "0.35rem 0.65rem",
                          fontSize: "11px",
                          fontWeight: 800,
                          cursor: isInside ? "not-allowed" : "pointer"
                        }}
                      >
                        Turn Latch 🚪
                      </button>
                      <button
                        onClick={() => releaseTAS(pid)}
                        disabled={!isInside}
                        style={{
                          background: isInside ? "#16a34a" : "#f1f5f9",
                          color: isInside ? "#ffffff" : "#94a3b8",
                          border: "1.5px solid #000000",
                          borderRadius: 6,
                          padding: "0.35rem 0.65rem",
                          fontSize: "11px",
                          fontWeight: 800,
                          cursor: isInside ? "pointer" : "not-allowed"
                        }}
                      >
                        Exit 🔓
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Controls & Starvation Warning */}
          <div style={{
            background: "#ffffff",
            border: "2px solid #000000",
            borderRadius: 12,
            padding: "1rem 1.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem"
          }}>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <button
                onClick={() => setAutoPlayTAS(!autoPlayTAS)}
                style={{
                  background: autoPlayTAS ? "#ea580c" : "#2563eb",
                  color: "#ffffff",
                  border: "2px solid #000000",
                  borderRadius: 8,
                  padding: "0.45rem 1rem",
                  fontSize: "13px",
                  fontWeight: 900,
                  cursor: "pointer"
                }}
              >
                {autoPlayTAS ? "⏸ Pause Latch Race" : "▶ Auto Simulate Random Latch Race"}
              </button>
              <button
                onClick={resetTAS}
                style={{
                  background: "#f1f5f9",
                  border: "2px solid #000000",
                  borderRadius: 8,
                  padding: "0.45rem 0.85rem",
                  fontSize: "13px",
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                ↺ Reset
              </button>
            </div>

            <div style={{ fontSize: "12px", color: "#dc2626", fontWeight: 800 }}>
              ⚠️ Why Bounded Waiting FAILS: Cores race randomly on release. No FIFO guarantee!
            </div>
          </div>

          {/* Trace Log */}
          <div style={{
            background: "#f8fafc",
            border: "1.5px solid #cbd5e1",
            borderRadius: 8,
            padding: "0.6rem 0.85rem",
            maxHeight: "100px",
            overflowY: "auto",
            fontFamily: "monospace",
            fontSize: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "0.2rem"
          }}>
            {tasLog.map((l, i) => (
              <div key={i} style={{ color: i === 0 ? "#0f172a" : "#64748b", fontWeight: i === 0 ? 800 : 400 }}>
                › {l}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 2: SWAP & COMPARE-AND-SWAP (CAS) — Vault Key Token Exchange
          ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "cas" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Header Banner */}
          <div style={{ background: "#eff6ff", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "1.6rem" }}>🔑</span>
              <div>
                <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>
                  Hardware `swap()` &amp; `compare_and_swap()`: The Safe Vault Key Exchange
                </h2>
                <div style={{ fontSize: "13px", color: "#1d4ed8", fontWeight: 700 }}>
                  Indivisible swap of two words in memory or conditional compare-and-swap.
                </div>
              </div>
            </div>
            <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
              <strong>The Swap Analogy:</strong> Each core carries a red key (`key = true` / locked).
              In the bank vault door, there is a shared lock slot (`lock = false` / unlocked).
              In one atomic motion, the core swaps its red key into the slot and takes out whatever was in the slot!
              If the core's hand now holds `false`, it unlocks the vault and enters.
              Any competing core doing a swap will exchange `true` for `true`, keeping its key `true`, and remains spinning outside!
            </p>

            {/* Sub Mode Toggle */}
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.85rem" }}>
              <button
                onClick={() => setSubModeCAS("swap")}
                style={{
                  background: subModeCAS === "swap" ? "#000000" : "#ffffff",
                  color: subModeCAS === "swap" ? "#ffffff" : "#000000",
                  border: "1.5px solid #000000",
                  borderRadius: 6,
                  padding: "0.35rem 0.85rem",
                  fontSize: "12px",
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                1. Classic Hardware swap(&amp;lock, &amp;key)
              </button>
              <button
                onClick={() => setSubModeCAS("cas_counter")}
                style={{
                  background: subModeCAS === "cas_counter" ? "#000000" : "#ffffff",
                  color: subModeCAS === "cas_counter" ? "#ffffff" : "#000000",
                  border: "1.5px solid #000000",
                  borderRadius: 6,
                  padding: "0.35rem 0.85rem",
                  fontSize: "12px",
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                2. Modern Lock-Free Counter with CAS (CMPXCHG)
              </button>
            </div>
          </div>

          {/* Submode 1: Hardware Swap Key Exchange */}
          {subModeCAS === "swap" && (
            <div style={{
              background: "#ffffff",
              border: "2px solid #000000",
              borderRadius: 14,
              padding: "1.25rem",
              boxShadow: "4px 4px 0px #000000",
              display: "flex",
              flexDirection: "column",
              gap: "1.25rem"
            }}>
              {/* Vault Chamber & Keyhole */}
              <div style={{
                background: "#f8fafc",
                border: "2px solid #000000",
                borderRadius: 12,
                padding: "1.25rem",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
                alignItems: "center"
              }}>
                {/* Central Keyhole in Vault */}
                <div style={{
                  background: "#ffffff",
                  border: "2px solid #000000",
                  borderRadius: 10,
                  padding: "1rem",
                  textAlign: "center",
                  position: "relative",
                  boxShadow: "2px 2px 0px #000000"
                }}>
                  <div style={{ fontSize: "11px", fontWeight: 900, textTransform: "uppercase", color: "#64748b" }}>
                    Shared Memory Slot: &amp;lock
                  </div>
                  <div style={{ fontSize: "2.4rem", margin: "0.3rem 0" }}>
                    {sharedLockVal ? "🔒" : "🗝️"}
                  </div>
                  <div style={{
                    fontSize: "15px",
                    fontWeight: 900,
                    color: sharedLockVal ? "#dc2626" : "#16a34a",
                    background: sharedLockVal ? "#fee2e2" : "#dcfce7",
                    padding: "0.25rem 0.6rem",
                    borderRadius: 6,
                    display: "inline-block",
                    border: "1px solid #000000"
                  }}>
                    lock = {sharedLockVal ? "true (Vault Locked)" : "false (Golden Key Ready)"}
                  </div>
                </div>

                {/* Vault Interior (Critical Section) */}
                <div style={{
                  border: "2px dashed #000000",
                  borderRadius: 10,
                  padding: "1rem",
                  background: swapHolder !== null ? "#eff6ff" : "#ffffff",
                  minHeight: "110px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <div style={{ fontSize: "11px", fontWeight: 900, textTransform: "uppercase", color: "#64748b" }}>
                    Protected Vault Interior (CS)
                  </div>
                  {swapHolder !== null ? (
                    <div style={{ textAlign: "center", marginTop: "0.25rem" }}>
                      <span style={{ fontSize: "1.8rem" }}>🏆</span>
                      <div style={{ fontWeight: 900, fontSize: "14px", color: "#1d4ed8" }}>
                        Core {swapHolder} is safely executing inside Vault!
                      </div>
                    </div>
                  ) : (
                    <div style={{ color: "#94a3b8", fontSize: "13px", fontWeight: 800, marginTop: "0.25rem" }}>
                      [ Vault is Empty ]
                    </div>
                  )}
                </div>
              </div>

              {/* Core 0 & Core 1 Hands holding Keys */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                {[0, 1].map((cid) => {
                  const isInside = swapHolder === cid;
                  const keyVal = coreKeys[cid];

                  return (
                    <div
                      key={cid}
                      style={{
                        background: isInside ? "#eff6ff" : "#ffffff",
                        border: isInside ? "2px solid #2563eb" : "1.5px solid #000000",
                        borderRadius: 10,
                        padding: "1rem",
                        boxShadow: "2px 2px 0px #000000",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.5rem"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: 900, fontSize: "14px" }}>
                          🖥️ CPU Core {cid}
                        </span>
                        <span style={{
                          fontSize: "11px",
                          fontWeight: 800,
                          padding: "2px 6px",
                          borderRadius: 4,
                          background: isInside ? "#2563eb" : "#f1f5f9",
                          color: isInside ? "#ffffff" : "#000000",
                          border: "1px solid #000000"
                        }}>
                          {isInside ? "INSIDE VAULT" : keyVal ? "SPINNING (key==true)" : "READY"}
                        </span>
                      </div>

                      {/* Key in hand */}
                      <div style={{
                        background: keyVal ? "#fef2f2" : "#f0fdf4",
                        border: `1.5px solid ${keyVal ? "#dc2626" : "#16a34a"}`,
                        borderRadius: 6,
                        padding: "0.4rem 0.6rem",
                        fontSize: "12px",
                        fontWeight: 800,
                        color: keyVal ? "#991b1b" : "#166534"
                      }}>
                        Private Key in Register: <strong>key = {keyVal ? "true (Red Key)" : "false (Golden Key!)"}</strong>
                      </div>

                      {/* Code Snippet for Core */}
                      <pre style={{
                        background: "#0f172a",
                        color: "#cbd5e1",
                        padding: "0.6rem",
                        borderRadius: 6,
                        fontFamily: "monospace",
                        fontSize: "11px",
                        lineHeight: 1.5,
                        margin: 0
                      }}>
{`key = true;
while (key == true)
    swap(&lock, &key);
/* CRITICAL SECTION */
lock = false;`}
                      </pre>

                      <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.25rem" }}>
                        <button
                          onClick={() => executeHardwareSwap(cid)}
                          disabled={isInside}
                          style={{
                            flex: 1,
                            background: isInside ? "#e2e8f0" : "#000000",
                            color: isInside ? "#94a3b8" : "#ffffff",
                            border: "1.5px solid #000000",
                            borderRadius: 6,
                            padding: "0.45rem",
                            fontSize: "12px",
                            fontWeight: 800,
                            cursor: isInside ? "not-allowed" : "pointer"
                          }}
                        >
                          Execute swap(&amp;lock, &amp;key) 🔄
                        </button>
                        <button
                          onClick={() => releaseSwap(cid)}
                          disabled={!isInside}
                          style={{
                            background: isInside ? "#16a34a" : "#f1f5f9",
                            color: isInside ? "#ffffff" : "#94a3b8",
                            border: "1.5px solid #000000",
                            borderRadius: 6,
                            padding: "0.45rem 0.75rem",
                            fontSize: "12px",
                            fontWeight: 800,
                            cursor: isInside ? "pointer" : "not-allowed"
                          }}
                        >
                          Exit 🔓
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Swap Event Log */}
              <div style={{
                background: "#f8fafc",
                border: "1.5px solid #cbd5e1",
                borderRadius: 8,
                padding: "0.6rem 0.85rem",
                maxHeight: "90px",
                overflowY: "auto",
                fontFamily: "monospace",
                fontSize: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem"
              }}>
                {swapLog.map((l, i) => (
                  <div key={i} style={{ color: i === 0 ? "#0f172a" : "#64748b" }}>› {l}</div>
                ))}
              </div>
            </div>
          )}

          {/* Submode 2: Lock-Free CAS (CMPXCHG) Counter */}
          {subModeCAS === "cas_counter" && (
            <div style={{
              background: "#ffffff",
              border: "2px solid #000000",
              borderRadius: 14,
              padding: "1.25rem",
              boxShadow: "4px 4px 0px #000000",
              display: "flex",
              flexDirection: "column",
              gap: "1.25rem"
            }}>
              <div>
                <h3 style={{ fontSize: "16px", fontWeight: 900, margin: "0 0 0.35rem 0" }}>
                  Lock-Free Atomic Bank Counter using CAS (compare_and_swap)
                </h3>
                <p style={{ fontSize: "13px", lineHeight: 1.5, margin: 0, color: "#475569" }}>
                  Modern operating systems avoid heavy mutexes by using lock-free loops.
                  A thread reads the balance, computes the new total, and issues a single atomic <code style={{ color: "#000", fontWeight: 800 }}>compare_and_swap(&amp;balance, old, new)</code>.
                  If another thread sneaked in and modified the balance, CAS safely fails and the thread retries!
                </p>
              </div>

              {/* Shared Bank Balance Box */}
              <div style={{
                background: "#f0fdf4",
                border: "2px solid #16a34a",
                borderRadius: 10,
                padding: "1rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 900, textTransform: "uppercase", color: "#166534" }}>
                    Shared RAM Address: int balance
                  </div>
                  <div style={{ fontSize: "2.4rem", fontWeight: 900, color: "#166534" }}>
                    ${casBalance}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    onClick={() => attemptCasDeposit(1, 25)}
                    style={{
                      background: "#2563eb",
                      color: "#ffffff",
                      border: "1.5px solid #000000",
                      borderRadius: 6,
                      padding: "0.5rem 1rem",
                      fontSize: "13px",
                      fontWeight: 800,
                      cursor: "pointer"
                    }}
                  >
                    Thread 1: Deposit $25 via CAS ⚡
                  </button>
                  <button
                    onClick={() => attemptCasDeposit(2, 50)}
                    style={{
                      background: "#7c3aed",
                      color: "#ffffff",
                      border: "1.5px solid #000000",
                      borderRadius: 6,
                      padding: "0.5rem 1rem",
                      fontSize: "13px",
                      fontWeight: 800,
                      cursor: "pointer"
                    }}
                  >
                    Thread 2: Deposit $50 via CAS ⚡
                  </button>
                </div>
              </div>

              {/* C Code for Lock-Free Loop */}
              <pre style={{
                background: "#0f172a",
                color: "#38bdf8",
                padding: "0.85rem",
                borderRadius: 8,
                border: "1.5px solid #000000",
                fontFamily: "monospace",
                fontSize: "12px",
                lineHeight: 1.6,
                margin: 0
              }}>
{`void deposit(int amount) {
    int expected, new_value;
    do {
        expected = balance;
        new_value = expected + amount;
    // Indivisible hardware atomic instruction:
    } while (compare_and_swap(&balance, expected, new_value) != expected);
}`}
              </pre>

              {/* CAS History */}
              <div style={{
                background: "#f8fafc",
                border: "1.5px solid #cbd5e1",
                borderRadius: 8,
                padding: "0.6rem 0.85rem",
                maxHeight: "90px",
                overflowY: "auto",
                fontFamily: "monospace",
                fontSize: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem"
              }}>
                {casHistory.length === 0 ? (
                  <span style={{ color: "#94a3b8" }}>Click deposit above to see atomic compare_and_swap transactions.</span>
                ) : (
                  casHistory.map((h, i) => <div key={i}>› {h}</div>)
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 3: BOUNDED-WAITING ALGORITHM 3 — Circular Relay Baton Passing
          ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "bounded" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Header Banner */}
          <div style={{ background: "#f0fdf4", border: "2px solid #000000", borderRadius: 12, padding: "1.25rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "1.6rem" }}>🏃</span>
              <div>
                <h2 style={{ fontSize: "18px", fontWeight: 900, margin: 0 }}>
                  Bounded-Waiting Algorithm 3: The Circular Relay Baton Hand-off
                </h2>
                <div style={{ fontSize: "13px", color: "#166534", fontWeight: 700 }}>
                  Solves the starvation flaw of TAS! Every process waits at most (n - 1) turns.
                </div>
              </div>
            </div>
            <p style={{ fontSize: "14px", lineHeight: 1.6, margin: 0, color: "#1f2937" }}>
              In simple TAS, a process exiting the Critical Section blindly resets `lock = false`, allowing random cores to hijack the resource.
              <strong> Algorithm 3 introduces the Circular Hand-off:</strong>
              When Runner $P_i$ leaves the track, it does NOT release the lock to the public.
              Instead, it scans clockwise around the circle ($j = (i + 1) \pmod n$).
              The moment it finds a waiting runner with their hand raised (`waiting[j] == true`), it passes the golden baton <strong>directly to Runner $P_j$</strong>!
              The global lock remains held, blocking outsiders, and guaranteeing zero starvation!
            </p>
          </div>

          {/* Interactive Circular Relay Track Visualization */}
          <div style={{
            background: "#ffffff",
            border: "2px solid #000000",
            borderRadius: 14,
            padding: "1.25rem",
            boxShadow: "4px 4px 0px #000000",
            display: "flex",
            flexDirection: "column",
            gap: "1.25rem"
          }}>
            {/* Top Status & Scan Beam Indicator */}
            <div style={{
              background: "#f8fafc",
              border: "1.5px solid #000000",
              borderRadius: 8,
              padding: "0.6rem 1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.5rem"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <span style={{ fontSize: "1.4rem" }}>🎯</span>
                <span style={{ fontSize: "13px", fontWeight: 800 }}>
                  Global Hardware Lock: <code style={{ color: globalLock ? "#dc2626" : "#16a34a" }}>boolean lock = {globalLock ? "TRUE (HELD)" : "FALSE (OPEN)"}</code>
                </span>
              </div>
              {scannerIdx !== null && (
                <div style={{
                  background: "#fde047",
                  border: "1px solid #000000",
                  padding: "2px 8px",
                  borderRadius: 6,
                  fontWeight: 900,
                  fontSize: "12px",
                  animation: "pulse 0.6s infinite alternate"
                }}>
                  📡 Clockwise Scanning Beam checking Station P{scannerIdx}...
                </div>
              )}
            </div>

            {/* Circular Stage with 4 Stations & Center Track */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1.2fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: "1rem",
              alignItems: "center"
            }}>
              {/* Station 0 (Top) */}
              <div style={{ gridColumn: "2", gridRow: "1" }}>
                {renderRunnerCard(0)}
              </div>

              {/* Station 3 (Left) */}
              <div style={{ gridColumn: "1", gridRow: "1 / span 2" }}>
                {renderRunnerCard(3)}
              </div>

              {/* Central Protected Track (Critical Section) */}
              <div style={{
                gridColumn: "2",
                gridRow: "2",
                border: "2px dashed #000000",
                borderRadius: 12,
                background: activeRunner !== null ? "#eff6ff" : "#ffffff",
                padding: "1rem",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "120px"
              }}>
                <div style={{ fontSize: "11px", fontWeight: 900, textTransform: "uppercase", color: "#64748b" }}>
                  CRITICAL SECTION TRACK
                </div>
                {activeRunner !== null ? (
                  <div style={{ marginTop: "0.3rem" }}>
                    <span style={{ fontSize: "1.8rem" }}>🏃</span>
                    <div style={{ fontWeight: 900, fontSize: "14px", color: "#1d4ed8" }}>
                      Runner P{activeRunner} is in Critical Section
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                      Holding the Baton. Will pass clockwise on exit!
                    </div>
                  </div>
                ) : (
                  <div style={{ color: "#94a3b8", fontSize: "12px", fontWeight: 800 }}>
                    [ Track Empty — Awaiting Runner ]
                  </div>
                )}
              </div>

              {/* Station 1 (Right) */}
              <div style={{ gridColumn: "3", gridRow: "1 / span 2" }}>
                {renderRunnerCard(1)}
              </div>

              {/* Station 2 (Bottom) */}
              <div style={{ gridColumn: "2", gridRow: "3" }}>
                {renderRunnerCard(2)}
              </div>
            </div>

            {/* Controls Bar & Bounded Proof Matrix */}
            <div style={{
              background: "#ffffff",
              border: "1.5px solid #000000",
              borderRadius: 10,
              padding: "0.85rem 1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem"
            }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  onClick={() => setAutoPlayRing(!autoPlayRing)}
                  style={{
                    background: autoPlayRing ? "#ea580c" : "#16a34a",
                    color: "#ffffff",
                    border: "2px solid #000000",
                    borderRadius: 6,
                    padding: "0.45rem 1rem",
                    fontSize: "12px",
                    fontWeight: 900,
                    cursor: "pointer"
                  }}
                >
                  {autoPlayRing ? "⏸ Pause Relay" : "▶ Auto Simulate Relay Hand-Off"}
                </button>
                <button
                  onClick={resetRing}
                  style={{
                    background: "#f1f5f9",
                    border: "2px solid #000000",
                    borderRadius: 6,
                    padding: "0.45rem 0.85rem",
                    fontSize: "12px",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  ↺ Reset
                </button>
              </div>

              {/* Turn Wait Matrix (Proving wait <= n-1 turns) */}
              <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
                <span style={{ fontSize: "11px", fontWeight: 800, color: "#475569" }}>
                  Turns Waited (Max Allowed ≤ 3):
                </span>
                {[0, 1, 2, 3].map((idx) => (
                  <span
                    key={idx}
                    style={{
                      background: turnWaitTimes[idx] > 0 ? "#fef3c7" : "#f1f5f9",
                      border: "1px solid #000000",
                      padding: "2px 6px",
                      borderRadius: 4,
                      fontSize: "11px",
                      fontWeight: 800
                    }}
                  >
                    P{idx}: {turnWaitTimes[idx]}t
                  </span>
                ))}
              </div>
            </div>

            {/* Trace Log */}
            <div style={{
              background: "#f8fafc",
              border: "1.5px solid #cbd5e1",
              borderRadius: 8,
              padding: "0.6rem 0.85rem",
              maxHeight: "90px",
              overflowY: "auto",
              fontFamily: "monospace",
              fontSize: "12px",
              display: "flex",
              flexDirection: "column",
              gap: "0.2rem"
            }}>
              {ringLog.map((l, i) => (
                <div key={i} style={{ color: i === 0 ? "#0f172a" : "#64748b" }}>› {l}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Helper to render each runner card in Algorithm 3
  function renderRunnerCard(pid) {
    const isInside = activeRunner === pid;
    const isWaiting = ringWaiting[pid];
    const isScanned = scannerIdx === pid;

    return (
      <div
        style={{
          background: isInside ? "#eff6ff" : isWaiting ? "#fefce8" : "#ffffff",
          border: isInside ? "2.5px solid #2563eb" : isScanned ? "2.5px solid #eab308" : isWaiting ? "2px solid #ca8a04" : "1.5px solid #000000",
          borderRadius: 10,
          padding: "0.75rem",
          boxShadow: isInside ? "3px 3px 0px #2563eb" : "2px 2px 0px #000000",
          transition: "all 0.2s"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
          <span style={{ fontWeight: 900, fontSize: "13px" }}>Runner P{pid}</span>
          <span style={{
            fontSize: "10px",
            fontWeight: 800,
            padding: "1px 5px",
            borderRadius: 4,
            background: isInside ? "#2563eb" : isWaiting ? "#fde047" : "#e2e8f0",
            color: isInside ? "#ffffff" : "#000000",
            border: "1px solid #000000"
          }}>
            {isInside ? "IN CS" : isWaiting ? "WAITING" : "IDLE"}
          </span>
        </div>

        <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "0.4rem" }}>
          waiting[{pid}] = <strong>{isWaiting ? "true" : "false"}</strong>
        </div>

        <div style={{ display: "flex", gap: "0.35rem" }}>
          <button
            onClick={() => runnerRequestCS(pid)}
            disabled={isInside || isWaiting}
            style={{
              flex: 1,
              background: isInside || isWaiting ? "#e2e8f0" : "#000000",
              color: isInside || isWaiting ? "#94a3b8" : "#ffffff",
              border: "1px solid #000000",
              borderRadius: 4,
              padding: "0.3rem",
              fontSize: "11px",
              fontWeight: 800,
              cursor: isInside || isWaiting ? "not-allowed" : "pointer"
            }}
          >
            Request 🚪
          </button>
          <button
            onClick={() => runnerExitCS(pid)}
            disabled={!isInside}
            style={{
              background: isInside ? "#16a34a" : "#f1f5f9",
              color: isInside ? "#ffffff" : "#94a3b8",
              border: "1px solid #000000",
              borderRadius: 4,
              padding: "0.3rem 0.6rem",
              fontSize: "11px",
              fontWeight: 800,
              cursor: isInside ? "pointer" : "not-allowed"
            }}
          >
            Exit &amp; Pass 🎯
          </button>
        </div>
      </div>
    );
  }
}
