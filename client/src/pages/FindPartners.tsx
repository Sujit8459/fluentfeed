import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { PartnerCard } from "../components/PartnerCard";
import { FilterBar } from "../components/FilterBar";
import { LoadingGrid, EmptyState, ErrorState } from "../components/ui/States";
import { useCurrentUserId } from "../hooks/useCurrentUserId";
import { useToast } from "../components/Toast";
import { api, ApiRequestError } from "../services/api";
import type { MatchResult, PartnerFilters, ConnectionStatus } from "../types";

type Status = "loading" | "ready" | "error";

export function FindPartners() {
  const { userId, setUserId } = useCurrentUserId();
  const navigate = useNavigate();
  const { show } = useToast();

  const [filters, setFilters] = useState<PartnerFilters>({
    englishLevel: "",
    learningGoal: "",
    country: "",
    preferredTime: "",
  });
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [connectionStates, setConnectionStates] = useState<Record<string, "none" | ConnectionStatus>>({});
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const hasFilters = Object.values(filters).some(Boolean);

  const load = useCallback(async () => {
    if (!userId) return;
    setStatus("loading");
    try {
      const [matchResults, connections] = await Promise.all([
        api.getMatches(userId, filters),
        api.getConnections(userId),
      ]);
      setMatches(matchResults);

      const states: Record<string, "none" | ConnectionStatus> = {};
      [...connections.outgoing, ...connections.connected].forEach((c) => {
        const otherId = c.senderId === userId ? c.receiverId : c.senderId;
        states[otherId] = c.status;
      });
      setConnectionStates(states);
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
  }, [userId, filters, navigate, setUserId, show]);

  useEffect(() => {
    if (!userId) {
      navigate("/profile");
      return;
    }
    load();
  }, [userId, load, navigate]);

  async function handleConnect(receiverId: string) {
    if (!userId) return;
    setConnectingId(receiverId);
    try {
      await api.sendConnection(userId, receiverId);
      setConnectionStates((prev) => ({ ...prev, [receiverId]: "pending" }));
      show("success", "Request sent.");
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.body.message : "Could not send request.";
      show("error", message);
    } finally {
      setConnectingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Find Your Practice Partner</h1>
          <p className="mt-1 text-sm text-muted">
            {hasFilters ? "Ranked by match score." : "Your top 5 matches, ranked by compatibility."}
          </p>
        </div>
      </div>

      <div className="mb-6">
        <FilterBar filters={filters} onChange={setFilters} />
      </div>

      {status === "loading" && <LoadingGrid />}

      {status === "error" && <ErrorState description="We couldn't load your matches." onRetry={load} />}

      {status === "ready" && matches.length === 0 && (
        <EmptyState
          title="No partners match those filters"
          description="Try widening your filters to see more potential partners."
          action={{ label: "Clear filters", onClick: () => setFilters({ englishLevel: "", learningGoal: "", country: "", preferredTime: "" }) }}
        />
      )}

      {status === "ready" && matches.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => (
            <PartnerCard
              key={m.user.id}
              match={m}
              connectionState={connectionStates[m.user.id] || "none"}
              connecting={connectingId === m.user.id}
              onConnect={() => handleConnect(m.user.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
