import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "../components/AppShell";
import { Badge, Button, Card, EmptyState, LoadingState } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { useToast } from "../components/ToastProvider";

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/api/interview/analytics");
        setAnalytics(res.data);
      } catch (err) {
        toast.error(getApiErrorMessage(err, "Failed to load analytics"));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <AppShell
      title="Performance Analytics"
      subtitle="Data-driven trends across your completed interview sessions"
    >
      {loading ? (
        <LoadingState message="Analyzing interview history..." />
      ) : !analytics || analytics.completedInterviews === 0 ? (
        <EmptyState
          title="No completed interviews yet"
          description="Complete at least one interview to unlock score progression, skill comparisons, and topic gap insights."
          action={<Button onClick={() => navigate("/interview")}>Start an Interview</Button>}
        />
      ) : (
        <div className="space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <p className="text-xs font-semibold text-[#5A655E]">Completion Rate</p>
              <p className="text-2xl font-bold text-[#111827] tabular-nums mt-2">
                {analytics.completionRate}%
              </p>
              <p className="text-xs text-[#5A655E] mt-1 tabular-nums">
                {analytics.completedInterviews} of {analytics.totalInterviews} sessions
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold text-[#5A655E]">Strongest Area</p>
              <p className="text-lg font-bold text-[#0F3D1E] mt-2">
                {analytics.strongestSkill?.label || "—"}
              </p>
              <p className="text-xs text-[#5A655E] mt-1 tabular-nums">
                Avg {analytics.strongestSkill?.score ?? 0}/10
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold text-[#5A655E]">Area to Focus</p>
              <p className="text-lg font-bold text-[#D97706] mt-2">
                {analytics.weakestSkill?.label || "—"}
              </p>
              <p className="text-xs text-[#5A655E] mt-1 tabular-nums">
                Avg {analytics.weakestSkill?.score ?? 0}/10
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold text-[#5A655E]">Trend Status</p>
              <div className="mt-2">
                <Badge tone={analytics.sufficientData ? "success" : "neutral"}>
                  {analytics.sufficientData ? "Trend Active" : "Need 2+ Sessions"}
                </Badge>
              </div>
              <p className="text-xs text-[#5A655E] mt-2">
                {analytics.sufficientData
                  ? "Multi-session progression available"
                  : "Complete another round to plot progression"}
              </p>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 p-6">
              <h2 className="text-base font-bold text-[#111827] mb-1">Score Progression</h2>
              <p className="text-xs text-[#5A655E] mb-5">
                Overall, technical, and communication scores over time
              </p>

              {!analytics.sufficientData ? (
                <div className="h-64 flex items-center justify-center bg-[#F1F3EC] rounded-xl text-sm text-[#5A655E] px-6 text-center">
                  Complete at least 2 interviews to visualize your score trend over time.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.scoreProgression}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E3E7DC" />
                      <XAxis dataKey="session" stroke="#5A655E" fontSize={12} />
                      <YAxis domain={[0, 10]} stroke="#5A655E" fontSize={12} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="score"
                        name="Overall"
                        stroke="#0F3D1E"
                        fill="#B8F226"
                        fillOpacity={0.35}
                        strokeWidth={2.5}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card className="lg:col-span-5 p-6">
              <h2 className="text-base font-bold text-[#111827] mb-1">
                Performance by Interview Type
              </h2>
              <p className="text-xs text-[#5A655E] mb-5">Average score per mode</p>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.performanceByType}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E7DC" />
                    <XAxis dataKey="mode" stroke="#5A655E" fontSize={12} />
                    <YAxis domain={[0, 10]} stroke="#5A655E" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="averageScore" name="Avg Score" fill="#0F3D1E" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Frequent Missing Topics */}
          <Card className="p-6">
            <h2 className="text-base font-bold text-[#111827] mb-1">
              Frequently Missed Concepts
            </h2>
            <p className="text-xs text-[#5A655E] mb-4">
              Topics flagged in answers scoring below 6/10
            </p>
            {analytics.frequentMissingTopics.length === 0 ? (
              <p className="text-sm text-[#5A655E]">
                No recurring topic gaps detected yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {analytics.frequentMissingTopics.map((item) => (
                  <span
                    key={item.topic}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F1F3EC] border border-[#E3E7DC] text-xs font-semibold text-[#111827]"
                  >
                    <span>{item.topic}</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-[#0F3D1E] text-[#B8F226] tabular-nums">
                      {item.count}x
                    </span>
                  </span>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </AppShell>
  );
}

export default Analytics;
