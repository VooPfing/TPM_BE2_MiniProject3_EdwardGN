import { Router } from "express";
import {
    getAllAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    uploadAssignmentImage
} from "../controllers/assignmentControllers.js";
import { validateId, validateBody } from "../middlewares/validator.js";
import { assignmentSchema, assignmentPatchSchema } from "../validations/assignmentValidations.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { uploadImage } from "../middlewares/upload.js";

const router = Router();

router.get("/", getAllAssignments);
router.get("/:id", validateId, getAssignmentById);
router.post("/", authenticate, validateBody(assignmentSchema), createAssignment);
router.put("/:id", authenticate, validateId, validateBody(assignmentSchema), updateAssignment);
router.patch("/:id", authenticate, validateId, validateBody(assignmentPatchSchema), updateAssignment);
router.delete("/:id", authenticate, validateId, deleteAssignment);
router.patch("/:id/image", authenticate, validateId, uploadImage, uploadAssignmentImage);

export default router;