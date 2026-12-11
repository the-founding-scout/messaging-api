import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";

import corsMiddleware from "@/middleware/cors.js";

describe("CORS middleware", () => {
  const app = express();

  app.use(corsMiddleware);

  app.get("/", (_req, res) => {
    res.json({ message: "Success" });
  });

  it("should allow requests from the configured origin", async () => {
    const response = await request(app)
      .get("/")
      .set("Origin", process.env.CLIENT_ORIGIN!);

    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"])
      .toBe(process.env.CLIENT_ORIGIN);
  });

  it("should not allow requests from an unconfigured origin", async () => {
    const response = await request(app)
      .get("/")
      .set("Origin", "https://malicious.example");

    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"])
      .not.toBe("https://malicious.example");
  });

  it("should handle preflight OPTIONS requests", async () => {
    const response = await request(app)
      .options("/")
      .set("Origin", process.env.CLIENT_ORIGIN!)
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "content-type,x-api-key");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"])
      .toBe(process.env.CLIENT_ORIGIN);
    expect(response.headers["access-control-allow-methods"]).toBeDefined();
  });
});