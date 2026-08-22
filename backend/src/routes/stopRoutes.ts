import { Router } from "express";
import {
  updateStop,
  deleteStop,
} from "../controllers/stopController";
import {
  addActivityToStop,
  reorderItineraryActivities,
} from "../controllers/activityController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.put("/:id", updateStop);
router.delete("/:id", deleteStop);
router.post("/:stopId/activities", addActivityToStop);
router.put("/:stopId/reorder-activities", reorderItineraryActivities);

export default router;
