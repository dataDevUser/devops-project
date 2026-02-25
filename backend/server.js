const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const ENV = process.env.NODE_ENV || "development";
const VERSION = process.env.APP_VERSION || "1.0.0";

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    env: ENV,
    version: VERSION,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Sample message endpoint
app.get("/api/message", (req, res) => {
  const messages = [
    "Deployed successfully with Docker & GitHub Actions! 🎉",
    "CI/CD pipeline running like a charm ✅",
    "Container orchestration at its finest 🐳",
    "From code to production in seconds 🚀",
  ];
  const msg = messages[Math.floor(Math.random() * messages.length)];
  res.json({ message: msg, version: VERSION });
});

// Readiness probe
app.get("/api/ready", (req, res) => {
  res.json({ ready: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Backend running on port ${PORT} [${ENV}]`);
});
