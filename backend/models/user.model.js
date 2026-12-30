import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    authProvider: {
      type: String,
      enum: ["google", "local"],
      default: "google",
    },
    credits: {
      type: Number,
      default: 100,
      min: 0,
    },
    plan: {
      type: String,
      enum: ["free", "basic", "pro"],
      default: "free",
    },
    avatar: {
      type: String,
      default: "",
    },
    targetRole: {
      type: String,
      trim: true,
      default: "",
    },
    experienceLevel: {
      type: String,
      trim: true,
      default: "",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    skills: {
      type: [String],
      default: [],
    },
    preferences: {
      defaultMode: {
        type: String,
        default: "Technical",
      },
      defaultDifficulty: {
        type: String,
        default: "Intermediate",
      },
      voiceGender: {
        type: String,
        enum: ["female", "male"],
        default: "female",
      },
      emailNotifications: {
        type: Boolean,
        default: true,
      },
    },
    resetTokenHash: {
      type: String,
      select: false,
    },
    resetTokenExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
