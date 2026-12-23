// These tests run without a database: they cover routing, validation and auth.
process.env.JWT_SECRET = "test-secret";
const request = require("supertest");
const app = require("../src/app");
const { signToken } = require("../src/middleware/auth");

describe("API basics", () => {
  it("GET /api/health returns ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("unknown routes return 404", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
  });
});

describe("Auth", () => {
  it("rejects a register request with a short password", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Sami", email: "sami@example.com", password: "123" });
    expect(res.status).toBe(400);
  });

  it("rejects a register request with an invalid email", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Sami", email: "not-an-email", password: "12345678" });
    expect(res.status).toBe(400);
  });
});

describe("Protected task routes", () => {
  it("returns 401 without a token", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.status).toBe(401);
  });

  it("returns 401 with an invalid token", async () => {
    const res = await request(app).get("/api/tasks").set("Authorization", "Bearer wrong");
    expect(res.status).toBe(401);
  });

  it("signs tokens that carry the user id", () => {
    const jwt = require("jsonwebtoken");
    const token = signToken("abc123");
    expect(jwt.verify(token, "test-secret").sub).toBe("abc123");
  });
});
