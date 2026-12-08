import request from "supertest";

import app from "../../src/app.js";
import { API_KEY } from "../../src/config/env.js";

export const api = {
  get: (path: string) =>
    request(app).get(path).set("x-api-key", API_KEY),

  post: (path: string) =>
    request(app).post(path).set("x-api-key", API_KEY),

  patch: (path: string) =>
    request(app).patch(path).set("x-api-key", API_KEY),

  delete: (path: string) =>
    request(app).delete(path).set("x-api-key", API_KEY),
};
