import { AlertCircle, Inbox, RotateCcw } from "lucide-react";
import { Button } from "./Button";

export function PartnerCardSkeleton() {
  return (
    <div className="rounded-card border border-border bg-white p-5 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-bg" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-2/3 rounded bg-bg" />
          <div className="h-3 w-1/3 rounded bg-bg" />
        </div>
        <div className="h-8 w-14 rounded-pill bg-bg" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-bg" />
        <div className="h-3 w-5/6 rounded bg-bg" />
      </div>
      <div className="mt-4 h-9 w-full rounded-control bg-bg" />
    </div>
  );
}

export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <PartnerCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-border bg-white px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-bg">
        <Inbox className="h-5 w-5 text-muted" />
      </div>
      <h3 className="font-heading text-base font-semibold text-text">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
      {action && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-border bg-white px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-bg">
        <AlertCircle className="h-5 w-5 text-error" />
      </div>
      <h3 className="font-heading text-base font-semibold text-text">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>
      <Button variant="primary" size="sm" className="mt-5" onClick={onRetry}>
        <RotateCcw className="h-3.5 w-3.5" /> Retry
      </Button>
    </div>
  );
}
