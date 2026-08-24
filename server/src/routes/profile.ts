import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { createProfile, getProfile, updateProfile } from "../controllers/profileController.js";

const router = Router();

router.post("/", asyncHandler(createProfile));
router.get("/:id", asyncHandler(getProfile));
router.put("/:id", asyncHandler(updateProfile));

export default router;
