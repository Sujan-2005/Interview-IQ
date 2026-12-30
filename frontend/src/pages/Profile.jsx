import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AppShell from "../components/AppShell";
import { Badge, Button, Card } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { setUserData } from "../redux/userSlice";
import { useToast } from "../components/ToastProvider";

function Profile() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const toast = useToast();

  const [name, setName] = useState(userData?.name || "");
  const [targetRole, setTargetRole] = useState(userData?.targetRole || "");
  const [experienceLevel, setExperienceLevel] = useState(userData?.experienceLevel || "");
  const [bio, setBio] = useState(userData?.bio || "");
  const [skillsInput, setSkillsInput] = useState((userData?.skills || []).join(", "));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await api.patch("/api/user/profile", {
        name,
        targetRole,
        experienceLevel,
        bio,
        skills,
      });
      dispatch(setUserData(res.data));
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell title="User Profile" subtitle="Manage your candidate identity and target role">
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 p-6 h-fit">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl bg-[#0F3D1E] text-[#B8F226] flex items-center justify-center text-xl font-bold">
              {userData?.name?.slice(0, 1).toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#111827] truncate">{userData?.name}</h2>
              <p className="text-xs text-[#5A655E] truncate">{userData?.email}</p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E3E7DC] text-sm">
            <div className="flex justify-between">
              <span className="text-[#5A655E]">Current Plan</span>
              <Badge tone="lime" className="capitalize">
                {userData?.plan || "free"}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A655E]">Available Credits</span>
              <span className="font-bold text-[#0F3D1E] tabular-nums">
                {userData?.credits ?? 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A655E]">Auth Provider</span>
              <span className="font-medium capitalize text-[#111827]">
                {userData?.authProvider || "google"}
              </span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-8 p-6 sm:p-8">
          <h3 className="text-base font-bold text-[#111827] mb-5">Candidate Details</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="iq-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Target Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Full-Stack MERN Developer"
                  className="iq-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Experience Level
              </label>
              <input
                type="text"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                placeholder="e.g. 2 years"
                className="iq-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Core Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="React, Node.js, MongoDB, System Design"
                className="iq-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief summary of your background and interview goals..."
                className="iq-input text-sm resize-none"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}

export default Profile;
