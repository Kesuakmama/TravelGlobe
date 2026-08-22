import { Router } from "express";
import {
  getCities,
  getCityById,
  toggleSaveCity,
  getSavedCities,
} from "../controllers/cityController";
import { getActivitiesByCity } from "../controllers/activityController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/", getCities);
router.get("/saved", authenticate, getSavedCities);
router.get("/:id", getCityById);
router.get("/:cityId/activities", getActivitiesByCity);
router.post("/:id/save", authenticate, toggleSaveCity);

export default router;
