import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { getMatches } from "../controllers/matchesController.js";

const router = Router();

router.get("/:userId", asyncHandler(getMatches));

export default router;
