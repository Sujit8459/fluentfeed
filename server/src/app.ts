import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import profileRoutes from "./routes/profile.js";
import usersRoutes from "./routes/users.js";
import matchesRoutes from "./routes/matches.js";
import connectionsRoutes from "./routes/connections.js";
import practiceRoutes from "./routes/practice.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

dotenv.config();

export const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/profile", profileRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/matches", matchesRoutes);
app.use("/api/connections", connectionsRoutes);
app.use("/api/practice", practiceRoutes);

app.use(notFoundHandler);
app.use(errorHandler);