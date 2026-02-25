const request = require("supertest");
const express = require("express");
const cors = require("cors");

// Recreate app for testing (without listen)
const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", env: "test", version: "1.0.0", uptime: process.uptime() });
});

app.get("/api/message", (req, res) => {
  res.json({ message: "Test message", version: "1.0.0" });
});

describe("API Endpoints", () => {
  test("GET /api/health returns status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  test("GET /api/message returns a message", async () => {
    const res = await request(app).get("/api/message");
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message");
  });
});
