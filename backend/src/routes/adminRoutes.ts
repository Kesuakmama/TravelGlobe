import { Router } from "express";
import {
  getDashboardAnalytics,
  getAdminStats,
} from "../controllers/adminController";
import { authenticate, requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/analytics/dashboard", authenticate, getDashboardAnalytics);
router.get("/admin/stats", authenticate, requireAdmin, getAdminStats);

export default router;
