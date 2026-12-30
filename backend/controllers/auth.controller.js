import crypto from "crypto";
import genToken from "../config/token.js";
import User from "../models/user.model.js";
import { AppError, asyncHandler } from "../utils/appError.js";
import { verifyFirebaseIdToken } from "../utils/firebaseVerify.js";
import { hashPassword, hashResetToken, verifyPassword } from "../utils/password.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  credits: user.credits,
  plan: user.plan,
  authProvider: user.authProvider,
  avatar: user.avatar,
  targetRole: user.targetRole,
  experienceLevel: user.experienceLevel,
  bio: user.bio,
  skills: user.skills,
  preferences: user.preferences,
  createdAt: user.createdAt,
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  const verified = await verifyFirebaseIdToken(idToken);

  let user = await User.findOne({ email: verified.email });
  if (!user) {
    user = await User.create({
      name: verified.name,
      email: verified.email,
      avatar: verified.picture,
      authProvider: "google",
    });
  } else if (verified.picture && !user.avatar) {
    user.avatar = verified.picture;
    await user.save();
  }

  const token = genToken(user._id);
  res.cookie("token", token, cookieOptions);

  return res.status(200).json({
    ...sanitizeUser(user),
    token,
  });
});

export const register = asyncHandler(async (req, res) => {
  const name = req.body?.name?.trim();
  const email = req.body?.email?.trim().toLowerCase();
  const password = req.body?.password;

  if (!name || name.length < 2) {
    throw new AppError("Name must be at least 2 characters", 400, "VALIDATION_ERROR");
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Please enter a valid email address", 400, "VALIDATION_ERROR");
  }
  if (!password || password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400, "VALIDATION_ERROR");
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError("An account with this email already exists", 409, "EMAIL_EXISTS");
  }

  const user = await User.create({
    name,
    email,
    passwordHash: hashPassword(password),
    authProvider: "local",
  });

  const token = genToken(user._id);
  res.cookie("token", token, cookieOptions);

  return res.status(201).json({
    ...sanitizeUser(user),
    token,
  });
});

export const login = asyncHandler(async (req, res) => {
  const email = req.body?.email?.trim().toLowerCase();
  const password = req.body?.password;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400, "VALIDATION_ERROR");
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (!user.passwordHash) {
    throw new AppError(
      "This account uses Google Sign-In. Please continue with Google.",
      400,
      "USE_GOOGLE_AUTH"
    );
  }

  const isMatch = verifyPassword(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const token = genToken(user._id);
  res.cookie("token", token, cookieOptions);

  return res.status(200).json({
    ...sanitizeUser(user),
    token,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = req.body?.email?.trim().toLowerCase();
  if (!email) {
    throw new AppError("Email is required", 400, "VALIDATION_ERROR");
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(200).json({
      success: true,
      message: "If an account exists for that email, a reset token has been generated.",
    });
  }

  const rawToken = crypto.randomBytes(24).toString("hex");
  user.resetTokenHash = hashResetToken(rawToken);
  user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const payload = {
    success: true,
    message: "Password reset instructions generated. Use the reset token within 15 minutes.",
  };

  if (process.env.NODE_ENV !== "production") {
    payload.devResetToken = rawToken;
  }

  return res.status(200).json(payload);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const token = req.body?.token?.trim();
  const newPassword = req.body?.newPassword;

  if (!token || !newPassword || newPassword.length < 8) {
    throw new AppError(
      "Valid reset token and a new password (min 8 characters) are required",
      400,
      "VALIDATION_ERROR"
    );
  }

  const tokenHash = hashResetToken(token);
  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpires: { $gt: new Date() },
  }).select("+resetTokenHash +resetTokenExpires +passwordHash");

  if (!user) {
    throw new AppError("Reset token is invalid or has expired", 400, "INVALID_RESET_TOKEN");
  }

  user.passwordHash = hashPassword(newPassword);
  user.authProvider = "local";
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  return res.status(200).json({
    success: true,
    message: "Password has been reset successfully. You can now sign in.",
  });
});

export const logOut = asyncHandler(async (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  return res.status(200).json({ success: true, message: "Logged out successfully" });
});
