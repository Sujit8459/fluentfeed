import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { MissionCard } from "../components/MissionCard";
import { ErrorState } from "../components/ui/States";
import { useCurrentUserId } from "../hooks/useCurrentUserId";
import { useToast } from "../components/Toast";
import { api } from "../services/api";
import { randomMission } from "../utils/missions";
import type { Connection } from "../types";

function missionKey(connectionId: string) {
  return `fluentfeed:mission:${connectionId}`;
}

export function PracticeMission() {
  const { id } = useParams<{ id: string }>();
  const { userId } = useCurrentUserId();
  const navigate = useNavigate();
  const { show } = useToast();

  const [connection, setConnection] = useState<Connection | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [topic, setTopic] = useState("");

  useEffect(() => {
    if (!userId || !id) return;
    let cancelled = false;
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
        const stored = sessionStorage.getItem(missionKey(id));
        setTopic(stored || randomMission());
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [userId, id]);

  function shuffle() {
    if (!id) return;
    const next = randomMission(topic);
    setTopic(next);
    sessionStorage.setItem(missionKey(id), next);
  }

  function startMission() {
    if (id) sessionStorage.setItem(missionKey(id), topic);
    show("success", "Mission started — good luck!");
  }

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center gap-2 px-5 py-20 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Preparing your mission...
      </div>
    );
  }

  if (status === "error" || !connection) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <ErrorState
          title="Mission unavailable"
          description="This connection may not exist or hasn't been accepted yet."
          onRetry={() => navigate("/connections")}
        />
      </div>
    );
  }

  const partner = connection.senderId === userId ? connection.receiver! : connection.sender!;

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Today's Practice Mission</h1>
        <p className="mt-1 text-sm text-muted">With {partner.name}</p>
      </div>
      <MissionCard topic={topic} onShuffle={shuffle} onStart={startMission} />
    </div>
  );
}
