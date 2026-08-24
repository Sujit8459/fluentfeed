import { Check } from "lucide-react";
import type { MatchReason } from "../types";

function tone(score: number) {
  if (score >= 70) return "#4F46E5";
  if (score >= 40) return "#F97316";
  return "#94A3B8";
}

export function MatchRing({ score }: { score: number }) {
  const color = tone(score);
  return (
    <div
      className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
      style={{ background: `conic-gradient(${color} ${score * 3.6}deg, #E2E8F0 0deg)` }}
    >
      <div className="flex h-11 w-11 flex-col items-center justify-center rounded-full bg-white">
        <span className="font-heading text-[13px] font-bold leading-none text-text">{score}%</span>
      </div>
    </div>
  );
}

export function MatchReasons({ reasons }: { reasons: MatchReason[] }) {
  if (reasons.length === 0) {
    return <p className="text-xs text-muted">No overlapping criteria yet.</p>;
  }
  return (
    <ul className="space-y-1">
      {reasons.map((r) => (
        <li key={r.label} className="flex items-center gap-1.5 text-xs text-muted">
          <Check className="h-3.5 w-3.5 shrink-0 text-success" />
          {r.label}
        </li>
      ))}
    </ul>
  );
}
