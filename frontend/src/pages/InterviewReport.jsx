import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import Step3Report from "../components/Step3Report";
import { Button, EmptyState, LoadingState } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { useToast } from "../components/ToastProvider";

function InterviewReport() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/api/interview/report/${id}`);
        setReport(res.data);
      } catch (err) {
        const msg = getApiErrorMessage(err, "Failed to load interview report");
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <AppShell title="Interview Report">
        <LoadingState message="Loading interview report..." />
      </AppShell>
    );
  }

  if (error || !report) {
    return (
      <AppShell title="Interview Report">
        <EmptyState
          title="Report unavailable"
          description={error || "We could not find this interview report."}
          action={<Button onClick={() => navigate("/history")}>Back to History</Button>}
        />
      </AppShell>
    );
  }

  return <Step3Report report={report} />;
}

export default InterviewReport;
