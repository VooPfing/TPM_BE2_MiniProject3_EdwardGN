import multer from "multer";
import { upload } from "../config/multer.js";
import AppError from "../utils/appError.js";

// Bungkus multer supaya error-nya jadi AppError dengan pesan yang jelas
export const uploadImage = (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (!err) {
            return next();
        }

        if (err instanceof multer.MulterError) {
            if (err.code === "LIMIT_FILE_SIZE") {
                return next(new AppError(400, "Image is too large, maximum 2 MB"));
            }
            if (err.code === "LIMIT_UNEXPECTED_FILE") {
                return next(new AppError(400, "Use the field name 'image' for the file"));
            }
            return next(new AppError(400, err.message));
        }

        next(err); // misalnya AppError dari fileFilter
    });
};