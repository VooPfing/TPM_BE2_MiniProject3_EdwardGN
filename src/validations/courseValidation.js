import { z } from "zod";

export const courseSchema = z.object({
    name: z.string({ error: "Name is required" })
        .trim()
        .min(1, "Name is required")
        .max(100, "Name must be at most 100 characters"),
});