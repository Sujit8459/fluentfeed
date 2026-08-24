import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { listUsers } from "../controllers/usersController.js";

const router = Router();

router.get("/", asyncHandler(listUsers));

export default router;
