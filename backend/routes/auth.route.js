import express from "express";
import {
  forgotPassword,
  googleAuth,
  login,
  logOut,
  register,
  resetPassword,
} from "../controllers/auth.controller.js";
import { createRateLimiter } from "../middlewares/rateLimiter.js";

const authRouter = express.Router();
const authLimiter = createRateLimiter({ windowMs: 60_000, max: 25 });

authRouter.post("/google", authLimiter, googleAuth);
authRouter.post("/register", authLimiter, register);
authRouter.post("/login", authLimiter, login);
authRouter.post("/forgot-password", authLimiter, forgotPassword);
authRouter.post("/reset-password", authLimiter, resetPassword);
authRouter.get("/logout", logOut);

export default authRouter;
