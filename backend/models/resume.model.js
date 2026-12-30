import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    targetRole: {
      type: String,
      trim: true,
      default: "",
    },
    resumeText: {
      type: String,
      required: true,
    },
    extracted: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      education: { type: [String], default: [] },
      role: { type: String, default: "" },
      experience: { type: String, default: "" },
      technicalSkills: { type: [String], default: [] },
      programmingLanguages: { type: [String], default: [] },
      frameworks: { type: [String], default: [] },
      projects: { type: [String], default: [] },
      experienceDetails: { type: [String], default: [] },
      certifications: { type: [String], default: [] },
    },
    analysis: {
      atsScore: { type: Number, default: 0, min: 0, max: 100 },
      roleRelevance: { type: String, default: "" },
      strengths: { type: [String], default: [] },
      missingSkills: { type: [String], default: [] },
      areasToImprove: { type: [String], default: [] },
      suggestions: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

resumeSchema.index({ userId: 1, createdAt: -1 });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
