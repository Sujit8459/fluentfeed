import { Clock, UserRound } from "lucide-react";
import { Button } from "./ui/Button";
import { Card } from "./ui/primitives";

interface PracticeWaitingProps {
  partnerName: string;
  secondsRemaining: number;
  youStarted: boolean;
  partnerStarted: boolean;
  onStart: () => void;
  onCancel: () => void;
  starting?: boolean;
}

export function PracticeWaiting({
  partnerName,
  secondsRemaining,
  youStarted,
  partnerStarted,
  onStart,
  onCancel,
  starting = false,
}: PracticeWaitingProps) {
  if (!youStarted && partnerStarted) {
    return (
      <Card className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="h-5 w-5" />
          </div>

          <div>
            <h2 className="font-heading text-lg font-semibold text-text">
              Incoming practice call
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-muted">
              {partnerName} is calling you for practice. Answer to
              begin the voice session together.
            </p>
          </div>
        </div>

        <div className="mt-5 text-3xl font-bold tabular-nums text-primary">
          {secondsRemaining}s
        </div>

        <p className="mt-1 text-xs text-muted">
          Answer before the call times out.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button
            variant="cta"
            onClick={onStart}
            loading={starting}
            fullWidth
          >
            Answer Call
          </Button>

          <Button
            variant="secondary"
            onClick={onCancel}
            fullWidth
          >
            Decline Call
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 text-center sm:p-8">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Clock className="h-5 w-5" />
      </div>

      <h2 className="mt-4 font-heading text-lg font-semibold text-text">
        Calling {partnerName}
      </h2>

      <p className="mt-1 text-sm text-muted">
        Waiting for {partnerName} to answer your call.
      </p>

      <div className="mt-5 text-3xl font-bold tabular-nums text-primary">
        {secondsRemaining}s
      </div>

      <p className="mt-1 text-xs text-muted">
        If they don't join, this practice session will expire.
      </p>

      <Button
        variant="secondary"
        onClick={onCancel}
        className="mt-5"
      >
        Cancel Practice
      </Button>
    </Card>
  );
}