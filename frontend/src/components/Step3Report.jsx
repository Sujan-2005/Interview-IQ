import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { BsArrowLeft, BsDownload } from "react-icons/bs";
import AppShell from "./AppShell";
import { Badge, Button, Card, LoadingState } from "./ui/Primitives";

function Step3Report({ report }) {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  if (!report) {
    return (
      <AppShell title="Interview Report">
        <LoadingState message="Loading interview report..." />
      </AppShell>
    );
  }

  const {
    role = "Interview",
    experience = "",
    mode = "Technical",
    difficulty = "Intermediate",
    createdAt,
    finalScore = 0,
    scoreBreakdown = {},
    summary = {},
    questionWiseScore = [],
  } = report;

  const isHr = ["HR", "Behavioral"].includes(mode);
  const skills = isHr
    ? [
        { label: "Communication", value: scoreBreakdown.communication ?? report.communication ?? 0 },
        { label: "Behavioral (STAR)", value: scoreBreakdown.behavioral ?? 0 },
        { label: "Clarity", value: scoreBreakdown.clarity ?? 0 },
        { label: "Delivery & Structure", value: scoreBreakdown.confidence ?? report.confidence ?? 0 },
      ]
    : [
        { label: "Technical Correctness", value: scoreBreakdown.technicalCorrectness ?? report.correctness ?? 0 },
        { label: "Problem-Solving", value: scoreBreakdown.problemSolving ?? 0 },
        { label: "Conceptual Understanding", value: scoreBreakdown.conceptualUnderstanding ?? 0 },
        { label: "Communication", value: scoreBreakdown.communication ?? report.communication ?? 0 },
      ];

  const chartData = questionWiseScore.map((q, idx) => ({
    name: `Q${idx + 1}`,
    score: q.score || 0,
  }));

  const percentage = Math.min(100, Math.max(0, (finalScore / 10) * 100));

  const downloadPDF = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;

    // Forest Green Header Banner
    doc.setFillColor(15, 61, 30);
    doc.rect(0, 0, pageWidth, 34, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(184, 242, 38);
    doc.text("InterviewIQ — Performance Report", margin, 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `Candidate: ${userData?.name || "Candidate"}  |  Role: ${role}  |  Type: ${mode} (${difficulty})`,
      margin,
      25
    );

    let y = 44;

    // Overall Score Box
    doc.setFillColor(247, 248, 244);
    doc.setDrawColor(227, 231, 220);
    doc.roundedRect(margin, y, contentWidth, 22, 3, 3, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(17, 24, 39);
    doc.text(`Overall Score: ${finalScore}/10`, margin + 8, y + 13);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(90, 101, 94);
    const dateStr = createdAt ? new Date(createdAt).toLocaleDateString() : new Date().toLocaleDateString();
    doc.text(`Date: ${dateStr}`, pageWidth - margin - 38, y + 13);

    y += 30;

    // Skill Breakdown
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 61, 30);
    doc.text("Skill Breakdown", margin, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(17, 24, 39);
    skills.forEach((s) => {
      doc.text(`${s.label}: ${s.value}/10`, margin + 2, y);
      y += 6;
    });

    y += 4;

    if (summary.overallFeedback) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 61, 30);
      doc.text("AI Summary", margin, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(17, 24, 39);
      const lines = doc.splitTextToSize(summary.overallFeedback, contentWidth);
      doc.text(lines, margin, y);
      y += lines.length * 5 + 6;
    }

    if (summary.recommendedTopics?.length) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 61, 30);
      doc.text("Recommended Learning Topics", margin, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(17, 24, 39);
      const topicLines = doc.splitTextToSize(summary.recommendedTopics.join(", "), contentWidth);
      doc.text(topicLines, margin, y);
      y += topicLines.length * 5 + 6;
    }

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["#", "Question", "Score", "Feedback"]],
      body: questionWiseScore.map((q, i) => [
        `${i + 1}`,
        q.question || "",
        `${q.score ?? 0}/10`,
        q.detailedFeedback || q.feedback || "",
      ]),
      styles: { fontSize: 8.5, cellPadding: 4, valign: "top" },
      headStyles: { fillColor: [15, 61, 30], textColor: 255 },
      alternateRowStyles: { fillColor: [247, 248, 244] },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 60 },
        2: { cellWidth: 18, halign: "center" },
        3: { cellWidth: "auto" },
      },
    });

    doc.save(`InterviewIQ_Report_${role.replace(/\s+/g, "_")}.pdf`);
  };

  return (
    <AppShell
      title="Interview Report"
      subtitle={`${role}${experience ? ` • ${experience}` : ""} • ${mode} (${difficulty})`}
      actions={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate("/history")}>
            <BsArrowLeft size={13} /> History
          </Button>
          <Button size="sm" onClick={downloadPDF}>
            <BsDownload size={13} /> Export PDF
          </Button>
        </div>
      }
    >
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Summary Column */}
        <div className="lg:col-span-4 space-y-6">
          <Card dark className="p-6 text-center">
            <Badge tone="lime" className="mb-4">
              Overall Score
            </Badge>
            <div className="w-28 h-28 mx-auto tabular-nums">
              <CircularProgressbar
                value={percentage}
                text={`${finalScore}/10`}
                styles={buildStyles({
                  textSize: "18px",
                  pathColor: "#B8F226",
                  textColor: "#FFFFFF",
                  trailColor: "rgba(255,255,255,0.18)",
                })}
              />
            </div>
            <p className="text-xs text-white/80 mt-4 leading-relaxed">
              {summary.overallFeedback ||
                (finalScore >= 8
                  ? "Strong performance across concepts and communication."
                  : finalScore >= 5
                  ? "Solid foundation. Review the missing concepts to level up."
                  : "Focus on core fundamentals and structured answers.")}
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-sm font-bold text-[#111827] mb-4">Skill Evaluation</h2>
            <div className="space-y-4">
              {skills.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-[#111827]">{s.label}</span>
                    <span className="text-[#0F3D1E] tabular-nums">{s.value}/10</span>
                  </div>
                  <div className="h-2 bg-[#F1F3EC] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F3D1E] rounded-full"
                      style={{ width: `${Math.min(100, s.value * 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {(summary.strengths?.length > 0 || summary.weaknesses?.length > 0) && (
            <Card className="p-6 space-y-4">
              {summary.strengths?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#16A34A] mb-2">
                    Strengths
                  </h3>
                  <ul className="text-xs text-[#5A655E] space-y-1 list-disc list-inside">
                    {summary.strengths.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {summary.weaknesses?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#D97706] mb-2">
                    Areas to Improve
                  </h3>
                  <ul className="text-xs text-[#5A655E] space-y-1 list-disc list-inside">
                    {summary.weaknesses.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right Charts & Question Breakdown */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-6">
            <h2 className="text-base font-bold text-[#111827] mb-1">Question Score Trend</h2>
            <p className="text-xs text-[#5A655E] mb-4">Score distribution across this round</p>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3E7DC" />
                  <XAxis dataKey="name" stroke="#5A655E" fontSize={12} />
                  <YAxis domain={[0, 10]} stroke="#5A655E" fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#0F3D1E"
                    fill="#B8F226"
                    fillOpacity={0.35}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {summary.recommendedTopics?.length > 0 && (
            <Card className="p-6">
              <h2 className="text-sm font-bold text-[#111827] mb-3">
                Recommended Learning Topics
              </h2>
              <div className="flex flex-wrap gap-2">
                {summary.recommendedTopics.map((topic, i) => (
                  <Badge key={i} tone="neutral">
                    {topic}
                  </Badge>
                ))}
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="text-base font-bold text-[#111827] mb-4">
              Question-by-Question Breakdown
            </h2>
            <div className="space-y-4">
              {questionWiseScore.map((q, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-[#F7F8F4] border border-[#E3E7DC] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-[#5A655E]">
                        Question {i + 1} • {q.difficulty || "medium"}
                      </span>
                      <h3 className="text-sm font-bold text-[#111827] mt-0.5">{q.question}</h3>
                    </div>
                    <Badge tone={q.score >= 7 ? "success" : q.score >= 4 ? "warning" : "error"}>
                      {q.score ?? 0}/10
                    </Badge>
                  </div>

                  {q.answer && (
                    <div className="p-3 rounded-xl bg-white border border-[#E3E7DC]">
                      <p className="text-[11px] font-semibold text-[#5A655E] mb-1">Your Answer</p>
                      <p className="text-xs text-[#111827] leading-relaxed">{q.answer}</p>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-[#F1F3EC] border border-[#E3E7DC]">
                    <p className="text-[11px] font-semibold text-[#0F3D1E] mb-1">AI Feedback</p>
                    <p className="text-xs text-[#111827] leading-relaxed">
                      {q.detailedFeedback || q.feedback || "Not evaluated yet."}
                    </p>
                  </div>

                  {q.idealAnswer && (
                    <div className="p-3 rounded-xl bg-white border border-[#E3E7DC]">
                      <p className="text-[11px] font-semibold text-[#0F3D1E] mb-1">
                        Ideal Answer
                      </p>
                      <p className="text-xs text-[#5A655E] leading-relaxed">{q.idealAnswer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

export default Step3Report;
