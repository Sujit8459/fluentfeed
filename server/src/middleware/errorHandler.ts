import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ error: "not_found", message: `No route for ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "validation_error",
      message: "Request data failed validation.",
      details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
    return;
  }

  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.code, message: err.message, details: err.details });
    return;
  }

  const pgErr = err as { code?: string; constraint?: string };
  if (pgErr?.code === "23505") {
    if (pgErr.constraint === "uq_users_username_lower" || pgErr.constraint === "users_username_key") {
      res.status(409).json({ error: "username_taken", message: "That username is already taken." });
      return;
    }
    res.status(409).json({ error: "conflict", message: "A connection between these users already exists." });
    return;
  }
  if (pgErr?.code === "23514") {
    res.status(400).json({ error: "constraint_violation", message: "You cannot send a connection request to yourself." });
    return;
  }
  if (pgErr?.code === "23503") {
    res.status(404).json({ error: "not_found", message: "One of the referenced users does not exist." });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "internal_error", message: "Something went wrong on our end." });
}
