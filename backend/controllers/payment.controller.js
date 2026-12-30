import crypto from "crypto";
import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";
import razorpay from "../services/razorpay.service.js";
import { AppError, asyncHandler } from "../utils/appError.js";

export const PLAN_CATALOG = {
  free: {
    id: "free",
    name: "Starter Free",
    amount: 0,
    credits: 100,
    description: "Get started with AI mock interviews and core resume checks.",
    features: [
      "100 AI Interview Credits",
      "Resume Parser & Skill Extraction",
      "Voice & Text Interview Mode",
      "PDF Performance Report",
    ],
  },
  basic: {
    id: "basic",
    name: "Growth Pack",
    amount: 100,
    credits: 150,
    description: "Ideal for focused weekly interview prep and skill tracking.",
    features: [
      "150 AI Interview Credits",
      "Deep Resume Gap Analysis",
      "Full Performance Analytics",
      "Unlimited History Access",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro Career Pack",
    amount: 500,
    credits: 650,
    description: "Best value for intensive job search and multi-round prep.",
    badge: "Popular",
    features: [
      "650 AI Interview Credits",
      "Adaptive Difficulty & Coding Rounds",
      "Priority Multi-Provider AI Engine",
      "Comprehensive PDF & Topic Insights",
    ],
  },
};

export const getPlans = asyncHandler(async (_req, res) => {
  return res.status(200).json(Object.values(PLAN_CATALOG));
});

export const createOrder = asyncHandler(async (req, res) => {
  const { planId } = req.body;
  const plan = PLAN_CATALOG[planId];

  if (!plan || plan.amount <= 0) {
    throw new AppError("Invalid paid plan selected", 400, "INVALID_PLAN");
  }

  if (!razorpay) {
    throw new AppError(
      "Payment gateway is not configured on the server",
      503,
      "PAYMENT_NOT_CONFIGURED"
    );
  }

  const receipt = `rcpt_${req.userId.toString().slice(-6)}_${Date.now()}`;
  const order = await razorpay.orders.create({
    amount: plan.amount * 100,
    currency: "INR",
    receipt,
  });

  await Payment.create({
    userId: req.userId,
    planId: plan.id,
    amount: plan.amount,
    currency: "INR",
    credits: plan.credits,
    receipt,
    razorpayOrderId: order.id,
    status: "created",
  });

  return res.status(201).json({
    id: order.id,
    amount: order.amount,
    currency: order.currency,
    planId: plan.id,
    credits: plan.credits,
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new AppError("Missing payment verification parameters", 400, "VALIDATION_ERROR");
  }

  if (!process.env.RAZORPAY_KEY_SECRET) {
    throw new AppError("Payment verification is not configured", 503, "PAYMENT_NOT_CONFIGURED");
  }

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const actualBuf = Buffer.from(String(razorpay_signature), "utf8");
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    throw new AppError("Invalid payment signature", 400, "INVALID_SIGNATURE");
  }

  const existing = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
  if (!existing) {
    throw new AppError("Payment order not found", 404, "PAYMENT_NOT_FOUND");
  }

  if (existing.userId.toString() !== req.userId.toString()) {
    throw new AppError("Unauthorized payment verification attempt", 403, "FORBIDDEN");
  }

  // Atomic idempotent transition from "created" -> "paid"
  const updatedPayment = await Payment.findOneAndUpdate(
    { _id: existing._id, status: { $ne: "paid" } },
    {
      $set: {
        status: "paid",
        razorpayPaymentId: razorpay_payment_id,
        verifiedAt: new Date(),
      },
    },
    { new: true }
  );

  if (!updatedPayment) {
    const currentUser = await User.findById(req.userId).lean();
    return res.status(200).json({
      success: true,
      alreadyProcessed: true,
      message: "Payment already verified",
      user: currentUser,
    });
  }

  const updatedUser = await User.findByIdAndUpdate(
    existing.userId,
    {
      $inc: { credits: existing.credits },
      $set: { plan: existing.planId },
    },
    { new: true }
  ).lean();

  return res.status(200).json({
    success: true,
    message: "Payment verified and credits added",
    user: updatedUser,
  });
});

export const getPaymentHistory = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return res.status(200).json(payments);
});
