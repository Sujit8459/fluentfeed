import { Clock, Sparkles } from "lucide-react";
import { Button } from "./ui/Button";
import { Card } from "./ui/primitives";

interface MissionCardProps {
  topic: string;
  onStart?: () => void;
  starting?: boolean;
}

export function MissionCard({
  topic,
  onStart,
  starting = false,
}: MissionCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="bg-nav px-6 py-6 sm:px-8 sm:py-8">
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-white/10 px-3 py-1 text-xs font-semibold text-white/70">
          <Sparkles className="h-3.5 w-3.5 text-secondary" />
          Today's Practice Mission
        </span>

        <p className="mt-4 font-heading text-xl font-semibold leading-snug text-white sm:text-2xl">
          "{topic}"
        </p>

        <div className="mt-4 flex items-center gap-1.5 text-sm text-white/60">
          <Clock className="h-4 w-4" />
          5 minutes
        </div>
      </div>

      <div className="px-6 py-5 sm:px-8">
        <p className="text-sm leading-relaxed text-muted">
          Discuss this topic with your practice partner and
          try to use new vocabulary during the conversation.
        </p>

        <div className="mt-5">
          {onStart && (
            <Button
              variant="cta"
              onClick={onStart}
              loading={starting}
              className="w-full"
            >
              Start Practice
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}