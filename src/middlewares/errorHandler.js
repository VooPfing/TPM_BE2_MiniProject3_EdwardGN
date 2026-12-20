import AppError from "../utils/appError.js";
import { sendError } from "../utils/response.js";

// Dipanggil kalau URL tidak cocok dengan route mana pun
export const routeNotFound = (req, res) => {
    return sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found`);
};

// Penangkap semua error. WAJIB 4 parameter supaya Express mengenalinya
export const errorHandler = (err, req, res, next) => {
    // Error yang sengaja kita lempar dari controller
    if (err instanceof AppError) {
        return sendError(res, err.status, err.message);
    }

    // Body JSON rusak, misal { "name": }
    if (err.type === "entity.parse.failed") {
        return sendError(res, 400, "Invalid JSON format in request body");
    }

    // Error dari Prisma
    if (err.code === "P2002") {
        return sendError(res, 409, "Data already exists");
    }
    if (err.code === "P2025") {
        return sendError(res, 404, "Data not found");
    }
    if (err.code === "P2003") {
        return sendError(res, 400, "Invalid relation reference");
    }

    // Sisanya: error yang tidak terduga
    console.error(err);
    return sendError(res, 500, "Internal server error");
};