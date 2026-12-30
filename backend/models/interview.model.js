import mongoose from "mongoose";

const questionsSchema = new mongoose.Schema({
  question: { type: String, required: true },
  category: { type: String, default: "Technical" },
  difficulty: { type: String, default: "medium" },
  timeLimit: { type: Number, default: 90 },
  answer: { type: String, default: "" },
  timeTaken: { type: Number, default: 0 },
  feedback: { type: String, default: "" },
  detailedFeedback: { type: String, default: "" },
  score: { type: Number, default: 0, min: 0, max: 10 },
  confidence: { type: Number, default: 0, min: 0, max: 10 },
  communication: { type: Number, default: 0, min: 0, max: 10 },
  correctness: { type: Number, default: 0, min: 0, max: 10 },
  problemSolving: { type: Number, default: 0, min: 0, max: 10 },
  conceptualUnderstanding: { type: Number, default: 0, min: 0, max: 10 },
  behavioral: { type: Number, default: 0, min: 0, max: 10 },
  clarity: { type: Number, default: 0, min: 0, max: 10 },
  strengths: { type: [String], default: [] },
  weaknesses: { type: [String], default: [] },
  missingConcepts: { type: [String], default: [] },
  suggestedImprovements: { type: [String], default: [] },
  idealAnswer: { type: String, default: "" },
  evaluatedAt: { type: Date },
});

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    experience: {
      type: String,
      required: true,
      trim: true,
    },
    mode: {
      type: String,
      enum: ["HR", "Technical", "Behavioral", "Coding", "Resume-based", "Custom"],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Intermediate",
    },
    questionCount: {
      type: Number,
      default: 5,
      min: 3,
      max: 12,
    },
    durationMinutes: {
      type: Number,
      default: 15,
    },
    rubricVersion: {
      type: String,
      default: "2.0",
    },
    resumeText: {
      type: String,
      default: "",
    },
    skills: {
      type: [String],
      default: [],
    },
    projects: {
      type: [String],
      default: [],
    },
    questions: [questionsSchema],
    finalScore: { type: Number, default: 0, min: 0, max: 10 },
    totalTimeSpent: { type: Number, default: 0 },
    scoreBreakdown: {
      technicalCorrectness: { type: Number, default: 0 },
      problemSolving: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      conceptualUnderstanding: { type: Number, default: 0 },
      behavioral: { type: Number, default: 0 },
      clarity: { type: Number, default: 0 },
      confidence: { type: Number, default: 0 },
    },
    summary: {
      overallFeedback: { type: String, default: "" },
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      recommendedTopics: { type: [String], default: [] },
    },
    status: {
      type: String,
      enum: ["Incompleted", "completed"],
      default: "Incompleted",
    },
  },
  { timestamps: true }
);

interviewSchema.index({ userId: 1, createdAt: -1 });
interviewSchema.index({ userId: 1, status: 1 });

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
