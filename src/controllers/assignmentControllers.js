import prisma from "../utils/prismaClient.js";
import AppError from "../utils/appError.js";
import { sendSuccess } from "../utils/response.js";
import { deleteUploadedFile } from "../utils/fileHelper.js";

// Data course dan pemilik yang ikut ditampilkan di setiap assignment
const includeCourse = {
    course: { select: { id: true, name: true } },
    user: { select: { id: true, name: true } },
};

// Pastikan courseId menunjuk ke course yang benar-benar ada
const ensureCourseExists = async (courseId) => {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
        throw new AppError(400, "Course not found, choose an existing course");
    }
};

// Ambil assignment, lalu pastikan milik user yang sedang login
const findOwnedAssignment = async (id, userId) => {
    const assignment = await prisma.assignment.findUnique({ where: { id } });
    if (!assignment) {
        throw new AppError(404, "Assignment not found");
    }
    if (assignment.userId !== userId) {
        throw new AppError(403, "You are not allowed to modify this assignment");
    }
    return assignment;
};

// GET /api/assignments  (opsional: ?courseId=2)
export const getAllAssignments = async (req, res, next) => {
    try {
        const where = {};

        if (req.query.courseId !== undefined) {
            const courseId = Number(req.query.courseId);
            if (!Number.isInteger(courseId) || courseId < 1) {
                throw new AppError(400, "Query courseId must be a positive integer");
            }
            where.courseId = courseId;
        }

        const assignments = await prisma.assignment.findMany({
            where,
            include: includeCourse,
            orderBy: { deadline: "asc" },
        });
        return sendSuccess(res, 200, "Assignments retrieved successfully", assignments);
    } catch (error) {
        next(error);
    }
};

// GET /api/assignments/:id
export const getAssignmentById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const assignment = await prisma.assignment.findUnique({
            where: { id },
            include: includeCourse,
        });

        if (!assignment) {
            throw new AppError(404, "Assignment not found");
        }

        return sendSuccess(res, 200, "Assignment retrieved successfully", assignment);
    } catch (error) {
        next(error);
    }
};

// POST /api/assignments  (butuh login)
export const createAssignment = async (req, res, next) => {
    try {
        await ensureCourseExists(req.body.courseId);

        const assignment = await prisma.assignment.create({
            data: { ...req.body, userId: req.user.id },   // pemilik = user yang login
            include: includeCourse,
        });
        return sendSuccess(res, 201, "Assignment created successfully", assignment);
    } catch (error) {
        next(error);
    }
};

// PUT & PATCH /api/assignments/:id  (butuh login + harus pemilik)
export const updateAssignment = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        await findOwnedAssignment(id, req.user.id);

        if (req.body.courseId !== undefined) {
            await ensureCourseExists(req.body.courseId);
        }

        const assignment = await prisma.assignment.update({
            where: { id },
            data: req.body,
            include: includeCourse,
        });
        return sendSuccess(res, 200, "Assignment updated successfully", assignment);
    } catch (error) {
        next(error);
    }
};

// DELETE /api/assignments/:id  (butuh login + harus pemilik)
export const deleteAssignment = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const assignment = await findOwnedAssignment(id, req.user.id);

        await prisma.assignment.delete({ where: { id } });
        await deleteUploadedFile(assignment.image);   // gambarnya ikut dihapus
        return res.status(204).send();
    } catch (error) {
        next(error);
    }
};

// PATCH /api/assignments/:id/image  (butuh login + harus pemilik)
export const uploadAssignmentImage = async (req, res, next) => {
    try {
        if (!req.file) {
            throw new AppError(400, "Image file is required (field name: image)");
        }

        const id = Number(req.params.id);
        const oldAssignment = await findOwnedAssignment(id, req.user.id);

        const assignment = await prisma.assignment.update({
            where: { id },
            data: { image: req.file.filename },
            include: includeCourse,
        });

        await deleteUploadedFile(oldAssignment.image);   // bersihkan gambar lama

        return sendSuccess(res, 200, "Image uploaded successfully", assignment);
    } catch (error) {
        if (req.file) {
            await deleteUploadedFile(req.file.filename);  // batalkan file baru kalau gagal
        }
        next(error);
    }
};