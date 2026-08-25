import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { useCurrentUserId } from "../hooks/useCurrentUserId";

const PracticeSocketContext = createContext<Socket | null>(null);

function socketOrigin() {
  return import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";
}

export function PracticeSocketProvider({ children }: { children: ReactNode }) {
  const { userId } = useCurrentUserId();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!userId) {
      setSocket(null);
      return;
    }

    const next = io(socketOrigin(), { transports: ["websocket", "polling"] });
    const identify = () => next.emit("practice:identify", { userId });
    next.on("connect", identify);
    setSocket(next);

    return () => {
      next.off("connect", identify);
      next.disconnect();
      setSocket((current) => (current === next ? null : current));
    };
  }, [userId]);

  return <PracticeSocketContext.Provider value={socket}>{children}</PracticeSocketContext.Provider>;
}

export function usePracticeSocket() {
  return useContext(PracticeSocketContext);
}
