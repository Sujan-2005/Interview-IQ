import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BsArrowRight,
  BsBarChart,
  BsCheckCircleFill,
  BsClock,
  BsFileEarmarkText,
  BsLightningCharge,
  BsMic,
  BsShieldCheck,
} from "react-icons/bs";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Badge, Button, Card } from "../components/ui/Primitives";

function Home() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const pricingPlans = [
    {
      id: "free",
      name: "Starter Free",
      price: "₹0",
      credits: "100 Credits",
      desc: "Start practicing with voice interviews and core resume parsing.",
      features: [
        "100 AI Interview Credits",
        "PDF Resume Extraction",
        "Voice & Text Interview Mode",
        "Downloadable PDF Report",
      ],
      highlighted: false,
    },
    {
      id: "pro",
      name: "Pro Career Pack",
      price: "₹500",
      credits: "650 Credits",
      desc: "Best value for multi-round technical, coding, and behavioral prep.",
      features: [
        "650 AI Interview Credits",
        "Adaptive Difficulty & Coding Rounds",
        "Multi-Provider AI Fallback Engine",
        "Deep Topic & Skill Gap Analytics",
      ],
      highlighted: true,
      badge: "Popular",
    },
    {
      id: "basic",
      name: "Growth Pack",
      price: "₹100",
      credits: "150 Credits",
      desc: "Focused weekly practice with full history and analytics.",
      features: [
        "150 AI Interview Credits",
        "Role-Relevance Resume Review",
        "Full Performance Analytics",
        "Unlimited Interview History",
      ],
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8F4] flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <Badge tone="neutral" className="mb-5">
                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                Structured AI Interview Preparation
              </Badge>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#111827] leading-[1.08] tracking-tight">
                Master every interview with{" "}
                <span className="inline-block bg-[#B8F226] text-[#111827] px-3 py-0.5 rounded-xl">
                  measurable
                </span>{" "}
                AI feedback.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#5A655E] max-w-xl leading-relaxed">
                Practice Technical, Behavioral, Coding, and Resume-grounded interviews with
                timed voice simulation, rubric-scored evaluations, and actionable PDF reports.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button
                  size="lg"
                  onClick={() => navigate(userData ? "/interview" : "/register")}
                >
                  {userData ? "Start Mock Interview" : "Get Started Free"}
                  <BsArrowRight size={16} />
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate(userData ? "/dashboard" : "/login")}
                >
                  {userData ? "Open Dashboard" : "Sign In"}
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-[#5A655E]">
                <span className="flex items-center gap-1.5">
                  <BsCheckCircleFill className="text-[#0F3D1E]" />
                  100 free starter credits
                </span>
                <span className="flex items-center gap-1.5">
                  <BsCheckCircleFill className="text-[#0F3D1E]" />
                  Weighted rubric scoring
                </span>
                <span className="flex items-center gap-1.5">
                  <BsCheckCircleFill className="text-[#0F3D1E]" />
                  PDF resume analysis
                </span>
              </div>
            </div>

            {/* Hero Preview Card */}
            <div className="lg:col-span-5">
              <Card dark className="p-6 sm:p-7 shadow-lg">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B8F226]">
                    Live Session Preview
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-xs font-medium text-white tabular-nums">
                    Technical • Intermediate
                  </span>
                </div>

                <div className="bg-white/10 rounded-xl p-4 mb-5 border border-white/10">
                  <p className="text-xs text-white/70 mb-1.5">Question 3 of 5</p>
                  <p className="text-sm font-medium text-white leading-relaxed">
                    &ldquo;How would you prevent race conditions when processing idempotent
                    webhook payments in Node.js and MongoDB?&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-5">
                  {[
                    { label: "Correctness", score: "8.8" },
                    { label: "Problem Solving", score: "8.4" },
                    { label: "Clarity", score: "9.0" },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="bg-white/10 rounded-xl p-3 border border-white/10"
                    >
                      <p className="text-[11px] text-white/70">{m.label}</p>
                      <p className="text-lg font-bold text-[#B8F226] tabular-nums mt-0.5">
                        {m.score}
                        <span className="text-xs text-white/60 font-normal">/10</span>
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-white/80 pt-3 border-t border-white/10">
                  <span>Includes ideal answer &amp; missing concepts</span>
                  <span className="font-semibold text-[#B8F226]">Rubric v2.0</span>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Bento Grid: Everything You Need */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-[#E3E7DC]">
          <div className="mb-10">
            <Badge tone="lime" className="mb-3">
              Platform Capabilities
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111827]">
              Everything you need to prepare with confidence
            </h2>
            <p className="text-[#5A655E] mt-2 max-w-2xl">
              Built around real interview workflows—from resume parsing to timed voice practice
              and structured post-session diagnostics.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {/* Dark Forest Spotlight Card */}
            <Card dark className="md:col-span-2 p-7 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#B8F226] text-[#111827] flex items-center justify-center mb-5">
                  <BsMic size={18} />
                </div>
                <h3 className="text-xl font-bold mb-2">
                  Timed Voice &amp; Text Interview Simulator
                </h3>
                <p className="text-sm text-white/80 leading-relaxed max-w-xl">
                  Practice speaking your answers aloud with live speech-to-text transcription,
                  editable responses, countdown timers, pause/resume controls, and instant AI
                  interviewer feedback.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Technical", "HR", "Behavioral", "Coding", "Resume-based"].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-white"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Card>

            <Card className="p-7">
              <div className="w-10 h-10 rounded-xl bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center mb-5">
                <BsFileEarmarkText size={18} />
              </div>
              <h3 className="text-lg font-bold text-[#111827] mb-2">
                Resume Intelligence
              </h3>
              <p className="text-sm text-[#5A655E] leading-relaxed">
                Extracts skills, frameworks, projects, education, and certifications from your PDF
                and flags missing skills for your target role.
              </p>
            </Card>

            <Card className="p-7">
              <div className="w-10 h-10 rounded-xl bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center mb-5">
                <BsBarChart size={18} />
              </div>
              <h3 className="text-lg font-bold text-[#111827] mb-2">
                Weighted Rubric Scoring
              </h3>
              <p className="text-sm text-[#5A655E] leading-relaxed">
                Backend-calculated scores across technical accuracy, problem-solving,
                communication, and conceptual depth—with ideal answers for every question.
              </p>
            </Card>

            <Card className="p-7">
              <div className="w-10 h-10 rounded-xl bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center mb-5">
                <BsClock size={18} />
              </div>
              <h3 className="text-lg font-bold text-[#111827] mb-2">
                Progress &amp; Topic Analytics
              </h3>
              <p className="text-sm text-[#5A655E] leading-relaxed">
                Track score progression across sessions, compare performance by interview type,
                and spot recurring knowledge gaps.
              </p>
            </Card>

            <Card className="p-7">
              <div className="w-10 h-10 rounded-xl bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center mb-5">
                <BsShieldCheck size={18} />
              </div>
              <h3 className="text-lg font-bold text-[#111827] mb-2">
                Downloadable PDF Reports
              </h3>
              <p className="text-sm text-[#5A655E] leading-relaxed">
                Export clean, structured interview reports with question-by-question scores,
                strengths, weaknesses, and recommended study topics.
              </p>
            </Card>
          </div>
        </section>

        {/* Toolkit Strip */}
        <section id="toolkit" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <Card className="p-7 sm:p-8 bg-[#F1F3EC]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold text-[#111827]">
                  Ready to run your next practice round?
                </h3>
                <p className="text-sm text-[#5A655E] mt-1">
                  Upload a resume, configure difficulty and duration, and get evaluated in minutes.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={() => navigate(userData ? "/resume-upload" : "/register")}
                >
                  Upload Resume
                </Button>
                <Button onClick={() => navigate(userData ? "/interview" : "/register")}>
                  <BsLightningCharge size={14} className="text-[#B8F226]" />
                  Configure Interview
                </Button>
              </div>
            </div>
          </Card>
        </section>

        {/* 3-Column Pricing */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge tone="neutral" className="mb-3">
              Simple Credit Packs
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111827]">
              Transparent pricing for every stage
            </h2>
            <p className="text-sm sm:text-base text-[#5A655E] mt-2">
              Start free with 100 credits. Top up anytime with one-time credit packs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {pricingPlans.map((plan) => (
              <Card
                key={plan.id}
                dark={plan.highlighted}
                className="p-7 flex flex-col justify-between relative"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">{plan.name}</h3>
                    {plan.badge && <Badge tone="lime">{plan.badge}</Badge>}
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-extrabold tabular-nums">{plan.price}</span>
                    <span
                      className={`text-xs font-medium ${
                        plan.highlighted ? "text-white/70" : "text-[#5A655E]"
                      }`}
                    >
                      / {plan.credits}
                    </span>
                  </div>
                  <p
                    className={`text-sm mb-6 ${
                      plan.highlighted ? "text-white/80" : "text-[#5A655E]"
                    }`}
                  >
                    {plan.desc}
                  </p>

                  <ul className="space-y-2.5 mb-8">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5 text-sm">
                        <BsCheckCircleFill
                          size={14}
                          className={plan.highlighted ? "text-[#B8F226]" : "text-[#0F3D1E]"}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={plan.highlighted ? "accent" : "primary"}
                  className="w-full"
                  onClick={() => navigate(userData ? "/pricing" : "/register")}
                >
                  {plan.id === "free" ? "Start Free" : "Choose Pack"}
                </Button>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
