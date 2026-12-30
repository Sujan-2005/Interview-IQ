import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { signInWithPopup } from "firebase/auth";
import { FcGoogle } from "react-icons/fc";
import { auth, provider } from "../utils/firebase";
import api, { getApiErrorMessage } from "../utils/api";
import { setUserData } from "../redux/userSlice";
import { useToast } from "../components/ToastProvider";
import { Button } from "../components/ui/Primitives";

function Auth({ isModel = false, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode); // login | register | forgot | reset
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [devTokenNotice, setDevTokenNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const redirectTo = location.state?.from || "/dashboard";

  const handleSuccessAuth = (data) => {
    if (data?.token) {
      localStorage.setItem("token", data.token);
    }
    dispatch(setUserData(data));
    toast.success("Welcome to InterviewIQ");
    if (!isModel) {
      navigate(redirectTo, { replace: true });
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      const response = await signInWithPopup(auth, provider);
      const idToken = await response.user.getIdToken();
      const result = await api.post("/api/auth/google", { idToken });
      handleSuccessAuth(result.data);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Google sign-in failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        const res = await api.post("/api/auth/login", { email, password });
        handleSuccessAuth(res.data);
      } else if (mode === "register") {
        const res = await api.post("/api/auth/register", { name, email, password });
        handleSuccessAuth(res.data);
      } else if (mode === "forgot") {
        const res = await api.post("/api/auth/forgot-password", { email });
        toast.success(res.data.message);
        if (res.data.devResetToken) {
          setDevTokenNotice(res.data.devResetToken);
          setResetToken(res.data.devResetToken);
        }
        setMode("reset");
      } else if (mode === "reset") {
        const res = await api.post("/api/auth/reset-password", {
          token: resetToken,
          newPassword,
        });
        toast.success(res.data.message);
        setDevTokenNotice("");
        setMode("login");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const titles = {
    login: {
      heading: "Sign in to InterviewIQ",
      sub: "Continue your mock interviews, resume reviews, and performance analytics.",
    },
    register: {
      heading: "Create your account",
      sub: "Start with 100 free AI credits and structured interview coaching.",
    },
    forgot: {
      heading: "Reset your password",
      sub: "Enter your account email to generate a password reset token.",
    },
    reset: {
      heading: "Set a new password",
      sub: "Enter your reset token and choose a new password (min 8 characters).",
    },
  };

  return (
    <div
      className={
        isModel
          ? "w-full"
          : "min-h-screen bg-[#F7F8F4] flex flex-col justify-center items-center px-4 py-12"
      }
    >
      {!isModel && (
        <Link to="/" className="flex items-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-[#0F3D1E] text-[#B8F226] flex items-center justify-center font-bold text-sm">
            IQ
          </div>
          <span className="text-lg font-bold text-[#111827]">InterviewIQ</span>
        </Link>
      )}

      <div className="w-full max-w-md bg-white border border-[#E3E7DC] rounded-2xl p-7 sm:p-8 shadow-sm">
        <div className="mb-6">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F1F3EC] text-[#0F3D1E] border border-[#E3E7DC] mb-3">
            AI Interview Studio
          </span>
          <h1 className="text-2xl font-bold text-[#111827]">{titles[mode].heading}</h1>
          <p className="text-sm text-[#5A655E] mt-1.5">{titles[mode].sub}</p>
        </div>

        {(mode === "login" || mode === "register") && (
          <>
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-[#E3E7DC] bg-[#F1F3EC] hover:bg-[#E3E7DC]/60 text-[#111827] text-sm font-semibold transition cursor-pointer disabled:opacity-50"
            >
              <FcGoogle size={18} />
              Continue with Google
            </button>

            <div className="relative my-5 flex items-center">
              <div className="flex-1 border-t border-[#E3E7DC]" />
              <span className="px-3 text-xs text-[#5A655E] uppercase tracking-wider">
                or with email
              </span>
              <div className="flex-1 border-t border-[#E3E7DC]" />
            </div>
          </>
        )}

        {devTokenNotice && mode === "reset" && (
          <div className="mb-4 p-3 rounded-xl bg-[#F1F3EC] border border-[#E3E7DC] text-xs text-[#111827]">
            <p className="font-semibold text-[#0F3D1E]">Development Reset Token:</p>
            <p className="font-mono break-all mt-1">{devTokenNotice}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="iq-input text-sm"
              />
            </div>
          )}

          {(mode === "login" || mode === "register" || mode === "forgot") && (
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="iq-input text-sm"
              />
            </div>
          )}

          {(mode === "login" || mode === "register") && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#111827]">
                  Password
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-xs font-medium text-[#0F3D1E] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="iq-input text-sm"
              />
            </div>
          )}

          {mode === "reset" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Reset Token
                </label>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste reset token"
                  className="iq-input text-sm font-mono"
                />
              </div>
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
            </>
          )}

          <Button type="submit" disabled={loading} className="w-full" size="lg">
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : mode === "register"
              ? "Create Account"
              : mode === "forgot"
              ? "Generate Reset Token"
              : "Update Password"}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E3E7DC] text-center text-xs text-[#5A655E]">
          {mode === "login" && (
            <p>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("register")}
                className="font-semibold text-[#0F3D1E] hover:underline cursor-pointer"
              >
                Create one free
              </button>
            </p>
          )}
          {mode === "register" && (
            <p>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="font-semibold text-[#0F3D1E] hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          )}
          {(mode === "forgot" || mode === "reset") && (
            <p>
              Remembered your password?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="font-semibold text-[#0F3D1E] hover:underline cursor-pointer"
              >
                Back to sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Auth;
