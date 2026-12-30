import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AppShell from "../components/AppShell";
import { Button, Card } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { setUserData } from "../redux/userSlice";
import { useToast } from "../components/ToastProvider";

function Settings() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const toast = useToast();

  const [defaultMode, setDefaultMode] = useState(
    userData?.preferences?.defaultMode || "Technical"
  );
  const [defaultDifficulty, setDefaultDifficulty] = useState(
    userData?.preferences?.defaultDifficulty || "Intermediate"
  );
  const [voiceGender, setVoiceGender] = useState(
    userData?.preferences?.voiceGender || "female"
  );
  const [emailNotifications, setEmailNotifications] = useState(
    userData?.preferences?.emailNotifications ?? true
  );
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  const savePreferences = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const res = await api.patch("/api/user/profile", {
        preferences: {
          defaultMode,
          defaultDifficulty,
          voiceGender,
          emailNotifications,
        },
      });
      dispatch(setUserData(res.data));
      toast.success("Interview preferences saved");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      const res = await api.post("/api/user/change-password", {
        currentPassword,
        newPassword,
      });
      toast.success(res.data.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <AppShell title="Settings" subtitle="Configure interview defaults and account security">
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 sm:p-8">
          <h2 className="text-base font-bold text-[#111827] mb-5">Interview Defaults</h2>
          <form onSubmit={savePreferences} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Default Interview Type
              </label>
              <select
                value={defaultMode}
                onChange={(e) => setDefaultMode(e.target.value)}
                className="iq-input text-sm"
              >
                <option value="Technical">Technical</option>
                <option value="HR">HR</option>
                <option value="Behavioral">Behavioral</option>
                <option value="Coding">Coding</option>
                <option value="Resume-based">Resume-based</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Default Difficulty
              </label>
              <select
                value={defaultDifficulty}
                onChange={(e) => setDefaultDifficulty(e.target.value)}
                className="iq-input text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                AI Interviewer Voice
              </label>
              <select
                value={voiceGender}
                onChange={(e) => setVoiceGender(e.target.value)}
                className="iq-input text-sm"
              >
                <option value="female">Female Voice</option>
                <option value="male">Male Voice</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#111827] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-4 h-4 accent-[#0F3D1E]"
              />
              Receive session summary reminders
            </label>

            <div className="pt-2">
              <Button type="submit" disabled={savingPrefs}>
                {savingPrefs ? "Saving..." : "Save Preferences"}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-6 sm:p-8">
          <h2 className="text-base font-bold text-[#111827] mb-1">Password &amp; Security</h2>
          <p className="text-xs text-[#5A655E] mb-5">
            {userData?.authProvider === "google"
              ? "You signed in with Google. You can also set a local password below."
              : "Update your account password (minimum 8 characters)."}
          </p>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            {userData?.authProvider === "local" && (
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="iq-input text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="iq-input text-sm"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={savingPass}>
                {savingPass ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}

export default Settings;
