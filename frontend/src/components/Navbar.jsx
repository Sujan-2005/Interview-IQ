import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { BsCoin, BsList, BsX } from "react-icons/bs";
import api from "../utils/api";
import { setUserData } from "../redux/userSlice";

function Navbar() {
  const { userData } = useSelector((state) => state.user);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      await api.get("/api/auth/logout");
    } catch {
      // ignore
    }
    localStorage.removeItem("token");
    dispatch(setUserData(null));
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F4]/90 backdrop-blur-md border-b border-[#E3E7DC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#0F3D1E] text-[#B8F226] flex items-center justify-center font-bold text-sm">
            IQ
          </div>
          <span className="text-base font-bold text-[#111827] tracking-tight">
            InterviewIQ
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5A655E]">
          <a href="#features" className="hover:text-[#111827] transition">
            Features
          </a>
          <a href="#toolkit" className="hover:text-[#111827] transition">
            Toolkit
          </a>
          <button
            onClick={() => navigate("/pricing")}
            className="hover:text-[#111827] transition cursor-pointer"
          >
            Pricing
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {userData ? (
            <>
              <button
                onClick={() => navigate("/pricing")}
                className="inline-flex items-center gap-1.5 bg-[#F1F3EC] border border-[#E3E7DC] px-3 py-1.5 rounded-full text-xs font-semibold text-[#111827] tabular-nums cursor-pointer"
              >
                <BsCoin className="text-[#0F3D1E]" size={14} />
                {userData.credits ?? 0} credits
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="bg-[#0F3D1E] hover:bg-[#14532D] text-white px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-[#5A655E] hover:text-[#111827] px-2 py-1.5 cursor-pointer"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate("/login")}
                className="text-sm font-medium text-[#111827] hover:text-[#0F3D1E] px-3 py-2 cursor-pointer"
              >
                Sign in
              </button>
              <button
                onClick={() => navigate("/register")}
                className="bg-[#0F3D1E] hover:bg-[#14532D] text-white px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-xl bg-white border border-[#E3E7DC] text-[#111827]"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <BsX size={18} /> : <BsList size={18} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E3E7DC] bg-white px-4 py-4 space-y-3">
          <button
            onClick={() => {
              setMobileOpen(false);
              navigate("/pricing");
            }}
            className="block w-full text-left text-sm font-medium text-[#111827] py-1.5"
          >
            Pricing
          </button>
          {userData ? (
            <>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/dashboard");
                }}
                className="w-full bg-[#0F3D1E] text-white py-2.5 rounded-xl text-sm font-semibold"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full text-center text-sm text-[#DC2626] py-1.5"
              >
                Sign out
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/login");
                }}
                className="border border-[#E3E7DC] bg-[#F1F3EC] text-[#111827] py-2.5 rounded-xl text-sm font-semibold"
              >
                Sign in
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/register");
                }}
                className="bg-[#0F3D1E] text-white py-2.5 rounded-xl text-sm font-semibold"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
