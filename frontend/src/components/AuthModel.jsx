import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { FaTimes } from "react-icons/fa";
import Auth from "../pages/Auth";

function AuthModel({ onClose, initialMode = "login" }) {
  const { userData } = useSelector((state) => state.user);

  useEffect(() => {
    if (userData) {
      onClose();
    }
  }, [userData, onClose]);

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-xs px-4">
      <div className="relative w-full max-w-md">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-10 p-2 rounded-lg text-[#5A655E] hover:text-[#111827] hover:bg-[#F1F3EC] cursor-pointer"
        >
          <FaTimes size={16} />
        </button>
        <Auth isModel={true} initialMode={initialMode} />
      </div>
    </div>
  );
}

export default AuthModel;
