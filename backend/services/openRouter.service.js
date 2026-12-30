import axios from "axios";
import { AppError } from "../utils/appError.js";

const DEFAULT_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS) || 25000;

const OPENROUTER_MODELS = [
  process.env.OPENROUTER_PRIMARY_MODEL || "openai/gpt-4o-mini",
  process.env.OPENROUTER_FALLBACK_CLAUDE || "anthropic/claude-3.5-haiku",
  process.env.OPENROUTER_FALLBACK_GEMINI || "google/gemini-2.0-flash-001",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const callOpenRouter = async (model, messages, jsonMode = false) => {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const body = {
    model,
    messages,
    temperature: 0.4,
  };

  if (jsonMode && model.startsWith("openai/")) {
    body.response_format = { type: "json_object" };
  }

  const response = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    body,
    {
      timeout: DEFAULT_TIMEOUT_MS,
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.FRONTEND_URL || "http://localhost:5173",
        "X-Title": "InterviewIQ",
      },
    }
  );

  const content = response?.data?.choices?.[0]?.message?.content;
  if (!content || !content.trim()) {
    throw new Error(`Empty response from ${model}`);
  }
  return content.trim();
};

const callDirectGemini = async (messages) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const systemParts = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");

  const userParts = messages
    .filter((m) => m.role !== "system")
    .map((m) => m.content)
    .join("\n\n");

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await axios.post(
    url,
    {
      systemInstruction: systemParts ? { parts: [{ text: systemParts }] } : undefined,
      contents: [{ role: "user", parts: [{ text: userParts }] }],
      generationConfig: { temperature: 0.4 },
    },
    { timeout: DEFAULT_TIMEOUT_MS }
  );

  const text = response?.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || !text.trim()) {
    throw new Error("Empty response from direct Gemini API");
  }
  return text.trim();
};

export const extractJsonFromText = (rawText) => {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("AI response is not a string");
  }

  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const objStart = cleaned.indexOf("{");
    const arrStart = cleaned.indexOf("[");
    const start =
      objStart === -1 ? arrStart : arrStart === -1 ? objStart : Math.min(objStart, arrStart);

    if (start === -1) {
      throw new Error("No JSON object or array found in AI response");
    }

    const endChar = cleaned[start] === "[" ? "]" : "}";
    const end = cleaned.lastIndexOf(endChar);
    if (end <= start) {
      throw new Error("Malformed JSON boundaries in AI response");
    }

    return JSON.parse(cleaned.slice(start, end + 1));
  }
};

export const askAi = async (messages, { jsonMode = false } = {}) => {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new AppError("AI prompt messages cannot be empty", 400, "INVALID_AI_PROMPT");
  }

  const errors = [];

  for (const model of OPENROUTER_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await callOpenRouter(model, messages, jsonMode);
      } catch (err) {
        const msg = err.response?.data?.error?.message || err.message;
        errors.push(`${model} (attempt ${attempt}): ${msg}`);
        if (attempt === 1) await sleep(400);
      }
    }
  }

  if (process.env.GEMINI_API_KEY) {
    try {
      return await callDirectGemini(messages);
    } catch (err) {
      errors.push(`gemini-direct: ${err.response?.data?.error?.message || err.message}`);
    }
  }

  console.error("[AI_PROVIDER_FAILURE]", errors.join(" | "));
  throw new AppError(
    "AI service is temporarily unavailable. Please try again in a moment.",
    503,
    "AI_UNAVAILABLE"
  );
};

export const askAiJson = async (messages, validator, { maxAttempts = 2 } = {}) => {
  let lastError = null;
  const augmentedMessages = [...messages];

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const raw = await askAi(augmentedMessages, { jsonMode: true });
      const parsed = extractJsonFromText(raw);
      return validator ? validator(parsed) : parsed;
    } catch (err) {
      lastError = err;
      if (err instanceof AppError && err.code === "AI_UNAVAILABLE") {
        throw err;
      }
      augmentedMessages.push({
        role: "user",
        content:
          "Your previous output was not valid JSON matching the required schema. Return ONLY valid JSON without markdown or extra text.",
      });
    }
  }

  console.error("[AI_JSON_VALIDATION_FAILURE]", lastError?.message);
  throw new AppError(
    "AI returned an unexpected format. Please retry.",
    502,
    "AI_INVALID_RESPONSE"
  );
};
