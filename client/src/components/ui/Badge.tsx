import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

type Tone = "neutral" | "primary" | "success" | "pending" | "error";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

const toneClasses: Record<Tone, string> = {
  neutral: "bg-bg text-muted border border-border",
  primary: "bg-primary/10 text-primary",
  success: "bg-success-bg text-success",
  pending: "bg-pending-bg text-pending",
  error: "bg-error-bg text-error",
};

export function Badge({ tone = "neutral", className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill px-2.5 py-1 text-xs font-semibold tracking-wide",
        toneClasses[tone],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
