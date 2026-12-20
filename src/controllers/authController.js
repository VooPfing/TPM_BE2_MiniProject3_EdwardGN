import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../utils/prismaClient.js";
import AppError from "../utils/appError.js";
import { sendSuccess } from "../utils/response.js";
import { sendWelcomeEmail } from "../config/mailer.js";

// POST /api/auth/register
export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            throw new AppError(409, "Email is already registered");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword },
            select: { id: true, name: true, email: true, createdAt: true },
        });
        
        sendWelcomeEmail(user); // tanpa await: user tidak perlu menunggu email terkirim

        return sendSuccess(res, 201, "Register successful", user);
    } catch (error) {
        next(error);
    }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        const passwordMatch = user ? await bcrypt.compare(password, user.password) : false;

        if (!user || !passwordMatch) {
            throw new AppError(401, "Email or password is incorrect");
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
        );

        return sendSuccess(res, 200, "Login successful", {
            token,
            user: { id: user.id, name: user.name, email: user.email },
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/auth/me
export const me = async (req, res) => {
    return sendSuccess(res, 200, "Current user retrieved successfully", req.user);
};