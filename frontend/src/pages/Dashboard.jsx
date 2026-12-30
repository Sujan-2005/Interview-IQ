import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BsArrowRight,
  BsCheck2Circle,
  BsClock,
  BsFileEarmarkText,
  BsGraphUp,
  BsLightbulb,
  BsMic,
  BsUpload,
} from "react-icons/bs";
import AppShell from "../components/AppShell";
import { Badge, Button, Card, EmptyState, LoadingState } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { useToast } from "../components/ToastProvider";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const toast = useToast();

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/interview/dashboard");
      setData(res.data);
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to load dashboard");
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const buildHeatmapDays = (activityMap = {}) => {
    const days = [];
    const today = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, count: activityMap[key] || 0 });
    }
    return days;
  };

  if (loading) {
    return (
      <AppShell title="Dashboard" subtitle="Your real-time interview readiness overview">
        <LoadingState message="Loading dashboard metrics..." />
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell title="Dashboard" subtitle="Your real-time interview readiness overview">
        <EmptyState
          title="Could not load dashboard"
          description={error || "Please try again."}
          action={<Button onClick={fetchDashboard}>Retry</Button>}
        />
      </AppShell>
    );
  }

  const { overview, skillBreakdown, recentInterviews, activityMap, recommendations } = data;
  const heatmapDays = buildHeatmapDays(activityMap);
  const hasActivity = overview.totalInterviews > 0;

  return (
    <AppShell
      title="Dashboard"
      subtitle="Track your interview readiness, skill breakdown, and recent sessions"
    >
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#5A655E]">Total Interviews</span>
            <span className="w-8 h-8 rounded-lg bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center">
              <BsMic size={14} />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#111827] tabular-nums">
            {overview.totalInterviews}
          </p>
          <p className="text-xs text-[#5A655E] mt-1 tabular-nums">
            {overview.completedInterviews} completed
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#5A655E]">Average Score</span>
            <span className="w-8 h-8 rounded-lg bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center">
              <BsGraphUp size={14} />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#111827] tabular-nums">
            {overview.completedInterviews ? `${overview.averageScore}/10` : "—"}
          </p>
          <p className="text-xs text-[#5A655E] mt-1">
            {overview.scoreDelta !== null ? (
              <span
                className={
                  overview.scoreDelta >= 0 ? "text-[#16A34A] font-semibold" : "text-[#DC2626] font-semibold"
                }
              >
                {overview.scoreDelta >= 0 ? `+${overview.scoreDelta}` : overview.scoreDelta} vs previous
              </span>
            ) : (
              "Complete 2+ rounds for trend"
            )}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#5A655E]">Practice Time</span>
            <span className="w-8 h-8 rounded-lg bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center">
              <BsClock size={14} />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#111827] tabular-nums">
            {overview.totalPracticeMinutes} min
          </p>
          <p className="text-xs text-[#5A655E] mt-1">Recorded session time</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#5A655E]">Profile Completion</span>
            <span className="w-8 h-8 rounded-lg bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center">
              <BsCheck2Circle size={14} />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#111827] tabular-nums">
            {overview.profileCompletion}%
          </p>
          <div className="w-full h-1.5 bg-[#F1F3EC] rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-[#0F3D1E] rounded-full"
              style={{ width: `${overview.profileCompletion}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card dark className="p-5 flex flex-col justify-between">
          <div>
            <Badge tone="lime" className="mb-3">
              Recommended
            </Badge>
            <h3 className="text-base font-bold mb-1">Start Mock Interview</h3>
            <p className="text-xs text-white/80 mb-4">
              Choose Technical, HR, Behavioral, Coding, or Resume-based rounds.
            </p>
          </div>
          <Button variant="accent" size="sm" onClick={() => navigate("/interview")}>
            Configure Session <BsArrowRight size={13} />
          </Button>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-xl bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center mb-3">
              <BsUpload size={15} />
            </div>
            <h3 className="text-base font-bold text-[#111827] mb-1">Resume Upload</h3>
            <p className="text-xs text-[#5A655E] mb-4">
              Upload your latest PDF resume to extract skills, projects, and experience.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate("/resume-upload")}>
            Upload PDF
          </Button>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-xl bg-[#F1F3EC] text-[#0F3D1E] flex items-center justify-center mb-3">
              <BsFileEarmarkText size={15} />
            </div>
            <h3 className="text-base font-bold text-[#111827] mb-1">Resume Review</h3>
            <p className="text-xs text-[#5A655E] mb-4">
              Inspect missing skills, ATS score, and role relevance before interviewing.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate("/resume-analyzer")}>
            Open Analyzer ({overview.resumeCount})
          </Button>
        </Card>
      </div>

      {/* Skill Breakdown & Activity Heatmap */}
      <div className="grid lg:grid-cols-12 gap-6 mb-6">
        <Card className="lg:col-span-6 p-6">
          <h2 className="text-base font-bold text-[#111827] mb-1">Skill Performance</h2>
          <p className="text-xs text-[#5A655E] mb-5">
            Averages across your completed interviews (0–10 scale)
          </p>

          {overview.completedInterviews === 0 ? (
            <p className="text-sm text-[#5A655E] py-6">
              Complete your first interview to see skill-level scores here.
            </p>
          ) : (
            <div className="space-y-4">
              {skillBreakdown.map((skill) => (
                <div key={skill.key}>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-[#111827]">{skill.label}</span>
                    <span className="text-[#0F3D1E] tabular-nums">{skill.value}/10</span>
                  </div>
                  <div className="h-2.5 bg-[#F1F3EC] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F3D1E] rounded-full transition-all"
                      style={{ width: `${Math.min(100, skill.value * 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-6 p-6">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-bold text-[#111827]">Practice Activity (12 Weeks)</h2>
            <span className="text-xs text-[#5A655E] tabular-nums">
              {overview.totalInterviews} total sessions
            </span>
          </div>
          <p className="text-xs text-[#5A655E] mb-5">Daily interview frequency</p>

          {!hasActivity ? (
            <p className="text-sm text-[#5A655E] py-6">
              No practice sessions recorded yet. Start an interview to build your streak.
            </p>
          ) : (
            <div>
              <div className="grid grid-cols-12 gap-1.5">
                {heatmapDays.map((day) => {
                  const bg =
                    day.count === 0
                      ? "bg-[#F1F3EC]"
                      : day.count === 1
                      ? "bg-[#B8F226]"
                      : "bg-[#0F3D1E]";
                  return (
                    <div
                      key={day.date}
                      title={`${day.date}: ${day.count} session(s)`}
                      className={`h-4 rounded-[4px] border border-[#E3E7DC]/60 ${bg}`}
                    />
                  );
                })}
              </div>
              <div className="flex items-center justify-end gap-2 mt-4 text-[11px] text-[#5A655E]">
                <span>Less</span>
                <span className="w-3 h-3 rounded-[3px] bg-[#F1F3EC] border border-[#E3E7DC]" />
                <span className="w-3 h-3 rounded-[3px] bg-[#B8F226]" />
                <span className="w-3 h-3 rounded-[3px] bg-[#0F3D1E]" />
                <span>More</span>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Activity & Improvement Recommendations */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#111827]">Recent Interviews</h2>
            <button
              onClick={() => navigate("/history")}
              className="text-xs font-semibold text-[#0F3D1E] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          {recentInterviews.length === 0 ? (
            <p className="text-sm text-[#5A655E] py-6">
              No interviews yet. Click &ldquo;Start Interview&rdquo; to begin.
            </p>
          ) : (
            <div className="divide-y divide-[#E3E7DC]">
              {recentInterviews.map((item) => (
                <div
                  key={item._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#111827]">{item.role}</p>
                    <p className="text-xs text-[#5A655E] mt-0.5">
                      {item.mode} • {item.difficulty || "Intermediate"} •{" "}
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#0F3D1E] tabular-nums">
                      {item.status === "completed" ? `${item.finalScore}/10` : "In progress"}
                    </span>
                    <Badge tone={item.status === "completed" ? "success" : "warning"}>
                      {item.status === "completed" ? "Completed" : "Incomplete"}
                    </Badge>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/report/${item._id}`)}
                    >
                      View Report
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-6">
          <div className="flex items-center gap-2 mb-4">
            <BsLightbulb className="text-[#0F3D1E]" size={16} />
            <h2 className="text-base font-bold text-[#111827]">Focus Recommendations</h2>
          </div>

          {recommendations.length === 0 ? (
            <p className="text-sm text-[#5A655E] py-6">
              Recommendations are generated automatically from missing concepts detected in your
              completed interviews.
            </p>
          ) : (
            <div className="space-y-3">
              {recommendations.map((rec) => (
                <div
                  key={rec.topic}
                  className="p-3.5 rounded-xl bg-[#F1F3EC] border border-[#E3E7DC]"
                >
                  <p className="text-xs font-bold text-[#0F3D1E]">{rec.topic}</p>
                  <p className="text-xs text-[#5A655E] mt-1">{rec.suggestion}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

export default Dashboard;
