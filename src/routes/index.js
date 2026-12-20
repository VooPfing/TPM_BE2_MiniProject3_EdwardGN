import { Router } from "express";
import courseRoutes from "./courseRoutes.js";
import assignmentRoutes from "./assignmentRoutes.js";   // ← baru
import authRoutes from "./authRoutes.js";

const router = Router();
router.use("/courses", courseRoutes);
router.use("/assignments", assignmentRoutes);           // ← baru
router.use("/auth", authRoutes);

export default router;