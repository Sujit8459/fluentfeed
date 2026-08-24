import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-card border border-border bg-white shadow-sm", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

interface SegmentedControlProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div className="flex rounded-control border border-border bg-bg p-1">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn(
            "flex-1 rounded-[7px] py-2 text-sm font-medium transition-colors duration-150",
            value === opt ? "bg-white text-text shadow-sm" : "text-muted hover:text-text"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

const AVATAR_COLORS = ["#4F46E5", "#7C3AED", "#F97316", "#10B981", "#0EA5E9", "#EC4899"];

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash);
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const color = AVATAR_COLORS[hashName(name) % AVATAR_COLORS.length];

  return (
    <div
      className="flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.38 }}
    >
      {initials}
    </div>
  );
}
