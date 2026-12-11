import cors from "cors";
import { CLIENT_ORIGIN } from "@/config/env.js";

const corsMiddleware = cors({
  origin: CLIENT_ORIGIN,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
});

export default corsMiddleware;