import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
  createOrder,
  getPaymentHistory,
  getPlans,
  verifyPayment,
} from "../controllers/payment.controller.js";
import { createRateLimiter } from "../middlewares/rateLimiter.js";

const paymentRouter = express.Router();
const paymentLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

paymentRouter.get("/plans", getPlans);
paymentRouter.post("/order", isAuth, paymentLimiter, createOrder);
paymentRouter.post("/verify", isAuth, paymentLimiter, verifyPayment);
paymentRouter.get("/history", isAuth, getPaymentHistory);

export default paymentRouter;
