import { Router } from "express";
import {
  getActivities,
  getActivitiesByCity,
  updateItineraryActivity,
  deleteItineraryActivity,
} from "../controllers/activityController";
import { authenticate } from "../middleware/auth";

const router = Router();

// Public activity browsing
router.get("/", getActivities);
router.get("/by-city/:cityId", getActivitiesByCity);

// Protected itinerary activity modifications
router.put("/itinerary/:id", authenticate, updateItineraryActivity);
router.delete("/itinerary/:id", authenticate, deleteItineraryActivity);

export default router;
