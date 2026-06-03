import { useState, useEffect, useCallback } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

const EMOTIONS = [
  { id: "joy", emoji: "😊", label: "Joy", color: "#FFD93D", glow: "rgba(255,217,61,0.6)" },
  { id: "peace", emoji: "😌", label: "Peace", color: "#6BCB77", glow: "rgba(107,203,119,0.6)" },
  { id: "wonder", emoji: "🤩", label: "Wonder", color: "#4D96FF", glow: "rgba(77,150,255,0.6)" },
  { id: "anxiety", emoji: "😰", label: "Anxiety", color: "#FF6B6B", glow: "rgba(255,107,107,0.6)" },
  { id: "sadness", emoji: "😔", label: "Sadness", color: "#A78BFA", glow: "rgba(167,139,250,0.6)" },
  { id: "loneliness", emoji: "😴", label: "Lonely", color: "#94A3B8", glow: "rgba(148,163,184,0.6)" },
  { id: "anger", emoji: "😤", label: "Anger", color: "#FF4500", glow: "rgba(255,69,0,0.6)" },
];

function getEmotion(id) {
  return EMOTIONS.find((e) => e.id === id) || EMOTIONS[0];
}

function CityPulseScore({ pins }) {
  const positive = pins.filter((p) => ["joy", "peace", "wonder"].includes(p.emotion)).length;
  const score = pins.length === 0 ? 0 : Math.round((positive / pins.length) * 100);
  const color = score > 60 ? "#6BCB77" : score > 40 ? "#FFD93D" : "#FF6B6B";
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: "2.8rem", fontWeight: 900, color, fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>
        {score}
      </div>
      <div style={{ fontSize: "0.65rem", color: "#64748b", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: 2 }}>
        City Pulse
      </div>
    </div>
  );
}

function EmotionBar({ pins }) {
  const counts = EMOTIONS.map((e) => ({
    ...e,
    count: pins.filter((p) => p.emotion === e.id).length,
  }));
  const max = Math.max(...counts.map((c) => c.count), 1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {counts.map((e) => (
        <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: "0.9rem", width: 20 }}>{e.emoji}</span>
          <div style={{ flex: 1, height: 6, background: "#1e293b", borderRadius: 99, overflow: "hidden" }}>
            <div
              style={{
                width: `${(e.count / max) * 100}%`,
                height: "100%",
                background: e.color,
                borderRadius: 99,
                transition: "width 1s ease",
                boxShadow: `0 0 8px ${e.glow}`,
              }}
            />
          </div>
          <span style={{ fontSize: "0.65rem", color: "#475569", width: 14, textAlign: "right" }}>{e.count}</span>
        </div>
      ))}
    </div>
  );
}

function MapPin({ pin, onClick }) {
  const emotion = getEmotion(pin.emotion);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), Math.random() * 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      onClick={() => onClick(pin)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "absolute",
        left: `${pin.x}%`,
        top: `${pin.y}%`,
        transform: "translate(-50%, -50%)",
        cursor: "pointer",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.5s ease, transform 0.2s ease",
        zIndex: hovered ? 10 : 2,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -8,
          borderRadius: "50%",
          background: emotion.glow,
          animation: "pulseRing 2s ease-out infinite",
          opacity: 0.5,
        }}
      />
      <div
        style={{
          width: hovered ? 20 : 14,
          height: hovered ? 20 : 14,
          borderRadius: "50%",
          background: emotion.color,
          boxShadow: `0 0 12px ${emotion.glow}, 0 0 4px ${emotion.color}`,
          transition: "all 0.2s ease",
          position: "relative",
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: hovered ? "0.7rem" : "0.5rem",
        }}
      >
        {hovered ? emotion.emoji : ""}
      </div>
      {hovered && pin.story && (
        <div
          style={{
            position: "absolute",
            bottom: "calc(100% + 8px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#0f172a",
            border: `1px solid ${emotion.color}40`,
            borderRadius: 8,
            padding: "6px 10px",
            fontSize: "0.7rem",
            color: "#e2e8f0",
            whiteSpace: "normal",
            maxWidth: 160,
            boxShadow: `0 4px 20px ${emotion.glow}`,
            zIndex: 20,
          }}
        >
          <span style={{ color: emotion.color }}>{emotion.emoji} </span>
          {pin.story}
          <div style={{ color: "#475569", fontSize: "0.6rem", marginTop: 2 }}>{pin.time}</div>
        </div>
      )}
    </div>
  );
}

function DropModal({ onClose, onSubmit }) {
  const [selectedEmotion, setSelectedEmotion] = useState(null);
  const [story, setStory] = useState("");

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: 20,
          padding: 28,
          width: "100%",
          maxWidth: 400,
          boxShadow: "0 25px 80px rgba(0,0,0,0.8)",
        }}
      >
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "1.3rem", fontWeight: 800, color: "#f1f5f9", marginBottom: 6 }}>
          How do you feel?
        </div>
        <div style={{ fontSize: "0.75rem", color: "#475569", marginBottom: 20 }}>
          Anonymous · Vanishes in 24h · No account needed
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 20 }}>
          {EMOTIONS.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelectedEmotion(e.id)}
              style={{
                background: selectedEmotion === e.id ? `${e.color}20` : "#1e293b",
                border: `2px solid ${selectedEmotion === e.id ? e.color : "transparent"}`,
                borderRadius: 12,
                padding: "10px 4px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                transition: "all 0.2s",
                boxShadow: selectedEmotion === e.id ? `0 0 16px ${e.glow}` : "none",
              }}
            >
              <span style={{ fontSize: "1.4rem" }}>{e.emoji}</span>
              <span style={{ fontSize: "0.6rem", color: selectedEmotion === e.id ? e.color : "#64748b" }}>{e.label}</span>
            </button>
          ))}
        </div>
        <textarea
          placeholder="One sentence (optional)... what's happening?"
          maxLength={100}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          style={{
            width: "100%",
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: 10,
            padding: "10px 12px",
            color: "#e2e8f0",
            fontSize: "0.8rem",
            resize: "none",
            height: 70,
            fontFamily: "'DM Sans', sans-serif",
            outline: "none",
            boxSizing: "border-box",
          }}
        />
        <div style={{ fontSize: "0.65rem", color: "#334155", textAlign: "right", marginTop: 4 }}>
          {story.length}/100
        </div>
        <button
          onClick={() => selectedEmotion && onSubmit({ emotion: selectedEmotion, story })}
          style={{
            width: "100%",
            marginTop: 16,
            padding: "12px",
            borderRadius: 12,
            border: "none",
            background: selectedEmotion ? getEmotion(selectedEmotion).color : "#1e293b",
            color: selectedEmotion ? "#0f172a" : "#334155",
            fontFamily: "'Syne', sans-serif",
            fontWeight: 700,
            fontSize: "0.9rem",
            cursor: selectedEmotion ? "pointer" : "not-allowed",
            transition: "all 0.3s",
            boxShadow: selectedEmotion ? `0 0 20px ${getEmotion(selectedEmotion).glow}` : "none",
          }}
        >
          Drop My Pulse 🔴
        </button>
      </div>
    </div>
  );
}

export default function PulseApp() {
  const [pins, setPins] = useState([]);
  const [showDrop, setShowDrop] = useState(false);
  const [justDropped, setJustDropped] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);
  const [liveCount, setLiveCount] = useState(0);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Load existing pins from backend
    fetch("http://localhost:5000/api/pins")
      .then((r) => r.json())
      .then((data) => {
        setPins(data);
        setLiveCount(data.length);
      })
      .catch(() => console.log("Backend not connected yet"));

    // Listen for real-time new pins
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("new_pin", (pin) => {
      setPins((prev) => [pin, ...prev.slice(0, 499)]);
      setLiveCount((c) => c + 1);
    });

    return () => {
      socket.off("new_pin");
      socket.off("connect");
      socket.off("disconnect");
    };
  }, []);

  const handleSubmit = useCallback(({ emotion, story }) => {
    const newPin = {
      emotion,
      story,
      x: 20 + Math.random() * 60,
      y: 20 + Math.random() * 60,
      time: "just now",
    };
    socket.emit("drop_pin", newPin);
    setShowDrop(false);
    setJustDropped(true);
    setTimeout(() => setJustDropped(false), 3000);
  }, []);

  const filteredPins = activeFilter ? pins.filter((p) => p.emotion === activeFilter) : pins;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&family=DM+Sans:wght@300;400;500&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #020817; }
        @keyframes pulseRing {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes breathe {
          0%, 100% { opacity: 0.03; }
          50% { opacity: 0.07; }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .drop-btn:hover { transform: scale(1.05) !important; box-shadow: 0 0 40px rgba(255,107,107,0.5) !important; }
        .filter-btn:hover { background: #1e293b !important; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0f172a; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 99px; }
      `}</style>

      <div style={{ height: "100vh", background: "#020817", display: "flex", flexDirection: "column", fontFamily: "'DM Sans', sans-serif", overflow: "hidden" }}>

        {/* Header */}
        <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #0f172a", zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FF6B6B", boxShadow: "0 0 12px rgba(255,107,107,0.8)", animation: "pulseRing 2s ease-out infinite" }} />
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: "1.3rem", color: "#f1f5f9", letterSpacing: "-0.02em" }}>PULSE</span>
            <span style={{ fontSize: "0.65rem", color: "#334155", letterSpacing: "0.1em", marginLeft: 4 }}>CITY MOOD</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: connected ? "#6BCB77" : "#FF6B6B", boxShadow: connected ? "0 0 8px rgba(107,203,119,0.8)" : "none" }} />
            <span style={{ fontSize: "0.7rem", color: "#475569" }}>{liveCount} feeling right now</span>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* Left Sidebar */}
          <div style={{ width: 200, background: "#080f1e", borderRight: "1px solid #0f172a", padding: 16, display: "flex", flexDirection: "column", gap: 20, overflowY: "auto" }}>
            <CityPulseScore pins={pins} />
            <div>
              <div style={{ fontSize: "0.6rem", color: "#334155", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>Emotion Breakdown</div>
              <EmotionBar pins={pins} />
            </div>
            <div>
              <div style={{ fontSize: "0.6rem", color: "#334155", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>Filter Map</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <button className="filter-btn" onClick={() => setActiveFilter(null)} style={{ background: !activeFilter ? "#1e293b" : "transparent", border: "1px solid #1e293b", borderRadius: 8, padding: "6px 10px", color: !activeFilter ? "#f1f5f9" : "#475569", fontSize: "0.7rem", cursor: "pointer", textAlign: "left", transition: "all 0.2s" }}>All emotions</button>
                {EMOTIONS.map((e) => (
                  <button key={e.id} className="filter-btn" onClick={() => setActiveFilter(activeFilter === e.id ? null : e.id)} style={{ background: activeFilter === e.id ? `${e.color}15` : "transparent", border: `1px solid ${activeFilter === e.id ? e.color + "40" : "#1e293b"}`, borderRadius: 8, padding: "6px 10px", color: activeFilter === e.id ? e.color : "#475569", fontSize: "0.7rem", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s" }}>
                    {e.emoji} {e.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Map Area */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`, backgroundSize: "40px 40px", animation: "breathe 4s ease-in-out infinite" }} />
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(77,150,255,0.04) 0%, transparent 70%)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "30%", background: "linear-gradient(to top, rgba(8,15,30,0.8), transparent)", pointerEvents: "none", zIndex: 1 }} />

            {filteredPins.map((pin) => (
              <MapPin key={pin._id || pin.id} pin={pin} onClick={() => {}} />
            ))}

            {pins.length === 0 && (
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", color: "#334155" }}>
                <div style={{ fontSize: "2rem", marginBottom: 8 }}>🔴</div>
                <div style={{ fontSize: "0.8rem" }}>Be the first to drop your pulse!</div>
              </div>
            )}

            <button className="drop-btn" onClick={() => setShowDrop(true)} style={{ position: "absolute", bottom: 28, right: 28, background: "linear-gradient(135deg, #FF6B6B, #FF4500)", border: "none", borderRadius: 16, padding: "14px 22px", color: "#fff", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", zIndex: 10, boxShadow: "0 0 24px rgba(255,107,107,0.4)", transition: "all 0.3s ease", display: "flex", alignItems: "center", gap: 8 }}>
              <span>🔴</span> Drop Your Pulse
            </button>

            {justDropped && (
              <div style={{ position: "absolute", bottom: 90, right: 28, background: "#0f172a", border: "1px solid #6BCB77", borderRadius: 12, padding: "10px 16px", color: "#6BCB77", fontSize: "0.8rem", zIndex: 20, animation: "fadeInUp 0.4s ease", boxShadow: "0 0 20px rgba(107,203,119,0.2)" }}>
                ✓ Your pulse is on the map
              </div>
            )}

            <div style={{ position: "absolute", top: 16, right: 16, background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: "6px 12px", fontSize: "0.7rem", color: "#475569", zIndex: 5 }}>
              {filteredPins.length} pulses visible
            </div>
          </div>

          {/* Right Sidebar - Live Feed */}
          <div style={{ width: 200, background: "#080f1e", borderLeft: "1px solid #0f172a", padding: 16, overflowY: "auto" }}>
            <div style={{ fontSize: "0.6rem", color: "#334155", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 12 }}>Live Feed</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {pins.filter((p) => p.story).slice(0, 12).map((pin, i) => {
                const emotion = getEmotion(pin.emotion);
                return (
                  <div key={pin._id || pin.id} style={{ background: "#0f172a", border: `1px solid ${emotion.color}20`, borderRadius: 10, padding: "8px 10px", animation: i === 0 ? "slideIn 0.4s ease" : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: "0.85rem" }}>{emotion.emoji}</span>
                      <span style={{ fontSize: "0.6rem", color: emotion.color }}>{emotion.label}</span>
                    </div>
                    <div style={{ fontSize: "0.68rem", color: "#94a3b8", lineHeight: 1.4 }}>{pin.story}</div>
                    <div style={{ fontSize: "0.58rem", color: "#334155", marginTop: 4 }}>{pin.time || "recently"}</div>
                  </div>
                );
              })}
              {pins.filter((p) => p.story).length === 0 && (
                <div style={{ fontSize: "0.7rem", color: "#334155", textAlign: "center", marginTop: 20 }}>No stories yet...</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showDrop && <DropModal onClose={() => setShowDrop(false)} onSubmit={handleSubmit} />}
    </>
  );
}