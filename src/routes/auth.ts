import { Router } from "express";
import * as authController from "@/controllers/auth.js";
import  validate  from "@/middleware/validate.js";
import { registerSchema, loginSchema, refreshSchema, logoutSchema, googleLoginSchema } from "@/schemas/auth.js";
import { loginRateLimit, registerRateLimit, refreshRateLimit } from "@/middleware/auth-rate-limit.js";


const authRouter = Router();

authRouter.post("/register", registerRateLimit, validate(registerSchema), authController.register);
authRouter.post("/login", loginRateLimit, validate(loginSchema), authController.login);
authRouter.post("/login/google", loginRateLimit, validate(googleLoginSchema), authController.googleLogin);
authRouter.post("/refresh", refreshRateLimit, validate(refreshSchema), authController.refresh);
authRouter.post("/logout", validate(logoutSchema), authController.logout);

export default authRouter;