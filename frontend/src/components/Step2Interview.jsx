import React, { useEffect, useRef, useState } from "react";
import {
  BsArrowRight,
  BsCheckCircleFill,
  BsChevronLeft,
  BsChevronRight,
  BsExclamationTriangle,
  BsMic,
  BsMicMute,
  BsPauseFill,
  BsPlayFill,
} from "react-icons/bs";
import maleVideo from "../assets/videos/male-ai.mp4";
import femaleVideo from "../assets/videos/female-ai.mp4";
import Timer from "./Timer";
import { Badge, Button, Card } from "./ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { useToast } from "./ToastProvider";

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions = [], userName, role, mode, difficulty } = interviewData;
  const toast = useToast();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [evaluationsMap, setEvaluationsMap] = useState({});
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 90);
  const [isPaused, setIsPaused] = useState(false);

  const [isMicOn, setIsMicOn] = useState(false);
  const [micPermission, setMicPermission] = useState("unknown"); // unknown | granted | denied | unsupported
  const [speechError, setSpeechError] = useState("");
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [voiceGender, setVoiceGender] = useState("female");
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [subtitle, setSubtitle] = useState("");

  const recognitionRef = useRef(null);
  const videoRef = useRef(null);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = answersMap[currentIndex] || "";
  const currentEval = evaluationsMap[currentIndex] || null;

  // Load speech synthesis voices
  useEffect(() => {
    const loadVoices = () => {
      if (!window.speechSynthesis) return;
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      const female = voices.find((v) =>
        /zira|samantha|female|google us english/i.test(v.name)
      );
      if (female) {
        setSelectedVoice(female);
        setVoiceGender("female");
      } else {
        setSelectedVoice(voices[0]);
        setVoiceGender("female");
      }
    };
    loadVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Setup SpeechRecognition with error handling
  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicPermission("unsupported");
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const latest = event.results[event.results.length - 1]?.[0]?.transcript || "";
      if (latest.trim()) {
        setAnswersMap((prev) => ({
          ...prev,
          [currentIndex]: `${prev[currentIndex] || ""} ${latest}`.trim(),
        }));
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicPermission("denied");
        setIsMicOn(false);
        setSpeechError("Microphone access denied. You can type your answer below.");
      } else if (event.error !== "aborted" && event.error !== "no-speech") {
        setSpeechError(`Speech recognition issue (${event.error}). You can continue typing.`);
      }
    };

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    };
  }, [currentIndex]);

  const speakText = (text) => {
    if (!window.speechSynthesis || !selectedVoice || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selectedVoice;
    utterance.rate = 0.95;
    utterance.onstart = () => {
      setIsAIPlaying(true);
      videoRef.current?.play().catch(() => {});
    };
    utterance.onend = () => {
      setIsAIPlaying(false);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
      setSubtitle("");
    };
    setSubtitle(text);
    window.speechSynthesis.speak(utterance);
  };

  // Speak question when index changes
  useEffect(() => {
    if (!currentQuestion) return;
    setTimeLeft(currentQuestion.timeLimit || 90);
    setIsPaused(false);
    setSpeechError("");
    if (selectedVoice) {
      speakText(currentQuestion.question);
    }
  }, [currentIndex, selectedVoice]);

  // Countdown timer
  useEffect(() => {
    if (isPaused || currentEval || !currentQuestion) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, currentEval, currentIndex]);

  const toggleMic = async () => {
    if (micPermission === "unsupported") {
      toast.warning("Speech recognition is not supported in this browser. Please type your answer.");
      return;
    }

    if (isMicOn) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsMicOn(false);
      return;
    }

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
      setMicPermission("granted");
      setSpeechError("");
      recognitionRef.current?.start();
      setIsMicOn(true);
    } catch {
      setMicPermission("denied");
      setIsMicOn(false);
      toast.error("Microphone permission denied. Please enable it or type your answer.");
    }
  };

  const handleAnswerChange = (val) => {
    setAnswersMap((prev) => ({ ...prev, [currentIndex]: val }));
  };

  const submitAnswer = async () => {
    if (isSubmitting) return;
    if (isMicOn) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsMicOn(false);
    }

    setIsSubmitting(true);
    try {
      const timeTaken = Math.max(0, (currentQuestion?.timeLimit || 90) - timeLeft);
      const res = await api.post("/api/interview/submit-answer", {
        interviewId,
        questionIndex: currentIndex,
        answer: currentAnswer,
        timeTaken,
      });

      setEvaluationsMap((prev) => ({
        ...prev,
        [currentIndex]: res.data.evaluation || {
          score: res.data.score,
          feedback: res.data.feedback,
        },
      }));
      toast.success("Answer evaluated");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to submit answer. Your text is preserved—please retry."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = async () => {
    setIsFinishing(true);
    window.speechSynthesis?.cancel();
    try {
      const res = await api.post("/api/interview/finish", { interviewId });
      onFinish(res.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to finalize interview"));
    } finally {
      setIsFinishing(false);
    }
  };

  const evaluatedCount = Object.keys(evaluationsMap).length;
  const progressPct = questions.length ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F7F8F4] px-4 sm:px-6 py-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Top Bar */}
        <Card className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F3D1E] text-[#B8F226] flex items-center justify-center font-bold text-sm">
              IQ
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-[#111827]">
                {role || "Mock Interview"} • {mode}
              </h1>
              <p className="text-xs text-[#5A655E]">
                Candidate: {userName || "Candidate"} • {difficulty || "Intermediate"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#5A655E] tabular-nums">
              {evaluatedCount}/{questions.length} Evaluated
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleFinish}
              disabled={isFinishing}
            >
              {isFinishing ? "Finishing..." : "Finish & View Report"}
            </Button>
          </div>
        </Card>

        {/* Main 2-Column Stage */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: Interviewer Stage & Timer */}
          <div className="lg:col-span-4 space-y-5">
            <Card className="p-4">
              <div className="rounded-xl overflow-hidden bg-[#111827] mb-4">
                <video
                  src={voiceGender === "male" ? maleVideo : femaleVideo}
                  ref={videoRef}
                  muted
                  playsInline
                  preload="auto"
                  className="w-full h-auto object-cover"
                />
              </div>

              {subtitle && (
                <div className="p-3 rounded-xl bg-[#F1F3EC] border border-[#E3E7DC] mb-4">
                  <p className="text-xs text-[#111827] leading-relaxed">{subtitle}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[#E3E7DC]">
                <Timer timeLeft={timeLeft} totalTime={currentQuestion?.timeLimit || 90} />

                <div className="text-right space-y-2">
                  <Badge tone={isAIPlaying ? "lime" : "neutral"}>
                    {isAIPlaying ? "AI Speaking" : isPaused ? "Paused" : "Listening"}
                  </Badge>
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setIsPaused((p) => !p)}
                      disabled={Boolean(currentEval)}
                    >
                      {isPaused ? (
                        <>
                          <BsPlayFill size={14} /> Resume
                        </>
                      ) : (
                        <>
                          <BsPauseFill size={14} /> Pause
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* Question Navigator */}
            <Card className="p-4">
              <p className="text-xs font-semibold text-[#5A655E] mb-3">Questions</p>
              <div className="flex flex-wrap gap-2">
                {questions.map((_, idx) => {
                  const isDone = Boolean(evaluationsMap[idx]);
                  const isActive = idx === currentIndex;
                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold tabular-nums border transition cursor-pointer ${
                        isActive
                          ? "bg-[#0F3D1E] text-[#B8F226] border-[#0F3D1E]"
                          : isDone
                          ? "bg-[#B8F226]/40 text-[#111827] border-[#0F3D1E]/30"
                          : "bg-[#F1F3EC] text-[#5A655E] border-[#E3E7DC]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right: Question, Answer Input & Feedback */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            <Card className="p-6">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-[#5A655E] tabular-nums">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <Badge tone="neutral" className="capitalize">
                  {currentQuestion?.difficulty || "medium"}
                </Badge>
              </div>

              <div className="w-full h-1.5 bg-[#F1F3EC] rounded-full mb-4 overflow-hidden">
                <div
                  className="h-full bg-[#0F3D1E] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[#111827] leading-snug">
                {currentQuestion?.question}
              </h2>
            </Card>

            {(micPermission === "denied" || micPermission === "unsupported" || speechError) && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#FEF3C7] border border-[#D97706]/30 text-xs text-[#92400E]">
                <BsExclamationTriangle className="shrink-0" size={15} />
                <span>
                  {speechError ||
                    "Voice input unavailable. You can type or edit your answer directly below."}
                </span>
              </div>
            )}

            <Card className="p-6 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-[#111827]">
                  Your Answer (Voice transcript or typed)
                </label>
                <span className="text-[11px] text-[#5A655E] tabular-nums">
                  {currentAnswer.length} chars
                </span>
              </div>

              <textarea
                rows={7}
                value={currentAnswer}
                disabled={Boolean(currentEval)}
                onChange={(e) => handleAnswerChange(e.target.value)}
                placeholder="Click the microphone to speak, or type your structured answer here..."
                className="iq-input text-sm resize-none flex-1 min-h-[180px]"
              />

              {!currentEval ? (
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <Button
                    type="button"
                    variant={isMicOn ? "danger" : "secondary"}
                    onClick={toggleMic}
                  >
                    {isMicOn ? (
                      <>
                        <BsMicMute size={15} /> Stop Recording
                      </>
                    ) : (
                      <>
                        <BsMic size={15} /> Start Voice Input
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    onClick={submitAnswer}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    {isSubmitting ? "Evaluating Answer..." : "Submit Answer"}
                  </Button>
                </div>
              ) : (
                <div className="mt-5 p-5 rounded-2xl bg-[#F1F3EC] border border-[#E3E7DC] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F3D1E]">
                      <BsCheckCircleFill className="text-[#16A34A]" />
                      AI Evaluation
                    </span>
                    <Badge tone="lime" className="tabular-nums">
                      Score: {currentEval.score}/10
                    </Badge>
                  </div>
                  <p className="text-sm text-[#111827] leading-relaxed">
                    {currentEval.detailedFeedback || currentEval.feedback}
                  </p>
                  {currentEval.idealAnswer && (
                    <div className="pt-2 border-t border-[#E3E7DC]">
                      <p className="text-xs font-semibold text-[#0F3D1E] mb-1">
                        Ideal Answer Reference
                      </p>
                      <p className="text-xs text-[#5A655E] leading-relaxed">
                        {currentEval.idealAnswer}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Footer */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-[#E3E7DC]">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                >
                  <BsChevronLeft size={13} /> Previous
                </Button>

                {currentIndex + 1 < questions.length ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCurrentIndex((i) => i + 1)}
                  >
                    Next Question <BsChevronRight size={13} />
                  </Button>
                ) : (
                  <Button size="sm" onClick={handleFinish} disabled={isFinishing}>
                    {isFinishing ? "Generating Report..." : "Finish Interview"}{" "}
                    <BsArrowRight size={13} />
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Step2Interview;
