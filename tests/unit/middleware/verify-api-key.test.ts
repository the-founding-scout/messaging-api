import request from "supertest";
import { describe, it, expect } from "vitest";
import app from "@/app.js";

describe("API key middleware", () => {
  it("should reject requests without an API key", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(401);
  });
});