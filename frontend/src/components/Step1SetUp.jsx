import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  BsCheckCircleFill,
  BsClock,
  BsFileEarmarkText,
  BsLightningCharge,
  BsMic,
} from "react-icons/bs";
import AppShell from "./AppShell";
import { Badge, Button, Card } from "./ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { setUserData } from "../redux/userSlice";
import { useToast } from "./ToastProvider";

function Step1SetUp({ onStart }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const location = useLocation();
  const toast = useToast();

  const [role, setRole] = useState(userData?.targetRole || "");
  const [experience, setExperience] = useState(userData?.experienceLevel || "");
  const [mode, setMode] = useState(userData?.preferences?.defaultMode || "Technical");
  const [difficulty, setDifficulty] = useState(
    userData?.preferences?.defaultDifficulty || "Intermediate"
  );
  const [questionCount, setQuestionCount] = useState(5);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [customTopic, setCustomTopic] = useState("");

  const [savedResumes, setSavedResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(location.state?.resumeId || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await api.get("/api/interview/resumes");
        setSavedResumes(res.data);
        if (location.state?.resumeId) {
          const match = res.data.find((r) => r._id === location.state.resumeId);
          if (match) {
            if (!role && match.extracted?.role) setRole(match.extracted.role);
            if (!experience && match.extracted?.experience)
              setExperience(match.extracted.experience);
          }
        }
      } catch {
        // Optional
      }
    };
    fetchResumes();
  }, []);

  const handleResumeChange = (id) => {
    setSelectedResumeId(id);
    const match = savedResumes.find((r) => r._id === id);
    if (match) {
      if (match.extracted?.role) setRole(match.extracted.role);
      if (match.extracted?.experience) setExperience(match.extracted.experience);
    }
  };

  const handleStart = async (e) => {
    e.preventDefault();
    if (!role.trim() || !experience.trim()) {
      toast.warning("Please enter both target role and experience level");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        role: role.trim(),
        experience: experience.trim(),
        mode,
        difficulty,
        questionCount: Number(questionCount),
        durationMinutes: Number(durationMinutes),
      };
      if (selectedResumeId) payload.resumeId = selectedResumeId;
      if (mode === "Custom" && customTopic.trim()) payload.customTopic = customTopic.trim();

      const res = await api.post("/api/interview/generate-questions", payload);
      if (userData && res.data.creditsLeft !== undefined) {
        dispatch(setUserData({ ...userData, credits: res.data.creditsLeft }));
      }
      toast.success("Interview session ready");
      onStart(res.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to start interview"));
    } finally {
      setLoading(false);
    }
  };

  const assessmentChips =
    mode === "HR" || mode === "Behavioral"
      ? ["Communication (30%)", "Behavioral STAR (30%)", "Clarity (20%)", "Delivery (20%)"]
      : ["Technical Correctness (40%)", "Problem-Solving (25%)", "Conceptual Depth (20%)", "Communication (15%)"];

  return (
    <AppShell
      title="Interview Setup"
      subtitle="Configure your role, difficulty, duration, and optional resume context"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Configuration Card */}
        <Card className="lg:col-span-7 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#111827] mb-1">Session Configuration</h2>
          <p className="text-xs text-[#5A655E] mb-6">
            Tailor the AI interviewer to match your upcoming round
          </p>

          <form onSubmit={handleStart} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Target Role *
                </label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Full-Stack Developer"
                  className="iq-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Experience Level *
                </label>
                <input
                  type="text"
                  required
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. 2 years or Fresher"
                  className="iq-input text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Interview Type
                </label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="iq-input text-sm"
                >
                  <option value="Technical">Technical</option>
                  <option value="HR">HR</option>
                  <option value="Behavioral">Behavioral</option>
                  <option value="Coding">Coding</option>
                  <option value="Resume-based">Resume-based</option>
                  <option value="Custom">Custom Topic</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="iq-input text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            {mode === "Custom" && (
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Custom Topic Focus
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g. Distributed Caching, GraphQL, React Performance"
                  className="iq-input text-sm"
                />
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Number of Questions
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="iq-input text-sm tabular-nums"
                >
                  {[3, 5, 7, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} Questions
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Target Duration
                </label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="iq-input text-sm tabular-nums"
                >
                  {[10, 15, 25, 35, 45].map((m) => (
                    <option key={m} value={m}>
                      {m} Minutes
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Resume Context (Optional)
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => handleResumeChange(e.target.value)}
                className="iq-input text-sm"
              >
                <option value="">No resume attached</option>
                {savedResumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.fileName} ({r.extracted?.role || "Parsed"})
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-[#E3E7DC]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A655E] mb-3">
                What to expect
              </h3>
              <ul className="space-y-2 text-xs text-[#5A655E]">
                <li className="flex items-center gap-2">
                  <BsCheckCircleFill className="text-[#0F3D1E] shrink-0" />
                  Adaptive, non-repetitive questions tailored to your profile
                </li>
                <li className="flex items-center gap-2">
                  <BsMic className="text-[#0F3D1E] shrink-0" />
                  Voice-to-text transcription with editable text fallback
                </li>
                <li className="flex items-center gap-2">
                  <BsClock className="text-[#0F3D1E] shrink-0" />
                  Per-question countdown timer with pause &amp; resume
                </li>
              </ul>
            </div>

            <div className="pt-2 lg:hidden">
              <Button type="submit" disabled={loading} size="lg" className="w-full">
                {loading ? "Generating Questions..." : "Start Interview"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Right Preview & Start Column */}
        <div className="lg:col-span-5 space-y-5">
          <Card dark className="p-6 sm:p-7">
            <div className="flex items-center justify-between mb-4">
              <Badge tone="lime">Ready to Begin</Badge>
              <span className="text-xs text-white/70 tabular-nums">
                {questionCount} Qs • {durationMinutes} min
              </span>
            </div>

            <h3 className="text-xl font-bold mb-2">
              {role.trim() || "Your Target Role"}
            </h3>
            <p className="text-sm text-white/80 leading-relaxed mb-6">
              {mode} round at{" "}
              <span className="text-[#B8F226] font-semibold">{difficulty}</span> difficulty.
              {selectedResumeId
                ? " Questions will reference your selected resume and projects."
                : " Attach a saved resume on the left for project-specific questions."}
            </p>

            <Button
              variant="accent"
              size="lg"
              disabled={loading}
              onClick={handleStart}
              className="w-full"
            >
              <BsLightningCharge size={15} />
              {loading ? "Preparing Session..." : "Start Interview"}
            </Button>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#111827] mb-3">
              What we&apos;ll assess
            </h3>
            <div className="flex flex-wrap gap-2 mb-5">
              {assessmentChips.map((chip) => (
                <span
                  key={chip}
                  className="px-3 py-1.5 rounded-xl bg-[#F1F3EC] border border-[#E3E7DC] text-xs font-semibold text-[#111827]"
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#F7F8F4] border border-[#E3E7DC] flex items-start gap-3">
              <BsFileEarmarkText className="text-[#0F3D1E] shrink-0 mt-0.5" size={16} />
              <p className="text-xs text-[#5A655E] leading-relaxed">
                Tip: Speak clearly and structure technical answers with trade-offs, or use the
                STAR method for behavioral questions. You can edit any transcript before
                submitting.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

export default Step1SetUp;
