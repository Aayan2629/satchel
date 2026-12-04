"use client";

import { motion } from "framer-motion";

export function ScoreRing({ score, size = 56 }: { score: number; size?: number }) {
  const r = size / 2 - 5;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? "#0f766e" : score >= 60 ? "#14b8a6" : score >= 40 ? "#d97706" : "#94a3b8";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-label={`Match score ${score}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef2f2" strokeWidth={5} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - score / 100) }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-bold tracking-tight" style={{ fontSize: size * 0.3, color }}>
        {score}
      </span>
    </div>
  );
}
