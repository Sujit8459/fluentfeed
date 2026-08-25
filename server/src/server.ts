import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { app } from "./app.js";
import { setPracticeRealtime } from "./services/practiceRealtime.js";

const port = Number(process.env.PORT) || 4000;

const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin:
      process.env.CLIENT_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

setPracticeRealtime(io);

io.on("connection", (socket) => {
  socket.on("practice:identify", ({ userId }: { userId: string }) => {
    if (typeof userId === "string") {
      socket.join(`user:${userId}`);
    }
  });
  socket.on(
    "practice:join",
    ({
      connectionId,
    }: {
      connectionId: string;
      userId: string;
    }) => {
      const room = `practice:${connectionId}`;

      socket.join(room);

      const roomSize =
        io.sockets.adapter.rooms.get(room)?.size ?? 0;

      if (roomSize >= 2) {
        io.to(room).emit("practice:ready");
      }
    }
  );

  socket.on(
    "practice:signal",
    ({
      connectionId,
      data,
    }: {
      connectionId: string;
      data: unknown;
    }) => {
      const room = `practice:${connectionId}`;

      socket.to(room).emit("practice:signal", data);
    }
  );

  socket.on(
    "practice:leave",
    ({
      connectionId,
    }: {
      connectionId: string;
    }) => {
      socket.leave(`practice:${connectionId}`);
    }
  );
});

httpServer.listen(port, () => {
  console.log(
    `FluentFeed API listening on http://localhost:${port}`
  );
});
