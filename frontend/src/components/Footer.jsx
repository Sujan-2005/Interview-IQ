import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-[#E3E7DC] bg-[#F7F8F4] py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0F3D1E] text-[#B8F226] flex items-center justify-center font-bold text-xs">
            IQ
          </div>
          <div>
            <p className="text-sm font-bold text-[#111827]">InterviewIQ</p>
            <p className="text-xs text-[#5A655E]">
              AI-powered interview preparation, resume analysis, and structured feedback.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 text-xs font-medium text-[#5A655E]">
          <Link to="/pricing" className="hover:text-[#111827]">
            Pricing
          </Link>
          <Link to="/login" className="hover:text-[#111827]">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-[#111827]">
            Get Started
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
