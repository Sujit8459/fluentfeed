import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { MissionCard } from "../components/MissionCard";
import { PracticeWaiting } from "../components/PracticeWaiting";
import { VoiceCall } from "../components/VoiceCall";
import { ErrorState } from "../components/ui/States";
import { Button } from "../components/ui/Button";
import { useCurrentUserId } from "../hooks/useCurrentUserId";
import { useToast } from "../components/Toast";
import { api } from "../services/api";
import type {
  Connection,
  PracticeSession,
} from "../types";

export function PracticeMission() {
  const { id } = useParams<{ id: string }>();
  const { userId } = useCurrentUserId();
  const navigate = useNavigate();
  const { show } = useToast();

  const [connection, setConnection] =
    useState<Connection | null>(null);

  const [session, setSession] =
    useState<PracticeSession | null>(null);

  const [status, setStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  const [starting, setStarting] = useState(false);

  const currentUserId = userId;
  const currentConnectionId = id;

  const loadSession = useCallback(async () => {
    if (!currentUserId || !currentConnectionId) {
      return;
    }

    try {
      const next = await api.getPracticeSession(
        currentConnectionId,
        currentUserId
      );

      setSession(next);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [currentUserId, currentConnectionId]);

 useEffect(() => {
  if (!currentUserId || !currentConnectionId) {
    return;
  }

  const safeUserId = currentUserId;
  const safeConnectionId = currentConnectionId;

  let cancelled = false;

  async function load() {
    try {
      const data =
        await api.getConnections(safeUserId);

      if (cancelled) return;

      const found = data.connected.find(
        (connectionItem) =>
          connectionItem.id === safeConnectionId
      );

      if (!found) {
        setStatus("error");
        return;
      }

      setConnection(found);

      const next =
        await api.getPracticeSession(
          safeConnectionId,
          safeUserId
        );

      if (!cancelled) {
        setSession(next);
        setStatus("ready");
      }
    } catch {
      if (!cancelled) {
        setStatus("error");
      }
    }
  }

  void load();

  return () => {
    cancelled = true;
  };
}, [currentUserId, currentConnectionId]);

  useEffect(() => {
    if (
      !currentConnectionId ||
      !currentUserId ||
      !session ||
      session.status === "ended" ||
      session.status === "expired" ||
      session.status === "cancelled"
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      void loadSession();
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [
    currentConnectionId,
    currentUserId,
    session,
    loadSession,
  ]);

  async function startMission() {
    if (!currentConnectionId || !currentUserId) {
      return;
    }

    setStarting(true);

    try {
      const next = await api.startPractice(
        currentConnectionId,
        currentUserId
      );

      setSession(next);

      if (next.status === "active") {
        show(
          "success",
          "Practice started — good luck!"
        );
      } else {
        show(
          "success",
          "You're ready. Waiting for your partner."
        );
      }
    } catch (error) {
      show(
        "error",
        error instanceof Error
          ? error.message
          : "Could not start practice."
      );
    } finally {
      setStarting(false);
    }
  }

  async function endMission(sessionId = session?.id) {
    if (!currentConnectionId || !currentUserId || !sessionId) {
      return;
    }

    try {
      const next = await api.endPractice(
        currentConnectionId,
        sessionId,
        currentUserId
      );

      setSession(next);

      await loadSession();

      show(
        "success",
        "Practice session ended."
      );
    } catch (error) {
      show(
        "error",
        error instanceof Error
          ? error.message
          : "Could not end practice."
      );
    }
  }

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center gap-2 px-5 py-20 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" />
        Preparing your mission...
      </div>
    );
  }

  if (
    status === "error" ||
    !connection ||
    !session
  ) {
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

  if (!currentUserId) {
    return null;
  }

  const partner =
    connection.senderId === currentUserId
      ? connection.receiver!
      : connection.sender!;

  if (
    session.status === "ended" ||
    session.status === "expired" ||
    session.status === "cancelled"
  ) {
    const message =
      session.status === "expired"
        ? "Your partner didn't join the practice in time."
        : session.status === "cancelled"
          ? "The practice session was cancelled."
          : "This practice session has ended.";

    return (
      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">
            Practice Mission
          </h1>

          <p className="mt-1 text-sm text-muted">
            With {partner.name}
          </p>
        </div>

        <div className="rounded-card border border-border bg-white p-8 text-center shadow-sm">
          <h2 className="font-heading text-xl font-semibold text-text">
            Practice session ended
          </h2>

          <p className="mt-2 text-sm text-muted">
            {message}
          </p>

          <Button
            variant="primary"
            className="mt-6"
            onClick={() => navigate("/partners")}
          >
            Find Another Partner
          </Button>
        </div>
      </div>
    );
  }

  if (session.status === "active" && session.endsAt) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">
            Practice Session
          </h1>

          <p className="mt-1 text-sm text-muted">
            With {partner.name}
          </p>
        </div>

        <div className="mb-5 rounded-card border border-border bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Topic
          </p>

          <p className="mt-2 font-heading text-lg font-semibold text-text">
            "{session.topic}"
          </p>
        </div>

        <VoiceCall
          connectionId={session.connectionId}
          sessionId={session.id}
          userId={currentUserId}
          partnerName={partner.name}
          isInitiator={
            session.initiatorId === currentUserId
          }
          endsAt={session.endsAt}
          onEnd={() => {
            void endMission();
          }}
        />
      </div>
    );
  }

  if (session.status === "waiting") {
    const secondsRemaining =
      session.waitingExpiresAt
        ? Math.max(
            0,
            Math.ceil(
              (new Date(
                session.waitingExpiresAt
              ).getTime() -
                Date.now()) /
                1000
            )
          )
        : 0;

    return (
      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">
            Today's Practice Mission
          </h1>

          <p className="mt-1 text-sm text-muted">
            With {partner.name}
          </p>
        </div>

        <div className="mb-5 rounded-card border border-border bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Topic
          </p>

          <p className="mt-2 font-heading text-lg font-semibold text-text">
            "{session.topic}"
          </p>
        </div>

        <PracticeWaiting
          partnerName={partner.name}
          secondsRemaining={secondsRemaining}
          youStarted={session.youStarted}
          partnerStarted={session.partnerStarted}
          onStart={() => {
            void startMission();
          }}
          onCancel={() => {
            void endMission();
          }}
          starting={starting}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">
          Today's Practice Mission
        </h1>

        <p className="mt-1 text-sm text-muted">
          With {partner.name}
        </p>
      </div>

      <MissionCard
        topic={session.topic}
        onStart={() => {
          void startMission();
        }}
        starting={starting}
      />
    </div>
  );
}
