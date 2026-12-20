import { Router } from "express";
import { validateBody } from "../middlewares/validator.js";
import { authLimiter } from "../middlewares/rateLimiter.js";
import { registerSchema, loginSchema } from "../validations/authValidation.js";
import { register, login, me } from "../controllers/authController.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/register", authLimiter, validateBody(registerSchema), register);
router.post("/login", authLimiter, validateBody(loginSchema), login);
router.get("/me", authenticate, me);

export default router;