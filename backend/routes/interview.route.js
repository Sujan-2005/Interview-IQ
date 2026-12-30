import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import { createRateLimiter } from "../middlewares/rateLimiter.js";
import {
  analyzeResume,
  finishInterview,
  generateQuestion,
  getAnalytics,
  getDashboardStats,
  getInterviewReport,
  getMyInterviews,
  getMyResumes,
  getResumeById,
  submitAnswer,
  updateResume,
} from "../controllers/interview.controller.js";

const interviewRouter = express.Router();
const aiLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
  message: "Too many AI requests. Please wait a moment before trying again.",
});

interviewRouter.post("/resume", isAuth, aiLimiter, upload.single("file"), analyzeResume);
interviewRouter.get("/resumes", isAuth, getMyResumes);
interviewRouter.get("/resumes/:id", isAuth, getResumeById);
interviewRouter.patch("/resumes/:id", isAuth, updateResume);

interviewRouter.post("/generate-questions", isAuth, aiLimiter, generateQuestion);
interviewRouter.post("/submit-answer", isAuth, aiLimiter, submitAnswer);
interviewRouter.post("/finish", isAuth, finishInterview);

interviewRouter.get("/get-interview", isAuth, getMyInterviews);
interviewRouter.get("/report/:id", isAuth, getInterviewReport);
interviewRouter.get("/dashboard", isAuth, getDashboardStats);
interviewRouter.get("/analytics", isAuth, getAnalytics);

export default interviewRouter;
