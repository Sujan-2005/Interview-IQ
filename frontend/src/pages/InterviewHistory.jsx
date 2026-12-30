import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsClockHistory, BsSearch } from "react-icons/bs";
import AppShell from "../components/AppShell";
import { Badge, Button, Card, EmptyState, LoadingState } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { useToast } from "../components/ToastProvider";

function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("ALL");
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await api.get("/api/interview/get-interview");
        setInterviews(res.data);
      } catch (err) {
        toast.error(getApiErrorMessage(err, "Failed to load interview history"));
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filtered = useMemo(() => {
    return interviews.filter((item) => {
      const matchesMode = modeFilter === "ALL" || item.mode === modeFilter;
      const matchesSearch =
        !search.trim() ||
        item.role?.toLowerCase().includes(search.trim().toLowerCase());
      return matchesMode && matchesSearch;
    });
  }, [interviews, modeFilter, search]);

  return (
    <AppShell
      title="Interview History"
      subtitle="Review past mock interviews, scores, and detailed feedback reports"
    >
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <BsSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A655E]" size={14} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by role..."
            className="iq-input pl-9 text-sm bg-white"
          />
        </div>
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="iq-input sm:w-48 text-sm bg-white"
        >
          <option value="ALL">All Types</option>
          <option value="Technical">Technical</option>
          <option value="HR">HR</option>
          <option value="Behavioral">Behavioral</option>
          <option value="Coding">Coding</option>
          <option value="Resume-based">Resume-based</option>
          <option value="Custom">Custom</option>
        </select>
      </div>

      {loading ? (
        <LoadingState message="Loading interview history..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BsClockHistory size={20} />}
          title="No interviews found"
          description={
            interviews.length === 0
              ? "You haven't taken any mock interviews yet. Start your first session now."
              : "No interviews match your current filter."
          }
          action={<Button onClick={() => navigate("/interview")}>Start Mock Interview</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card
              key={item._id}
              onClick={() => navigate(`/report/${item._id}`)}
              className="p-5 hover:border-[#0F3D1E] transition cursor-pointer"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-[#111827]">{item.role}</h3>
                  <p className="text-xs text-[#5A655E] mt-1">
                    {item.experience} • {item.mode} • {item.difficulty || "Intermediate"} •{" "}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-bold text-[#0F3D1E] tabular-nums">
                      {item.finalScore ?? 0}/10
                    </p>
                    <p className="text-[11px] text-[#5A655E]">Overall Score</p>
                  </div>
                  <Badge tone={item.status === "completed" ? "success" : "warning"}>
                    {item.status === "completed" ? "Completed" : "Incomplete"}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export default InterviewHistory;
