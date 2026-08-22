import { Router } from "express";
import { getPublicTrip } from "../controllers/shareController";

const router = Router();

router.get("/trips/:slug", getPublicTrip);

export default router;
