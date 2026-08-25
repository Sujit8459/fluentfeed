import { useEffect, useState } from "react";
import { Phone, PhoneOff } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useCurrentUserId } from "../hooks/useCurrentUserId";
import { useToast } from "./Toast";
import { usePracticeSocket } from "./PracticeSocketProvider";
import { Button } from "./ui/Button";
import { Card } from "./ui/primitives";

type IncomingCall = {
  connectionId: string;
  sessionId: string;
  caller: { id: string; name: string };
  topic: string;
  waitingExpiresAt: string;
};

export function IncomingPracticeCall() {
  const socket = usePracticeSocket();
  const { userId } = useCurrentUserId();
  const location = useLocation();
  const navigate = useNavigate();
  const { show } = useToast();
  const [call, setCall] = useState<IncomingCall | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    if (!socket) return;
    const incoming = (next: IncomingCall) => {
      // PracticeMission already renders the same waiting state; avoid a second
      // incoming screen when the receiver is already there.
      if (location.pathname === `/practice/${next.connectionId}`) return;
      setCall((current) => current?.sessionId === next.sessionId ? current : next);
    };
    const state = (event: { sessionId: string; status: string }) => {
      if (event.status === "cancelled" || event.status === "expired" || event.status === "active") {
        setCall((current) => current?.sessionId === event.sessionId ? null : current);
      }
      if (event.status === "cancelled") show("error", "The practice call was declined.");
      if (event.status === "expired") show("error", "The practice call timed out.");
    };
    const unavailable = () => show("error", "User is currently on another practice call.");
    socket.on("practice:incoming", incoming);
    socket.on("practice:state", state);
    socket.on("practice:unavailable", unavailable);
    return () => {
      socket.off("practice:incoming", incoming);
      socket.off("practice:state", state);
      socket.off("practice:unavailable", unavailable);
    };
  }, [socket, location.pathname, show]);

  useEffect(() => {
    if (!call) return;
    const tick = () => setRemaining(Math.max(0, Math.ceil((new Date(call.waitingExpiresAt).getTime() - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [call]);

  useEffect(() => {
    if (call && remaining === 0) setCall(null);
  }, [call, remaining]);

  async function respond(answer: boolean) {
    if (!call || !userId) return;
    setResponding(true);
    try {
      if (answer) {
        await api.startPractice(call.connectionId, userId);
        setCall(null);
        navigate(`/practice/${call.connectionId}`);
      } else {
        await api.endPractice(call.connectionId, call.sessionId, userId);
        setCall(null);
      }
    } catch (error) {
      show("error", error instanceof Error ? error.message : "Could not respond to the practice call.");
      setCall(null);
    } finally {
      setResponding(false);
    }
  }

  if (!call || remaining <= 0) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-nav/35 px-5">
      <Card className="w-full max-w-md p-6 shadow-xl sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cta/10 text-cta"><Phone className="h-5 w-5" /></div>
        <h2 className="mt-4 font-heading text-xl font-semibold text-text">Incoming Practice Call</h2>
        <p className="mt-1 text-sm text-muted"><strong className="text-text">{call.caller.name}</strong> is calling you for practice.</p>
        <div className="mt-5 rounded-control bg-bg p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Topic</p><p className="mt-1 font-heading font-semibold text-text">“{call.topic}”</p></div>
        <p className="mt-5 text-3xl font-bold tabular-nums text-primary">{remaining}s</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button variant="cta" fullWidth loading={responding} onClick={() => void respond(true)}><Phone className="h-4 w-4" />Answer Call</Button>
          <Button variant="secondary" fullWidth disabled={responding} onClick={() => void respond(false)}><PhoneOff className="h-4 w-4" />Decline Call</Button>
        </div>
      </Card>
    </div>
  );
}
