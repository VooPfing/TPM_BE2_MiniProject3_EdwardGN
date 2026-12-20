import { Router } from "express";
import { getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
} from "../controllers/courseController.js";
import { validateId, validateBody } from "../middlewares/validator.js";
import { courseSchema } from "../validations/courseValidation.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", getAllCourses);
router.get("/:id", validateId, getCourseById);
router.post("/", authenticate, validateBody(courseSchema), createCourse);
router.put("/:id", authenticate, validateId, validateBody(courseSchema), updateCourse);
router.delete("/:id", authenticate, validateId, deleteCourse);

export default router;