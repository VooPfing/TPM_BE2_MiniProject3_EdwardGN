import { z } from "zod";

export const registerSchema = z.object({
    name: z.string({ error: "Name is required" })
        .trim()
        .min(1, "Name is required")
        .max(100, "Name must be at most 100 characters"),
    email: z.email({ error: "Email is not valid" }),
    password: z.string({ error: "Password is required" })
        .min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
    email: z.email({ error: "Email is not valid" }),
    password: z.string({ error: "Password is required" })
        .min(1, "Password is required"),
});