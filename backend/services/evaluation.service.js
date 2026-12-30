export const RUBRIC_VERSION = "2.0";

export const clampScore = (val, min = 0, max = 10) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.round(Math.min(max, Math.max(min, num)) * 10) / 10;
};

export const toStringArray = (val, maxItems = 8) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === "string" ? item.trim() : String(item || "").trim()))
    .filter(Boolean)
    .slice(0, maxItems);
};

export const toCleanString = (val, fallback = "") => {
  if (typeof val !== "string") return fallback;
  return val.trim() || fallback;
};

export const isHrLikeMode = (mode) => ["HR", "Behavioral"].includes(mode);

export const validateGeneratedQuestions = (parsed, expectedCount = 5, defaultCategory = "Technical") => {
  const list = Array.isArray(parsed) ? parsed : parsed?.questions;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error("Missing questions array in AI response");
  }

  const seen = new Set();
  const normalized = [];

  for (const item of list) {
    const qText = typeof item === "string" ? item.trim() : toCleanString(item?.question);
    if (!qText || qText.length < 12) continue;

    const dedupeKey = qText.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const diffRaw = String(item?.difficulty || "").toLowerCase();
    const difficulty = ["easy", "medium", "hard", "beginner", "intermediate", "advanced"].includes(
      diffRaw
    )
      ? diffRaw
      : "medium";

    normalized.push({
      question: qText,
      category: toCleanString(item?.category, defaultCategory),
      difficulty,
    });

    if (normalized.length >= expectedCount) break;
  }

  if (normalized.length === 0) {
    throw new Error("No valid non-duplicate questions generated");
  }

  return normalized;
};

export const validateAndScoreEvaluation = (parsed, mode = "Technical") => {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Evaluation payload must be an object");
  }

  const hrMode = isHrLikeMode(mode);

  const correctness = clampScore(parsed.correctness);
  const problemSolving = clampScore(parsed.problemSolving ?? parsed.correctness);
  const conceptualUnderstanding = clampScore(
    parsed.conceptualUnderstanding ?? parsed.correctness
  );
  const communication = clampScore(parsed.communication);
  const behavioral = clampScore(parsed.behavioral ?? parsed.communication);
  const clarity = clampScore(parsed.clarity ?? parsed.communication);
  const confidence = clampScore(parsed.confidence ?? parsed.clarity ?? parsed.communication);

  let weightedScore = 0;
  if (hrMode) {
    // HR/Behavioral rubric: Communication 30%, Behavioral 30%, Clarity 20%, Delivery/Structure 20%
    weightedScore =
      communication * 0.3 +
      behavioral * 0.3 +
      clarity * 0.2 +
      confidence * 0.2;
  } else {
    // Technical rubric: Correctness 40%, Problem-Solving 25%, Conceptual Understanding 20%, Communication 15%
    weightedScore =
      correctness * 0.4 +
      problemSolving * 0.25 +
      conceptualUnderstanding * 0.2 +
      communication * 0.15;
  }

  const score = Math.round(weightedScore * 10) / 10;

  return {
    score,
    correctness,
    problemSolving,
    conceptualUnderstanding,
    communication,
    behavioral,
    clarity,
    confidence,
    feedback: toCleanString(parsed.feedback, "Answer evaluated."),
    detailedFeedback: toCleanString(parsed.detailedFeedback || parsed.feedback),
    strengths: toStringArray(parsed.strengths, 5),
    weaknesses: toStringArray(parsed.weaknesses, 5),
    missingConcepts: toStringArray(parsed.missingConcepts, 5),
    suggestedImprovements: toStringArray(parsed.suggestedImprovements, 5),
    idealAnswer: toCleanString(parsed.idealAnswer),
  };
};

export const validateResumeAnalysis = (parsed) => {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Resume analysis must be a JSON object");
  }

  const extractedRaw = parsed.extracted || parsed;
  const analysisRaw = parsed.analysis || parsed;

  return {
    extracted: {
      name: toCleanString(extractedRaw.name),
      email: toCleanString(extractedRaw.email),
      phone: toCleanString(extractedRaw.phone),
      education: toStringArray(extractedRaw.education, 6),
      role: toCleanString(extractedRaw.role, "Software Developer"),
      experience: toCleanString(extractedRaw.experience, "0-1 years"),
      technicalSkills: toStringArray(
        extractedRaw.technicalSkills || extractedRaw.skills,
        25
      ),
      programmingLanguages: toStringArray(extractedRaw.programmingLanguages, 15),
      frameworks: toStringArray(extractedRaw.frameworks, 15),
      projects: toStringArray(extractedRaw.projects, 10),
      experienceDetails: toStringArray(extractedRaw.experienceDetails, 8),
      certifications: toStringArray(extractedRaw.certifications, 8),
    },
    analysis: {
      atsScore: clampScore(analysisRaw.atsScore ?? 65, 0, 100),
      roleRelevance: toCleanString(
        analysisRaw.roleRelevance,
        "Review extracted skills against your target job description."
      ),
      strengths: toStringArray(analysisRaw.strengths, 6),
      missingSkills: toStringArray(analysisRaw.missingSkills, 8),
      areasToImprove: toStringArray(analysisRaw.areasToImprove, 6),
      suggestions: toStringArray(analysisRaw.suggestions, 6),
    },
  };
};
