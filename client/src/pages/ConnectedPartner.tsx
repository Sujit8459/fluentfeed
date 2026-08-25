import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { Avatar, Card } from "../components/ui/primitives";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { MatchReasons, MatchRing } from "../components/MatchScore";
import { ErrorState } from "../components/ui/States";
import { useCurrentUserId } from "../hooks/useCurrentUserId";
import { api } from "../services/api";
import { computeCompatibility } from "../utils/compatibility";
import type { Connection } from "../types";

export function ConnectedPartner() {
  const { id } = useParams<{ id: string }>();
  const { userId } = useCurrentUserId();
  const navigate = useNavigate();

  const [connection, setConnection] = useState<Connection | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!userId || !id) return;
    let cancelled = false;
    setStatus("loading");
    api
      .getConnections(userId)
      .then((data) => {
        if (cancelled) return;
        const found = data.connected.find((c) => c.id === id);
        if (!found) {
          setStatus("error");
          return;
        }
        setConnection(found);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [userId, id]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center gap-2 px-5 py-20 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading connection...
      </div>
    );
  }

  if (status === "error" || !connection || !userId) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <ErrorState
          title="Connection not found"
          description="This connection may not exist or hasn't been accepted yet."
          onRetry={() => navigate("/connections")}
        />
      </div>
    );
  }

  const me = connection.senderId === userId ? connection.sender! : connection.receiver!;
  const partner = connection.senderId === userId ? connection.receiver! : connection.sender!;
  const { score, reasons } = computeCompatibility(me, partner);

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <div className="mb-6 flex items-center justify-center gap-1.5 text-success">
        <Check className="h-5 w-5" />
        <h1 className="font-heading text-xl font-bold sm:text-2xl">You're connected!</h1>
      </div>

      <Card className="p-6 sm:p-8">
        <div className="flex items-center justify-center gap-6">
          {[me, partner].map((person, i) => (
            <div key={person.id} className="flex flex-col items-center gap-2 text-center">
              <Avatar name={person.name} size={56} />
              <div>
                <p className="text-sm font-semibold text-text">{i === 0 ? "You" : person.name}</p>
                <p className="text-xs text-primary">{person.username}</p>
                <p className="text-xs text-muted">{person.englishLevel}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="my-6 flex items-center justify-center">
          <MatchRing score={score} />
        </div>

        <div className="mx-auto max-w-xs">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-2">
            Why you're compatible
          </p>
          <MatchReasons reasons={reasons} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
          <Badge tone="neutral">{partner.learningGoal}</Badge>
          <Badge tone="neutral">{partner.preferredTime}</Badge>
          <Badge tone="neutral">{partner.country}</Badge>
        </div>

        <Button
          fullWidth
          size="lg"
          variant="cta"
          className="mt-8"
          onClick={() => navigate(`/practice/${connection.id}`)}
        >
          Start Practice
        </Button>
      </Card>
    </div>
  );
}
