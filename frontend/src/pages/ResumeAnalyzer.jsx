import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BsCheckCircleFill,
  BsExclamationTriangle,
  BsFileEarmarkPdf,
  BsLightningCharge,
  BsUpload,
} from "react-icons/bs";
import AppShell from "../components/AppShell";
import { Badge, Button, Card, EmptyState, LoadingState } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { useToast } from "../components/ToastProvider";

function ResumeAnalyzer() {
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editExtracted, setEditExtracted] = useState(null);

  const navigate = useNavigate();
  const toast = useToast();

  const loadResumes = async () => {
    setLoadingList(true);
    try {
      const res = await api.get("/api/interview/resumes");
      setResumes(res.data);
      if (res.data.length > 0 && !selected) {
        setSelected(res.data[0]);
        setEditExtracted(res.data[0].extracted);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load resumes"));
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleSelect = (item) => {
    setSelected(item);
    setEditExtracted(item.extracted);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.warning("Please select a PDF resume first");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (targetRole.trim()) formData.append("targetRole", targetRole.trim());

      const res = await api.post("/api/interview/resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Resume analyzed and saved");
      setFile(null);
      await loadResumes();

      const created = {
        _id: res.data.resumeId,
        fileName: res.data.fileName,
        targetRole: targetRole.trim(),
        extracted: res.data.extracted,
        analysis: res.data.analysis,
        createdAt: new Date().toISOString(),
      };
      setSelected(created);
      setEditExtracted(created.extracted);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Resume analysis failed"));
    } finally {
      setUploading(false);
    }
  };

  const handleSaveExtracted = async () => {
    if (!selected?._id || !editExtracted) return;
    setSaving(true);
    try {
      const res = await api.patch(`/api/interview/resumes/${selected._id}`, {
        extracted: editExtracted,
      });
      setSelected(res.data);
      setResumes((prev) => prev.map((r) => (r._id === res.data._id ? res.data : r)));
      toast.success("Extracted details saved");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update resume details"));
    } finally {
      setSaving(false);
    }
  };

  const updateListField = (field, value) => {
    setEditExtracted((prev) => ({
      ...prev,
      [field]: value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }));
  };

  return (
    <AppShell
      title="Resume Upload & Analyzer"
      subtitle="Extract structured skills, check role alignment, and review before interviewing"
    >
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Upload + Saved Resumes */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-6">
            <h2 className="text-base font-bold text-[#111827] mb-1">Upload New Resume</h2>
            <p className="text-xs text-[#5A655E] mb-4">PDF up to 5 MB</p>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Target Role (Optional)
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Backend Node.js Engineer"
                  className="iq-input text-sm"
                />
              </div>

              <label className="block border-2 border-dashed border-[#E3E7DC] hover:border-[#0F3D1E] bg-[#F1F3EC] rounded-2xl p-6 text-center cursor-pointer transition">
                <BsUpload className="mx-auto text-[#0F3D1E] mb-2" size={22} />
                <p className="text-xs font-semibold text-[#111827]">
                  {file ? file.name : "Click to select PDF resume"}
                </p>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>

              <Button type="submit" disabled={uploading || !file} className="w-full">
                {uploading ? "Analyzing PDF..." : "Analyze Resume"}
              </Button>
            </form>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-bold text-[#111827] mb-3">Saved Resumes</h2>
            {loadingList ? (
              <p className="text-xs text-[#5A655E]">Loading...</p>
            ) : resumes.length === 0 ? (
              <p className="text-xs text-[#5A655E]">No resumes uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {resumes.map((r) => (
                  <button
                    key={r._id}
                    onClick={() => handleSelect(r)}
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center gap-3 ${
                      selected?._id === r._id
                        ? "bg-[#B8F226]/30 border-[#0F3D1E]"
                        : "bg-[#F7F8F4] border-[#E3E7DC] hover:bg-[#F1F3EC]"
                    }`}
                  >
                    <BsFileEarmarkPdf className="text-[#0F3D1E] shrink-0" size={16} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#111827] truncate">
                        {r.fileName}
                      </p>
                      <p className="text-[11px] text-[#5A655E] truncate">
                        {r.extracted?.role || "Parsed Resume"} •{" "}
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Analysis & Editable Review */}
        <div className="lg:col-span-8">
          {loadingList ? (
            <LoadingState message="Loading resume analysis..." />
          ) : !selected || !editExtracted ? (
            <EmptyState
              icon={<BsFileEarmarkPdf size={20} />}
              title="No resume selected"
              description="Upload a PDF resume on the left to extract your skills, projects, and role-gap insights."
            />
          ) : (
            <div className="space-y-6">
              {/* Summary Header */}
              <Card dark className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge tone="lime" className="mb-2">
                    ATS Match Score: {selected.analysis?.atsScore ?? 0}/100
                  </Badge>
                  <h2 className="text-xl font-bold">{selected.fileName}</h2>
                  <p className="text-xs text-white/80 mt-1">
                    {selected.analysis?.roleRelevance}
                  </p>
                </div>
                <Button
                  variant="accent"
                  onClick={() =>
                    navigate("/interview", { state: { resumeId: selected._id } })
                  }
                >
                  <BsLightningCharge size={14} />
                  Use in Interview
                </Button>
              </Card>

              {/* Strengths & Gaps */}
              <div className="grid sm:grid-cols-2 gap-4">
                <Card className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <BsCheckCircleFill className="text-[#16A34A]" size={15} />
                    <h3 className="text-sm font-bold text-[#111827]">Strengths</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#5A655E] list-disc list-inside">
                    {(selected.analysis?.strengths || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <BsExclamationTriangle className="text-[#D97706]" size={15} />
                    <h3 className="text-sm font-bold text-[#111827]">Missing / Suggested Skills</h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selected.analysis?.missingSkills || []).length === 0 ? (
                      <p className="text-xs text-[#5A655E]">No major gaps flagged.</p>
                    ) : (
                      selected.analysis.missingSkills.map((skill, i) => (
                        <Badge key={i} tone="warning">
                          {skill}
                        </Badge>
                      ))
                    )}
                  </div>
                </Card>
              </div>

              {/* Editable Extracted Info */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-[#111827]">
                      Review &amp; Edit Extracted Details
                    </h3>
                    <p className="text-xs text-[#5A655E]">
                      Verify accuracy before starting a resume-grounded interview
                    </p>
                  </div>
                  <Button size="sm" onClick={handleSaveExtracted} disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Name</label>
                    <input
                      type="text"
                      value={editExtracted.name || ""}
                      onChange={(e) =>
                        setEditExtracted({ ...editExtracted, name: e.target.value })
                      }
                      className="iq-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email</label>
                    <input
                      type="text"
                      value={editExtracted.email || ""}
                      onChange={(e) =>
                        setEditExtracted({ ...editExtracted, email: e.target.value })
                      }
                      className="iq-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Phone</label>
                    <input
                      type="text"
                      value={editExtracted.phone || ""}
                      onChange={(e) =>
                        setEditExtracted({ ...editExtracted, phone: e.target.value })
                      }
                      className="iq-input text-xs"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Inferred Role</label>
                    <input
                      type="text"
                      value={editExtracted.role || ""}
                      onChange={(e) =>
                        setEditExtracted({ ...editExtracted, role: e.target.value })
                      }
                      className="iq-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Experience</label>
                    <input
                      type="text"
                      value={editExtracted.experience || ""}
                      onChange={(e) =>
                        setEditExtracted({ ...editExtracted, experience: e.target.value })
                      }
                      className="iq-input text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Programming Languages (comma separated)
                    </label>
                    <input
                      type="text"
                      value={(editExtracted.programmingLanguages || []).join(", ")}
                      onChange={(e) => updateListField("programmingLanguages", e.target.value)}
                      className="iq-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Frameworks &amp; Libraries (comma separated)
                    </label>
                    <input
                      type="text"
                      value={(editExtracted.frameworks || []).join(", ")}
                      onChange={(e) => updateListField("frameworks", e.target.value)}
                      className="iq-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Technical Skills (comma separated)
                    </label>
                    <input
                      type="text"
                      value={(editExtracted.technicalSkills || []).join(", ")}
                      onChange={(e) => updateListField("technicalSkills", e.target.value)}
                      className="iq-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Education (comma separated)
                    </label>
                    <input
                      type="text"
                      value={(editExtracted.education || []).join(", ")}
                      onChange={(e) => updateListField("education", e.target.value)}
                      className="iq-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Certifications (comma separated)
                    </label>
                    <input
                      type="text"
                      value={(editExtracted.certifications || []).join(", ")}
                      onChange={(e) => updateListField("certifications", e.target.value)}
                      className="iq-input text-xs"
                    />
                  </div>
                </div>

                {(selected.analysis?.suggestions || []).length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[#E3E7DC]">
                    <h4 className="text-xs font-bold text-[#111827] mb-2">
                      Improvement Suggestions
                    </h4>
                    <ul className="space-y-1 text-xs text-[#5A655E] list-disc list-inside">
                      {selected.analysis.suggestions.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export default ResumeAnalyzer;
