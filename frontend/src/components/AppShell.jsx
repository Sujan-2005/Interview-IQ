import React, { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  BsGrid,
  BsMic,
  BsFileEarmarkText,
  BsClockHistory,
  BsBarChart,
  BsCreditCard,
  BsPerson,
  BsGear,
  BsSearch,
  BsUpload,
  BsBoxArrowRight,
  BsList,
  BsX,
  BsLightningCharge,
} from "react-icons/bs";
import api from "../utils/api";
import { setUserData } from "../redux/userSlice";
import { useToast } from "./ToastProvider";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: BsGrid },
  { to: "/interview", label: "Interview Setup", icon: BsMic },
  { to: "/resume-upload", label: "Resume Upload", icon: BsUpload },
  { to: "/resume-analyzer", label: "Resume Analyzer", icon: BsFileEarmarkText },
  { to: "/history", label: "Interview History", icon: BsClockHistory },
  { to: "/analytics", label: "Analytics", icon: BsBarChart },
  { to: "/pricing", label: "Pricing & Credits", icon: BsCreditCard },
  { to: "/profile", label: "Profile", icon: BsPerson },
  { to: "/settings", label: "Settings", icon: BsGear },
];

function SidebarContent({
  search,
  setSearch,
  filteredNav,
  userData,
  onNavigate,
  onLogout,
}) {
  return (
    <div className="flex flex-col h-full bg-white border-r border-[#E3E7DC] p-4">
      <button
        onClick={() => onNavigate("/")}
        className="flex items-center gap-2.5 px-2 py-2 mb-4 text-left cursor-pointer"
      >
        <div className="w-9 h-9 rounded-xl bg-[#0F3D1E] text-[#B8F226] flex items-center justify-center font-bold text-sm">
          IQ
        </div>
        <div>
          <p className="text-sm font-bold text-[#111827] leading-none">InterviewIQ</p>
          <p className="text-[11px] text-[#5A655E] mt-0.5">AI Interview Studio</p>
        </div>
      </button>

      <div className="relative mb-4">
        <BsSearch
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5A655E]"
          size={13}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search workspace..."
          className="w-full bg-[#F1F3EC] border border-[#E3E7DC] rounded-xl pl-8 pr-3 py-2 text-xs text-[#111827] placeholder-[#5A655E] focus:outline-none focus:border-[#0F3D1E]"
        />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {filteredNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onNavigate(null)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#B8F226] text-[#111827] font-semibold"
                    : "text-[#5A655E] hover:bg-[#F1F3EC] hover:text-[#111827]"
                }`
              }
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-4 bg-[#F1F3EC] border border-[#E3E7DC] rounded-2xl p-3.5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-[#111827] capitalize">
            {userData?.plan || "free"} Plan
          </span>
          <span className="text-xs font-bold text-[#0F3D1E] tabular-nums">
            {userData?.credits ?? 0} credits
          </span>
        </div>
        <p className="text-[11px] text-[#5A655E] mb-3">
          Unlock more AI mock sessions and priority models.
        </p>
        <button
          onClick={() => onNavigate("/pricing")}
          className="w-full bg-[#0F3D1E] hover:bg-[#14532D] text-white text-xs font-semibold py-2 rounded-xl transition cursor-pointer"
        >
          Upgrade Plan
        </button>
      </div>

      <div className="mt-3 pt-3 border-t border-[#E3E7DC] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#0F3D1E] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {userData?.name?.slice(0, 1).toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#111827] truncate">
              {userData?.name || "Candidate"}
            </p>
            <p className="text-[11px] text-[#5A655E] truncate">{userData?.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          title="Sign out"
          className="p-2 rounded-lg text-[#5A655E] hover:text-[#DC2626] hover:bg-[#FEE2E2]/50 transition cursor-pointer"
        >
          <BsBoxArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}

function AppShell({ title, subtitle, actions, children }) {
  const { userData } = useSelector((state) => state.user);
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const filteredNav = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(q));
  }, [search]);

  const handleLogout = async () => {
    try {
      await api.get("/api/auth/logout");
    } catch {
      // Clear local session regardless
    }
    localStorage.removeItem("token");
    dispatch(setUserData(null));
    toast.info("Signed out successfully");
    navigate("/");
  };

  const handleSidebarNav = (path) => {
    setMobileOpen(false);
    if (path) navigate(path);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent
          search={search}
          setSearch={setSearch}
          filteredNav={filteredNav}
          userData={userData}
          onNavigate={handleSidebarNav}
          onLogout={handleLogout}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#F1F3EC] text-[#111827]"
              aria-label="Close navigation"
            >
              <BsX size={18} />
            </button>
            <SidebarContent
              search={search}
              setSearch={setSearch}
              filteredNav={filteredNav}
              userData={userData}
              onNavigate={handleSidebarNav}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#F7F8F4]/90 backdrop-blur-md border-b border-[#E3E7DC] px-4 sm:px-8 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-[#E3E7DC] text-[#111827]"
                aria-label="Open menu"
              >
                <BsList size={18} />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-[#111827] truncate">
                  {title || `Welcome back, ${userData?.name?.split(" ")[0] || "Candidate"}`}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[#5A655E] truncate">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {actions}
              <button
                onClick={() => navigate("/interview")}
                className="hidden sm:inline-flex items-center gap-2 bg-[#0F3D1E] hover:bg-[#14532D] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                <BsLightningCharge size={13} className="text-[#B8F226]" />
                Start Interview
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AppShell;
