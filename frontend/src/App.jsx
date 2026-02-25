import { useState, useEffect } from "react";

function App() {
  const [health, setHealth] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => {
        setHealth(data);
        setLoading(false);
      })
      .catch(() => {
        setHealth({ status: "unreachable" });
        setLoading(false);
      });

    fetch("/api/message")
      .then((r) => r.json())
      .then((data) => setMessage(data.message))
      .catch(() => setMessage("Could not reach backend"));
  }, []);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px", padding: "3rem", maxWidth: "700px", width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🚀</div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 700, marginBottom: "0.5rem", background: "linear-gradient(90deg, #a78bfa, #60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Docker + CI/CD Demo
        </h1>
        <p style={{ color: "#a5b4fc", marginBottom: "2rem", fontSize: "1.1rem" }}>
          React · Node.js · Nginx · Docker · GitHub Actions
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
          <StatusCard title="Backend Health" value={loading ? "Checking..." : health?.status} icon="💚" color={health?.status === "ok" ? "#34d399" : "#f87171"} />
          <StatusCard title="Environment" value={health?.env || "—"} icon="🌍" color="#60a5fa" />
          <StatusCard title="Version" value={health?.version || "—"} icon="🏷️" color="#a78bfa" />
          <StatusCard title="Uptime" value={health?.uptime ? `${Math.round(health.uptime)}s` : "—"} icon="⏱️" color="#fbbf24" />
        </div>

        <div style={{ background: "rgba(167,139,250,0.1)", borderRadius: "12px", padding: "1.5rem", border: "1px solid rgba(167,139,250,0.2)" }}>
          <p style={{ margin: 0, fontSize: "1.2rem", color: "#e0e7ff" }}>
            💬 <em>{message || "Loading message..."}</em>
          </p>
        </div>

        <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          {["Docker", "Nginx", "GitHub Actions", "Node.js", "React"].map((tag) => (
            <span key={tag} style={{ background: "rgba(255,255,255,0.08)", padding: "0.3rem 0.8rem", borderRadius: "999px", fontSize: "0.85rem", color: "#c4b5fd" }}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusCard({ title, value, icon, color }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "1rem", border: "1px solid rgba(255,255,255,0.08)" }}>
      <div style={{ fontSize: "1.8rem" }}>{icon}</div>
      <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "0.3rem" }}>{title}</div>
      <div style={{ fontSize: "1.1rem", fontWeight: 600, color, marginTop: "0.2rem" }}>{value || "—"}</div>
    </div>
  );
}

export default App;
