import express from "express";
import morgan from "morgan";
import helmet from "helmet";

import authRouter from "@/routes/auth.js";
import userRouter from "@/routes/user.js";
import friendRequestRouter from "@/routes/friend-request.js";
import friendRouter from "@/routes/friend.js";

import errorMiddleware from "@/middleware/error.js";
import verifyApiKey from "@/middleware/verify-api-key.js";
import rateLimitMiddleware from "@/middleware/rate-limit.js";
import corsMiddleware from "@/middleware/cors.js";


const app = express();



app.use(helmet());
app.use(corsMiddleware);
app.use(express.json({ limit: "10kb" }));
app.use(morgan("dev"));
app.use(rateLimitMiddleware);
app.use(verifyApiKey);

app.get("/", (req, res) => { res.json({ message: "Messaging API is running" }); });
app.use("/auth", authRouter);
app.use("/u", userRouter);
app.use("/friend-request", friendRequestRouter);
app.use("/friends", friendRouter);


app.use(errorMiddleware);

export default app;