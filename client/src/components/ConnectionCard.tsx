import { Check, X, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "./ui/primitives";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import type { Connection, ConnectionStatus, UserProfile } from "../types";

interface ConnectionCardProps {
  connection: Connection;
  otherUser: UserProfile;
  perspective: "incoming" | "outgoing" | "connected";
  onAccept?: () => void;
  onReject?: () => void;
  loading?: boolean;
}

const statusTone: Record<ConnectionStatus, "success" | "pending" | "error"> = {
  accepted: "success",
  pending: "pending",
  rejected: "error",
};

export function ConnectionCard({ connection, otherUser, perspective, onAccept, onReject, loading }: ConnectionCardProps) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-3 rounded-card border border-border bg-white p-4">
      <Avatar name={otherUser.name} size={40} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-text">{otherUser.name}</p>
        <p className="truncate text-xs text-primary">{otherUser.username}</p>
        {perspective === "incoming" ? (
          <p className="text-xs text-muted">wants to practice English with you</p>
        ) : (
          <p className="flex items-center gap-1 text-xs text-muted">
            <Clock className="h-3 w-3" /> {otherUser.englishLevel} · {otherUser.learningGoal}
          </p>
        )}
      </div>

      {perspective === "incoming" && (
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="primary" onClick={onAccept} loading={loading}>
            <Check className="h-3.5 w-3.5" /> Accept
          </Button>
          <Button size="sm" variant="secondary" onClick={onReject} disabled={loading}>
            <X className="h-3.5 w-3.5" /> Reject
          </Button>
        </div>
      )}

      {perspective === "outgoing" && <Badge tone={statusTone[connection.status]}>{connection.status}</Badge>}

      {perspective === "connected" && (
        <Button size="sm" variant="secondary" onClick={() => navigate(`/connections/${connection.id}`)}>
          View
        </Button>
      )}
    </div>
  );
}
