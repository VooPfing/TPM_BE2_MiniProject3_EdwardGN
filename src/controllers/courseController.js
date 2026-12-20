import prisma from "../utils/prismaClient.js";
import AppError from "../utils/appError.js";
import { sendSuccess } from "../utils/response.js";

// GET /api/courses
export const getAllCourses = async (req, res, next) => {
    try {
        const courses = await prisma.course.findMany({
            orderBy: { name: "asc" },
            include: { _count: { select: { assignments: true } } },
        });
        return sendSuccess(res, 200, "Courses retrieved successfully", courses);
    } catch (error) {
        next(error);
    }
};

// GET /api/courses/:id
export const getCourseById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const course = await prisma.course.findUnique({
            where: { id },
            include: { assignments: { orderBy: { deadline: "asc" } } },
        });

        if (!course) {
            throw new AppError(404, "Course not found");
        }

        return sendSuccess(res, 200, "Course retrieved successfully", course);
    } catch (error) {
        next(error);
    }
};

// POST /api/courses
export const createCourse = async (req, res, next) => {
    try {
        const course = await prisma.course.create({
            data: req.body,
        });
        return sendSuccess(res, 201, "Course created successfully", course);
    } catch (error) {
        next(error);
    }
};

// PUT /api/courses/:id
export const updateCourse = async (req, res, next) => {
    try {
        const id = Number(req.params.id);   // ← tambahkan baris ini
        const existing = await prisma.course.findUnique({ where: { id } });
        if (!existing) {
            throw new AppError(404, "Course not found");
        }

        const course = await prisma.course.update({
            where: { id },
            data: req.body,
        });
        return sendSuccess(res, 200, "Course updated successfully", course);
    } catch (error) {
        next(error);
    }
};

// DELETE /api/courses/:id
export const deleteCourse = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const existing = await prisma.course.findUnique({ where: { id } });
        if (!existing) {
            throw new AppError(404, "Course not found");
        }

        await prisma.course.delete({ where: { id } });
        return res.status(204).send();
    } catch (error) {
        next(error);
    }
};