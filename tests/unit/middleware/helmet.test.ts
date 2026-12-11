import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";

import helmet from "helmet";

describe("Helmet middleware", () => {
  it("should set security-related HTTP headers", async () => {
    const app = express();

    app.use(helmet());

    app.get("/", (_req, res) => {
      res.json({ message: "Success" });
    });

    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(response.headers["x-powered-by"]).toBeUndefined();
  });
});