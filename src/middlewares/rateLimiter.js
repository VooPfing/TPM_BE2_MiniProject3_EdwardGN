import { rateLimit } from "express-rate-limit";
import { sendError } from "../utils/response.js";

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,      // jendela waktu: 15 menit
    limit: 10,                     // maksimal 10 percobaan gagal per IP
    skipSuccessfulRequests: true,  // yang berhasil tidak dihitung
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res) => {
        return sendError(res, 429, "Too many attempts, please try again in 15 minutes");
    },
});