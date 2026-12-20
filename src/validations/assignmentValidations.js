import { z } from "zod";

export const assignmentSchema = z.object({
    title: z.string({ error: "Title is required" })
        .trim()
        .min(1, "Title is required")
        .max(150, "Title must be at most 150 characters"),
    deadline: z.coerce.date({ error: "Deadline must be a valid date" }),
    hours: z.number({ error: "Hours must be a number" })
        .int("Hours must be an integer")
        .min(1, "Hours must be at least 1"),
    courseId: z.number({ error: "Course ID is required" })
        .int("Course ID must be an integer")
        .positive("Course ID must be a positive integer"),
});

// Untuk PATCH: semua field opsional, tapi minimal satu harus dikirim
export const assignmentPatchSchema = assignmentSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field (title, deadline, hours, courseId) must be provided",
    });