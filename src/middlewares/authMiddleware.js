import jwt from "jsonwebtoken";
import prisma from "../utils/prismaClient.js";
import AppError from "../utils/appError.js";

export const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // 1. header harus ada dan berbentuk "Bearer <token>"
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError(401, "Token is missing, please login first");
        }

        const token = authHeader.split(" ")[1];

        // 2. periksa tanda tangan dan masa berlaku token
        let payload;
        try {
            payload = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw new AppError(401, "Token has expired, please login again");
            }
            throw new AppError(401, "Token is invalid");
        }

        // 3. pastikan user-nya masih ada
        const user = await prisma.user.findUnique({
            where: { id: payload.id },
            select: { id: true, name: true, email: true },
        });
        if (!user) {
            throw new AppError(401, "User no longer exists");
        }

        req.user = user;   // dipakai controller berikutnya
        next();
    } catch (error) {
        next(error);
    }
};