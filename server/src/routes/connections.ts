import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { createConnection, listConnections, updateConnection } from "../controllers/connectionsController.js";

const router = Router();

router.post("/", asyncHandler(createConnection));
router.get("/:userId", asyncHandler(listConnections));
router.put("/:id", asyncHandler(updateConnection));

export default router;
