import { Router } from "express";
import {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  cloneTrip,
} from "../controllers/tripController";
import { addStop, reorderStops } from "../controllers/stopController";
import { getTripBudget, addExpense } from "../controllers/budgetController";
import { toggleShare } from "../controllers/shareController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getTrips);
router.post("/", createTrip);
router.get("/:id", getTripById);
router.put("/:id", updateTrip);
router.delete("/:id", deleteTrip);
router.post("/:id/clone", cloneTrip);

// Nested stops & budget routes for convenience
router.post("/:tripId/stops", addStop);
router.put("/:tripId/reorder-stops", reorderStops);
router.get("/:id/budget", getTripBudget);
router.post("/:id/expenses", addExpense);
router.post("/:id/share", toggleShare);
router.delete("/:id/share", toggleShare);

export default router;
