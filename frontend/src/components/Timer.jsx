import React from "react";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

function Timer({ timeLeft, totalTime = 60 }) {
  const safeTotal = Math.max(1, totalTime || 60);
  const percentage = Math.max(0, Math.min(100, (timeLeft / safeTotal) * 100));
  const isLow = timeLeft <= 15;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s}s`;
  };

  return (
    <div className="w-20 h-20 tabular-nums">
      <CircularProgressbar
        value={percentage}
        text={formatTime(timeLeft)}
        styles={buildStyles({
          textSize: "24px",
          pathColor: isLow ? "#DC2626" : "#0F3D1E",
          textColor: isLow ? "#DC2626" : "#111827",
          trailColor: "#E3E7DC",
        })}
      />
    </div>
  );
}

export default Timer;
