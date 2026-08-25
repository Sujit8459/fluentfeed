import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  username: z.string().trim().toLowerCase().regex(/^@[a-z0-9_]{3,29}$/, "Username must start with @ and use 3-29 lowercase letters, numbers, or underscores."),
  englishLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  learningGoal: z.enum(["IELTS", "TOEFL", "Job Interview", "Daily Communication", "Business English"]),
  nativeLanguage: z.string().trim().min(1, "Native language is required").max(60),
  country: z.string().trim().min(1, "Country is required").max(60),
  preferredTime: z.enum(["Morning", "Afternoon", "Evening", "Night"]),
  bio: z.string().trim().max(280).default(""),
});

export const profileUpdateSchema = profileSchema.partial();

export const connectionCreateSchema = z.object({
  senderId: z.string().uuid("senderId must be a valid UUID"),
  receiverId: z.string().uuid("receiverId must be a valid UUID"),
});

export const connectionUpdateSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
});
