import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConnectionCard } from "../components/ConnectionCard";
import { EmptyState, ErrorState } from "../components/ui/States";
import { useCurrentUserId } from "../hooks/useCurrentUserId";
import { useToast } from "../components/Toast";
import { api, ApiRequestError } from "../services/api";
import type { Connection } from "../types";
import { Loader2 } from "lucide-react";

type Status = "loading" | "ready" | "error";

interface ConnectionsData {
  incoming: Connection[];
  outgoing: Connection[];
  connected: Connection[];
}

export function Connections() {
  const { userId, setUserId } = useCurrentUserId();
  const navigate = useNavigate();
  const { show } = useToast();

  const [data, setData] = useState<ConnectionsData>({ incoming: [], outgoing: [], connected: [] });
  const [status, setStatus] = useState<Status>("loading");
  const [respondingId, setRespondingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    setStatus("loading");
    try {
      const result = await api.getConnections(userId);
      setData(result);
      setStatus("ready");
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 404) {
        setUserId(null);
        show("error", "Your saved profile is no longer available. Please create a new one.");
        navigate("/profile", { replace: true });
        return;
      }
      setStatus("error");
    }
  }, [userId, navigate, setUserId, show]);

  useEffect(() => {
    if (!userId) {
      navigate("/profile");
      return;
    }
    load();
  }, [userId, load, navigate]);

  async function respond(connection: Connection, accept: boolean) {
    setRespondingId(connection.id);
    try {
      await api.respondToConnection(connection.id, accept ? "accepted" : "rejected");
      show("success", accept ? "Connection accepted." : "Request rejected.");
      load();
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.body.message : "Could not update this request.";
      show("error", message);
    } finally {
      setRespondingId(null);
    }
  }

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center gap-2 px-5 py-20 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your connections...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <ErrorState description="We couldn't load your connections." onRetry={load} />
      </div>
    );
  }

  const isEmpty = data.incoming.length === 0 && data.outgoing.length === 0 && data.connected.length === 0;

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="mb-8 font-heading text-2xl font-bold text-text sm:text-3xl">Connections</h1>

      {isEmpty && (
        <EmptyState
          title="No connections yet"
          description="Head to Find Partners to send your first practice request."
          action={{ label: "Find partners", onClick: () => navigate("/partners") }}
        />
      )}

      {data.incoming.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-2">
            Incoming Requests ({data.incoming.length})
          </h2>
          <div className="space-y-2">
            {data.incoming.map((c) => (
              <ConnectionCard
                key={c.id}
                connection={c}
                otherUser={c.sender!}
                perspective="incoming"
                loading={respondingId === c.id}
                onAccept={() => respond(c, true)}
                onReject={() => respond(c, false)}
              />
            ))}
          </div>
        </section>
      )}

      {data.connected.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-2">
            Connected Partners ({data.connected.length})
          </h2>
          <div className="space-y-2">
            {data.connected.map((c) => (
              <ConnectionCard
                key={c.id}
                connection={c}
                otherUser={c.senderId === userId ? c.receiver! : c.sender!}
                perspective="connected"
              />
            ))}
          </div>
        </section>
      )}

      {data.outgoing.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-2">
            Outgoing Requests ({data.outgoing.length})
          </h2>
          <div className="space-y-2">
            {data.outgoing.map((c) => (
              <ConnectionCard key={c.id} connection={c} otherUser={c.receiver!} perspective="outgoing" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
