import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import {
  getSession,
  startSession,
  endSession,
} from "../controllers/practiceController.js";

const router = Router();

router.get("/:connectionId", asyncHandler(getSession));

router.post(
  "/:connectionId/start",
  asyncHandler(startSession)
);

router.post(
  "/:connectionId/end",
  asyncHandler(endSession)
);

export default router;