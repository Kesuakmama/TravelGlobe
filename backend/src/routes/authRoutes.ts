import { Router } from "express";
import {
  signup,
  login,
  getMe,
  updateProfile,
  forgotPassword,
} from "../controllers/authController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", authenticate, getMe);
router.put("/profile", authenticate, updateProfile);
router.post("/forgot-password", forgotPassword);

export default router;
