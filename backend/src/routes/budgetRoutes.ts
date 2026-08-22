import { Router } from "express";
import {
  getTripBudget,
  addExpense,
  deleteExpense,
} from "../controllers/budgetController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/trips/:id", getTripBudget);
router.post("/trips/:id/expenses", addExpense);
router.delete("/expenses/:id", deleteExpense);

export default router;
