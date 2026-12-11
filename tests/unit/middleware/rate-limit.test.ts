
import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";

import rateLimitMiddleware from "@/middleware/rate-limit.js";

describe("Rate limit middleware", () => {
  it("should allow requests within the configured limit", async () => {
    const app = express();

    app.use(rateLimitMiddleware);
    app.get("/", (_req, res) => {
      res.json({ message: "Success" });
    });

    const response = await request(app).get("/");

    expect(response.status).toBe(200);
  });

  it("should reject requests exceeding the configured limit", async () => {
    const app = express();

    app.use(rateLimitMiddleware);
    app.get("/", (_req, res) => {
      res.json({ message: "Success" });
    });

    // The middleware allows 100 requests per 15 minutes.
    for (let i = 0; i < 100; i++) {
      await request(app).get("/");
    }

    const response = await request(app).get("/");

    expect(response.status).toBe(429);
    expect(response.body).toEqual({
      message: "Too many requests. Please try again later.",
    });
  });
});
