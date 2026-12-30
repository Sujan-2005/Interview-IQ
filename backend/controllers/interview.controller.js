import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAiJson } from "../services/openRouter.service.js";
import {
  RUBRIC_VERSION,
  isHrLikeMode,
  validateAndScoreEvaluation,
  validateGeneratedQuestions,
  validateResumeAnalysis,
} from "../services/evaluation.service.js";
import User from "../models/user.model.js";
import Interview from "../models/interview.model.js";
import Resume from "../models/resume.model.js";
import { AppError, asyncHandler } from "../utils/appError.js";

const assertOwnership = (doc, userId, resourceName = "Resource") => {
  if (!doc) {
    throw new AppError(`${resourceName} not found`, 404, "NOT_FOUND");
  }
  if (doc.userId.toString() !== userId.toString()) {
    throw new AppError(`You do not have access to this ${resourceName.toLowerCase()}`, 403, "FORBIDDEN");
  }
};

export const analyzeResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("Please upload a PDF resume file", 400, "FILE_REQUIRED");
  }

  const filepath = req.file.path;
  const targetRole = req.body?.targetRole?.trim() || "";
  let resumeText = "";

  try {
    const fileBuffer = await fs.promises.readFile(filepath);
    const uint8Array = new Uint8Array(fileBuffer);
    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const pageText = content.items.map((item) => item.str).join(" ");
      resumeText += pageText + "\n";
    }

    resumeText = resumeText.replace(/\s+/g, " ").trim();
    if (!resumeText || resumeText.length < 40) {
      throw new AppError(
        "Could not extract readable text from this PDF. Please upload a text-based PDF.",
        400,
        "EMPTY_PDF"
      );
    }

    const messages = [
      {
        role: "system",
        content: `You are an accurate ATS and technical resume analyzer.
Extract ONLY facts explicitly present in the resume text. Do NOT invent skills, companies, certifications, or experience.
If a field is not present in the resume, return "" or [].
${targetRole ? `Evaluate relevance specifically for target role: "${targetRole}".` : ""}

Return strictly valid JSON matching this schema:
{
  "extracted": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "education": ["string"],
    "role": "inferred primary role string",
    "experience": "e.g. 2 years or Fresher",
    "technicalSkills": ["string"],
    "programmingLanguages": ["string"],
    "frameworks": ["string"],
    "projects": ["project name - brief summary"],
    "experienceDetails": ["role at company - key impact"],
    "certifications": ["string"]
  },
  "analysis": {
    "atsScore": number (0-100),
    "roleRelevance": "1-2 sentence assessment",
    "strengths": ["string"],
    "missingSkills": ["string"],
    "areasToImprove": ["string"],
    "suggestions": ["actionable improvement"]
  }
}`,
      },
      {
        role: "user",
        content: resumeText.slice(0, 14000),
      },
    ];

    const validated = await askAiJson(messages, validateResumeAnalysis);

    const savedResume = await Resume.create({
      userId: req.userId,
      fileName: req.file.originalname,
      targetRole,
      resumeText: resumeText.slice(0, 20000),
      extracted: validated.extracted,
      analysis: validated.analysis,
    });

    const combinedSkills = Array.from(
      new Set([
        ...validated.extracted.technicalSkills,
        ...validated.extracted.programmingLanguages,
        ...validated.extracted.frameworks,
      ])
    );

    return res.status(200).json({
      resumeId: savedResume._id,
      fileName: savedResume.fileName,
      role: validated.extracted.role,
      experience: validated.extracted.experience,
      projects: validated.extracted.projects,
      skills: combinedSkills,
      extracted: validated.extracted,
      analysis: validated.analysis,
      resumeText: savedResume.resumeText,
    });
  } finally {
    if (filepath && fs.existsSync(filepath)) {
      fs.unlink(filepath, () => {});
    }
  }
});

export const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .select("fileName targetRole extracted analysis createdAt")
    .limit(20)
    .lean();
  return res.status(200).json(resumes);
});

export const getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id).lean();
  assertOwnership(resume, req.userId, "Resume");
  return res.status(200).json(resume);
});

export const updateResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  assertOwnership(resume, req.userId, "Resume");

  if (req.body.extracted && typeof req.body.extracted === "object") {
    const ext = req.body.extracted;
    if (typeof ext.name === "string") resume.extracted.name = ext.name.trim();
    if (typeof ext.email === "string") resume.extracted.email = ext.email.trim();
    if (typeof ext.phone === "string") resume.extracted.phone = ext.phone.trim();
    if (typeof ext.role === "string") resume.extracted.role = ext.role.trim();
    if (typeof ext.experience === "string") resume.extracted.experience = ext.experience.trim();
    if (Array.isArray(ext.technicalSkills)) resume.extracted.technicalSkills = ext.technicalSkills.map(String);
    if (Array.isArray(ext.programmingLanguages)) resume.extracted.programmingLanguages = ext.programmingLanguages.map(String);
    if (Array.isArray(ext.frameworks)) resume.extracted.frameworks = ext.frameworks.map(String);
    if (Array.isArray(ext.projects)) resume.extracted.projects = ext.projects.map(String);
    if (Array.isArray(ext.education)) resume.extracted.education = ext.education.map(String);
    if (Array.isArray(ext.certifications)) resume.extracted.certifications = ext.certifications.map(String);
  }

  await resume.save();
  return res.status(200).json(resume);
});

export const generateQuestion = asyncHandler(async (req, res) => {
  const role = req.body?.role?.trim();
  const experience = req.body?.experience?.trim();
  const mode = req.body?.mode?.trim() || "Technical";
  const difficulty = ["Beginner", "Intermediate", "Advanced"].includes(req.body?.difficulty)
    ? req.body.difficulty
    : "Intermediate";
  const questionCount = Math.min(12, Math.max(3, Number(req.body?.questionCount) || 5));
  const durationMinutes = Math.min(60, Math.max(5, Number(req.body?.durationMinutes) || 15));
  const customTopic = req.body?.customTopic?.trim() || "";

  if (!role || !experience) {
    throw new AppError("Role and Experience are required", 400, "VALIDATION_ERROR");
  }

  const allowedModes = ["HR", "Technical", "Behavioral", "Coding", "Resume-based", "Custom"];
  if (!allowedModes.includes(mode)) {
    throw new AppError("Invalid interview mode selected", 400, "VALIDATION_ERROR");
  }

  const user = await User.findById(req.userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  let resumeText = req.body?.resumeText?.trim() || "";
  let projects = Array.isArray(req.body?.projects) ? req.body.projects : [];
  let skills = Array.isArray(req.body?.skills) ? req.body.skills : [];
  let resumeId = undefined;

  if (req.body?.resumeId) {
    const resume = await Resume.findById(req.body.resumeId).lean();
    assertOwnership(resume, req.userId, "Resume");
    resumeId = resume._id;
    if (!resumeText) resumeText = resume.resumeText || "";
    if (!projects.length) projects = resume.extracted?.projects || [];
    if (!skills.length) {
      skills = Array.from(
        new Set([
          ...(resume.extracted?.technicalSkills || []),
          ...(resume.extracted?.programmingLanguages || []),
          ...(resume.extracted?.frameworks || []),
        ])
      );
    }
  }

  // Fetch recent questions for this user+role to prevent duplicates
  const recentInterviews = await Interview.find({ userId: req.userId, role })
    .sort({ createdAt: -1 })
    .limit(3)
    .select("questions.question")
    .lean();
  const previousQuestions = recentInterviews
    .flatMap((i) => i.questions.map((q) => q.question))
    .slice(0, 15);

  const messages = [
    {
      role: "system",
      content: `You are a senior interviewer conducting a realistic ${mode} interview at the ${difficulty} level.
Generate exactly ${questionCount} distinct, non-repetitive interview questions tailored to the candidate's role, experience, skills, and projects.

Rules:
- Each question must be clear, conversational, practical, and 15 to 35 words long.
- Progress difficulty naturally across the ${questionCount} questions appropriate for "${difficulty}" level.
- Do NOT repeat any of these previously asked questions: ${previousQuestions.length ? JSON.stringify(previousQuestions) : "None"}.
${mode === "Resume-based" ? "- Ground every question in the candidate's actual projects, skills, or experience." : ""}
${mode === "Coding" ? "- Focus on algorithmic thinking, data structures, time/space complexity, and debugging scenarios." : ""}
${mode === "Behavioral" || mode === "HR" ? "- Focus on STAR-method behavioral scenarios, teamwork, ownership, and communication." : ""}
${mode === "Custom" && customTopic ? `- Focus specifically on: ${customTopic}` : ""}

Return strictly valid JSON:
{
  "questions": [
    {
      "question": "string",
      "category": "${mode}",
      "difficulty": "easy | medium | hard"
    }
  ]
}`,
    },
    {
      role: "user",
      content: JSON.stringify({
        role,
        experience,
        mode,
        difficulty,
        customTopic,
        skills: skills.slice(0, 20),
        projects: projects.slice(0, 8),
        resumeExcerpt: resumeText.slice(0, 4000),
      }),
    },
  ];

  const generated = await askAiJson(messages, (parsed) =>
    validateGeneratedQuestions(parsed, questionCount, mode)
  );

  const baseTimePerQuestion = Math.min(
    300,
    Math.max(60, Math.round((durationMinutes * 60) / generated.length))
  );

  const interview = await Interview.create({
    userId: user._id,
    resumeId,
    role,
    experience,
    mode,
    difficulty,
    questionCount: generated.length,
    durationMinutes,
    rubricVersion: RUBRIC_VERSION,
    resumeText: resumeText.slice(0, 12000),
    skills: skills.slice(0, 25),
    projects: projects.slice(0, 10),
    questions: generated.map((q, idx) => {
      const ratio = generated.length > 1 ? idx / (generated.length - 1) : 0.5;
      const multiplier = ratio < 0.34 ? 0.85 : ratio < 0.67 ? 1.0 : 1.2;
      return {
        question: q.question,
        category: q.category || mode,
        difficulty: q.difficulty,
        timeLimit: Math.round(baseTimePerQuestion * multiplier),
      };
    }),
  });

  return res.status(201).json({
    interviewId: interview._id,
    creditsLeft: user.credits,
    userName: user.name,
    role: interview.role,
    mode: interview.mode,
    difficulty: interview.difficulty,
    durationMinutes: interview.durationMinutes,
    questions: interview.questions,
  });
});

export const submitAnswer = asyncHandler(async (req, res) => {
  const { interviewId, questionIndex, answer, timeTaken } = req.body;

  if (!interviewId || questionIndex === undefined || questionIndex === null) {
    throw new AppError("interviewId and questionIndex are required", 400, "VALIDATION_ERROR");
  }

  const interview = await Interview.findById(interviewId);
  assertOwnership(interview, req.userId, "Interview");

  if (interview.status === "completed") {
    throw new AppError("This interview is already completed", 400, "INTERVIEW_COMPLETED");
  }

  const idx = Number(questionIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= interview.questions.length) {
    throw new AppError("Invalid question index", 400, "INVALID_QUESTION_INDEX");
  }

  const question = interview.questions[idx];
  const cleanAnswer = typeof answer === "string" ? answer.trim() : "";
  const safeTimeTaken = Math.max(0, Number(timeTaken) || 0);
  question.timeTaken = safeTimeTaken;

  if (!cleanAnswer) {
    question.answer = "";
    question.score = 0;
    question.correctness = 0;
    question.problemSolving = 0;
    question.conceptualUnderstanding = 0;
    question.communication = 0;
    question.behavioral = 0;
    question.clarity = 0;
    question.confidence = 0;
    question.feedback = "No answer was submitted for this question.";
    question.detailedFeedback = "Try to provide at least a structured outline even when unsure.";
    question.weaknesses = ["No response provided"];
    question.evaluatedAt = new Date();

    await interview.save();
    return res.status(200).json({
      score: 0,
      feedback: question.feedback,
      evaluation: question,
    });
  }

  const hrMode = isHrLikeMode(interview.mode);

  const messages = [
    {
      role: "system",
      content: `You are an objective senior ${interview.mode} interviewer evaluating a candidate's text/transcribed answer.
Role: ${interview.role} (${interview.experience}, ${interview.difficulty} level).

Strict Evaluation Rules:
- Do NOT reward irrelevant fluff, buzzword stuffing, or off-topic text.
- Do NOT penalize concise answers if they are accurate and complete.
- Accept technically equivalent explanations and valid alternative approaches.
- Clearly distinguish partially correct answers (4-6) from incorrect/irrelevant ones (0-3).
- Do NOT claim to measure actual vocal/emotional confidence from text alone; score "confidence" only as structural decisiveness & clarity of phrasing.

Score each dimension from 0 to 10 (decimals allowed):
${
  hrMode
    ? `- communication (0-10): clarity of expression, tone, vocabulary
- behavioral (0-10): concrete situation/action/result (STAR) evidence
- clarity (0-10): logical flow and conciseness
- confidence (0-10): decisiveness and ownership in phrasing (text-only proxy)`
    : `- correctness (0-10): technical accuracy and completeness
- problemSolving (0-10): structured approach, edge cases, trade-offs
- conceptualUnderstanding (0-10): grasp of underlying principles
- communication (0-10): clarity and organization of explanation`
}

Return strictly valid JSON:
{
  "correctness": number,
  "problemSolving": number,
  "conceptualUnderstanding": number,
  "communication": number,
  "behavioral": number,
  "clarity": number,
  "confidence": number,
  "feedback": "1-2 concise sentences of direct interviewer feedback",
  "detailedFeedback": "2-4 sentences explaining what worked and what to improve",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "missingConcepts": ["string"],
  "suggestedImprovements": ["string"],
  "idealAnswer": "concise model answer (3-5 sentences)"
}`,
    },
    {
      role: "user",
      content: `Question (${question.difficulty}): ${question.question}\n\nCandidate Answer:\n${cleanAnswer.slice(0, 6000)}`,
    },
  ];

  const evaluated = await askAiJson(messages, (parsed) =>
    validateAndScoreEvaluation(parsed, interview.mode)
  );

  question.answer = cleanAnswer;
  question.score = evaluated.score;
  question.correctness = evaluated.correctness;
  question.problemSolving = evaluated.problemSolving;
  question.conceptualUnderstanding = evaluated.conceptualUnderstanding;
  question.communication = evaluated.communication;
  question.behavioral = evaluated.behavioral;
  question.clarity = evaluated.clarity;
  question.confidence = evaluated.confidence;
  question.feedback = evaluated.feedback;
  question.detailedFeedback = evaluated.detailedFeedback;
  question.strengths = evaluated.strengths;
  question.weaknesses = evaluated.weaknesses;
  question.missingConcepts = evaluated.missingConcepts;
  question.suggestedImprovements = evaluated.suggestedImprovements;
  question.idealAnswer = evaluated.idealAnswer;
  question.evaluatedAt = new Date();

  await interview.save();

  return res.status(200).json({
    score: evaluated.score,
    feedback: evaluated.feedback,
    evaluation: question,
  });
});

const buildReportPayload = (interview) => {
  const questions = interview.questions || [];
  const total = questions.length || 1;

  const avg = (key) =>
    Math.round((questions.reduce((acc, q) => acc + (Number(q[key]) || 0), 0) / total) * 10) / 10;

  const finalScore = Math.round((questions.reduce((acc, q) => acc + (Number(q.score) || 0), 0) / total) * 10) / 10;

  return {
    interviewId: interview._id,
    role: interview.role,
    experience: interview.experience,
    mode: interview.mode,
    difficulty: interview.difficulty,
    durationMinutes: interview.durationMinutes,
    rubricVersion: interview.rubricVersion || "2.0",
    createdAt: interview.createdAt,
    status: interview.status,
    finalScore,
    confidence: avg("confidence"),
    communication: avg("communication"),
    correctness: avg("correctness"),
    scoreBreakdown: {
      technicalCorrectness: avg("correctness"),
      problemSolving: avg("problemSolving"),
      communication: avg("communication"),
      conceptualUnderstanding: avg("conceptualUnderstanding"),
      behavioral: avg("behavioral"),
      clarity: avg("clarity"),
      confidence: avg("confidence"),
    },
    summary: interview.summary || {
      overallFeedback: "",
      strengths: [],
      weaknesses: [],
      recommendedTopics: [],
    },
    questionWiseScore: questions,
  };
};

export const finishInterview = asyncHandler(async (req, res) => {
  const { interviewId } = req.body;
  if (!interviewId) {
    throw new AppError("interviewId is required", 400, "VALIDATION_ERROR");
  }

  const interview = await Interview.findById(interviewId);
  assertOwnership(interview, req.userId, "Interview");

  const report = buildReportPayload(interview);
  const allStrengths = Array.from(
    new Set(interview.questions.flatMap((q) => q.strengths || []))
  ).slice(0, 6);
  const allWeaknesses = Array.from(
    new Set(interview.questions.flatMap((q) => q.weaknesses || []))
  ).slice(0, 6);
  const recommendedTopics = Array.from(
    new Set(interview.questions.flatMap((q) => q.missingConcepts || []))
  ).slice(0, 8);

  const overallFeedback =
    report.finalScore >= 8
      ? "Strong performance across core concepts and communication. Focus on edge-case precision and concise delivery."
      : report.finalScore >= 5
      ? "Solid foundation with room to deepen technical accuracy and structure answers with concrete examples."
      : "Needs targeted practice on fundamentals and structured problem-solving. Review the ideal answers and missing concepts below.";

  interview.finalScore = report.finalScore;
  interview.totalTimeSpent = interview.questions.reduce(
    (sum, q) => sum + (Number(q.timeTaken) || 0),
    0
  );
  interview.scoreBreakdown = report.scoreBreakdown;
  interview.summary = {
    overallFeedback,
    strengths: allStrengths,
    weaknesses: allWeaknesses,
    recommendedTopics,
  };
  interview.status = "completed";

  await interview.save();

  return res.status(200).json(buildReportPayload(interview));
});

export const getMyInterviews = asyncHandler(async (req, res) => {
  const filter = { userId: req.userId };
  if (req.query.status && ["Incompleted", "completed"].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.mode) {
    filter.mode = req.query.mode;
  }

  const interviews = await Interview.find(filter)
    .sort({ createdAt: -1 })
    .select("role experience mode difficulty finalScore status createdAt questionCount durationMinutes")
    .lean();

  return res.status(200).json(interviews);
});

export const getInterviewReport = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id).lean();
  assertOwnership(interview, req.userId, "Interview");
  return res.status(200).json(buildReportPayload(interview));
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [user, interviews, resumeCount] = await Promise.all([
    User.findById(req.userId).lean(),
    Interview.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select(
        "role experience mode difficulty finalScore status createdAt totalTimeSpent durationMinutes scoreBreakdown questions.missingConcepts questions.suggestedImprovements"
      )
      .lean(),
    Resume.countDocuments({ userId: req.userId }),
  ]);

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  const completed = interviews.filter((i) => i.status === "completed");
  const totalInterviews = interviews.length;
  const completedCount = completed.length;

  const averageScore = completedCount
    ? Math.round(
        (completed.reduce((sum, i) => sum + (Number(i.finalScore) || 0), 0) / completedCount) * 10
      ) / 10
    : 0;

  const totalPracticeSeconds = interviews.reduce(
    (sum, i) => sum + (Number(i.totalTimeSpent) || (i.status === "completed" ? (i.durationMinutes || 15) * 60 : 0)),
    0
  );

  let scoreDelta = null;
  if (completedCount >= 2) {
    scoreDelta = Math.round(((completed[0].finalScore || 0) - (completed[1].finalScore || 0)) * 10) / 10;
  }

  const profileFields = [
    Boolean(user.name),
    Boolean(user.targetRole),
    Boolean(user.experienceLevel),
    Boolean(user.skills?.length),
    resumeCount > 0,
  ];
  const profileCompletion = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100
  );

  const avgBreakdown = (key) =>
    completedCount
      ? Math.round(
          (completed.reduce((sum, i) => sum + (Number(i.scoreBreakdown?.[key]) || 0), 0) /
            completedCount) *
            10
        ) / 10
      : 0;

  const skillBreakdown = [
    { key: "technicalCorrectness", label: "Technical Knowledge", value: avgBreakdown("technicalCorrectness") },
    { key: "communication", label: "Communication", value: avgBreakdown("communication") },
    { key: "problemSolving", label: "Problem-Solving", value: avgBreakdown("problemSolving") },
    { key: "conceptualUnderstanding", label: "Conceptual Understanding", value: avgBreakdown("conceptualUnderstanding") },
  ];

  // Build real activity map over last 84 days
  const activityMap = {};
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 84);
  for (const item of interviews) {
    const d = new Date(item.createdAt);
    if (d >= cutoff) {
      const key = d.toISOString().slice(0, 10);
      activityMap[key] = (activityMap[key] || 0) + 1;
    }
  }

  // Real recommendations from missingConcepts & suggestedImprovements
  const conceptCounts = new Map();
  for (const item of completed.slice(0, 10)) {
    for (const q of item.questions || []) {
      for (const c of q.missingConcepts || []) {
        const clean = c.trim();
        if (clean) conceptCounts.set(clean, (conceptCounts.get(clean) || 0) + 1);
      }
    }
  }
  const recommendations = Array.from(conceptCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([topic, count]) => ({
      topic,
      mentions: count,
      suggestion: `Review ${topic} — flagged in ${count} recent interview answer${count > 1 ? "s" : ""}.`,
    }));

  return res.status(200).json({
    overview: {
      totalInterviews,
      completedInterviews: completedCount,
      averageScore,
      totalPracticeMinutes: Math.round(totalPracticeSeconds / 60),
      profileCompletion,
      scoreDelta,
      resumeCount,
    },
    skillBreakdown,
    recentInterviews: interviews.slice(0, 5),
    activityMap,
    recommendations,
  });
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ userId: req.userId })
    .sort({ createdAt: 1 })
    .select("role mode difficulty finalScore status createdAt scoreBreakdown questions.score questions.missingConcepts")
    .lean();

  const total = interviews.length;
  const completed = interviews.filter((i) => i.status === "completed");
  const completionRate = total ? Math.round((completed.length / total) * 100) : 0;

  const scoreProgression = completed.map((i, idx) => ({
    session: `#${idx + 1}`,
    date: new Date(i.createdAt).toLocaleDateString(),
    role: i.role,
    mode: i.mode,
    score: Number(i.finalScore) || 0,
    technical: Number(i.scoreBreakdown?.technicalCorrectness) || 0,
    communication: Number(i.scoreBreakdown?.communication) || 0,
  }));

  const byModeMap = new Map();
  for (const item of completed) {
    const entry = byModeMap.get(item.mode) || { mode: item.mode, count: 0, totalScore: 0 };
    entry.count += 1;
    entry.totalScore += Number(item.finalScore) || 0;
    byModeMap.set(item.mode, entry);
  }
  const performanceByType = Array.from(byModeMap.values()).map((e) => ({
    mode: e.mode,
    count: e.count,
    averageScore: Math.round((e.totalScore / e.count) * 10) / 10,
  }));

  const skillKeys = [
    { key: "technicalCorrectness", label: "Technical Knowledge" },
    { key: "problemSolving", label: "Problem-Solving" },
    { key: "conceptualUnderstanding", label: "Conceptual Understanding" },
    { key: "communication", label: "Communication" },
  ];

  const skillAverages = skillKeys.map((s) => ({
    label: s.label,
    score: completed.length
      ? Math.round(
          (completed.reduce((sum, i) => sum + (Number(i.scoreBreakdown?.[s.key]) || 0), 0) /
            completed.length) *
            10
        ) / 10
      : 0,
  }));

  const sortedSkills = [...skillAverages].sort((a, b) => b.score - a.score);
  const strongestSkill = completed.length ? sortedSkills[0] : null;
  const weakestSkill = completed.length ? sortedSkills[sortedSkills.length - 1] : null;

  const topicFreq = new Map();
  for (const item of completed) {
    for (const q of item.questions || []) {
      if ((q.score || 0) < 6) {
        for (const topic of q.missingConcepts || []) {
          const clean = topic.trim();
          if (clean) topicFreq.set(clean, (topicFreq.get(clean) || 0) + 1);
        }
      }
    }
  }
  const frequentMissingTopics = Array.from(topicFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([topic, count]) => ({ topic, count }));

  return res.status(200).json({
    sufficientData: completed.length >= 2,
    totalInterviews: total,
    completedInterviews: completed.length,
    completionRate,
    scoreProgression,
    performanceByType,
    skillAverages,
    strongestSkill,
    weakestSkill,
    frequentMissingTopics,
  });
});
