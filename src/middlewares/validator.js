import { sendError } from "../utils/response.js";

// Ubah error Zod jadi daftar yang rapi: [{ field, message }]
const formatIssues = (error) => {
    return error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
    }));
};

// Cek :id di URL harus angka bulat positif
export const validateId = (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return sendError(res, 400, "ID must be a positive integer");
    }
    next();
};

// Cek req.body sesuai schema
export const validateBody = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body ?? {});

        if (!result.success) {
            return sendError(res, 400, "Invalid input", formatIssues(result.error));
        }

        req.body = result.data; // data yang sudah dibersihkan (misal sudah di-trim)
        next();
    };
};