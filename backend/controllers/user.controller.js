import User from "../models/user.model.js";
import { AppError, asyncHandler } from "../utils/appError.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId).lean();
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  return res.status(200).json(user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = {};
  if (typeof req.body.name === "string" && req.body.name.trim().length >= 2) {
    allowed.name = req.body.name.trim().slice(0, 120);
  }
  if (typeof req.body.targetRole === "string") {
    allowed.targetRole = req.body.targetRole.trim().slice(0, 120);
  }
  if (typeof req.body.experienceLevel === "string") {
    allowed.experienceLevel = req.body.experienceLevel.trim().slice(0, 60);
  }
  if (typeof req.body.bio === "string") {
    allowed.bio = req.body.bio.trim().slice(0, 500);
  }
  if (Array.isArray(req.body.skills)) {
    allowed.skills = req.body.skills
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 30);
  }
  if (req.body.preferences && typeof req.body.preferences === "object") {
    const prefs = req.body.preferences;
    allowed.preferences = {
      defaultMode: ["Technical", "HR", "Behavioral", "Coding", "Resume-based"].includes(prefs.defaultMode)
        ? prefs.defaultMode
        : "Technical",
      defaultDifficulty: ["Beginner", "Intermediate", "Advanced"].includes(prefs.defaultDifficulty)
        ? prefs.defaultDifficulty
        : "Intermediate",
      voiceGender: ["female", "male"].includes(prefs.voiceGender) ? prefs.voiceGender : "female",
      emailNotifications: Boolean(prefs.emailNotifications),
    };
  }

  const user = await User.findByIdAndUpdate(req.userId, { $set: allowed }, { new: true }).lean();
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  return res.status(200).json(user);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    throw new AppError("New password must be at least 8 characters", 400, "VALIDATION_ERROR");
  }

  const user = await User.findById(req.userId).select("+passwordHash");
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.passwordHash) {
    if (!currentPassword || !verifyPassword(currentPassword, user.passwordHash)) {
      throw new AppError("Current password is incorrect", 401, "INVALID_PASSWORD");
    }
  }

  user.passwordHash = hashPassword(newPassword);
  await user.save();

  return res.status(200).json({ success: true, message: "Password updated successfully" });
});
