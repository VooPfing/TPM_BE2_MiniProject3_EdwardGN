import multer from "multer";
import path from "path";
import AppError from "../utils/appError.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// 1. di mana dan dengan nama apa file disimpan
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, uniqueName);
    },
});

// 2. file apa saja yang boleh diterima
const fileFilter = (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError(400, "Only JPG, PNG, or WEBP images are allowed"));
    }
};

export const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_SIZE },
});