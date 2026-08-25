import { Check, Clock, Globe2, MapPin, Send } from "lucide-react";
import { Avatar, Card } from "./ui/primitives";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { MatchRing, MatchReasons } from "./MatchScore";
import type { MatchResult, ConnectionStatus } from "../types";

interface PartnerCardProps {
  match: MatchResult;
  connectionState?: "none" | ConnectionStatus;
  connecting?: boolean;
  onConnect: () => void;
}

export function PartnerCard({ match, connectionState = "none", connecting, onConnect }: PartnerCardProps) {
  const { user, score, reasons } = match;

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start gap-3">
        <Avatar name={user.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-[15px] font-semibold text-text">{user.name}</h3>
          <p className="truncate text-xs text-primary">{user.username}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
            <MapPin className="h-3 w-3" /> {user.country}
          </p>
        </div>
        <MatchRing score={score} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Badge tone="primary">{user.englishLevel}</Badge>
        <Badge tone="neutral">{user.learningGoal}</Badge>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{user.bio}</p>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-2">
        <span className="flex items-center gap-1">
          <Globe2 className="h-3.5 w-3.5" /> {user.nativeLanguage}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" /> {user.preferredTime}
        </span>
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-2">Why you match</p>
        <MatchReasons reasons={reasons} />
      </div>

      <div className="mt-5">
        {connectionState === "accepted" ? (
          <div className="flex items-center justify-center gap-1.5 rounded-control bg-success-bg py-2.5 text-sm font-semibold text-success">
            <Check className="h-4 w-4" /> Connected
          </div>
        ) : connectionState === "pending" ? (
          <div className="flex items-center justify-center gap-1.5 rounded-control bg-bg py-2.5 text-sm font-medium text-muted">
            <Send className="h-3.5 w-3.5" /> Request sent
          </div>
        ) : connectionState === "rejected" ? (
          <div className="rounded-control bg-bg py-2.5 text-center text-sm font-medium text-muted-2">Not connected</div>
        ) : (
          <Button fullWidth loading={connecting} onClick={onConnect}>
            Connect
          </Button>
        )}
      </div>
    </Card>
  );
}
