import type { Server } from "socket.io";

let io: Server | null = null;

export function setPracticeRealtime(server: Server) {
  io = server;
}

export function notifyPracticeUser(userId: string, event: string, payload: unknown) {
  io?.to(`user:${userId}`).emit(event, payload);
}
