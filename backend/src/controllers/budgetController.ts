import { Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { AuthRequest } from "../types";

const expenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.enum(["Transportation", "Accommodation", "Activities", "Meals", "Other"]),
  amount: z.number().positive("Amount must be greater than 0"),
  date: z.string().optional(),
  notes: z.string().optional().nullable(),
});

export const getTripBudget = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const trip = await prisma.trip.findFirst({
      where: { id, userId: req.user.id },
      include: {
        stops: {
          orderBy: { order: "asc" },
          include: {
            city: true,
            activities: {
              include: { activity: true },
            },
          },
        },
        expenses: {
          orderBy: { date: "asc" },
        },
      },
    });

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    // 1. Calculate Category Breakdowns
    let accommodationTotal = 0;
    let activitiesTotal = 0;
    let transportationTotal = 0;
    let mealsTotal = 0;
    let otherTotal = 0;

    // From stops (accommodations)
    trip.stops.forEach((stop) => {
      accommodationTotal += stop.accommodationCost || 0;

      // From activities
      stop.activities.forEach((ia) => {
        const cost =
          ia.customCost !== null && ia.customCost !== undefined
            ? ia.customCost
            : ia.activity?.estimatedCost || 0;
        activitiesTotal += cost;
      });
    });

    // From custom expenses
    trip.expenses.forEach((exp) => {
      if (exp.category === "Accommodation") accommodationTotal += exp.amount;
      else if (exp.category === "Activities") activitiesTotal += exp.amount;
      else if (exp.category === "Transportation") transportationTotal += exp.amount;
      else if (exp.category === "Meals") mealsTotal += exp.amount;
      else otherTotal += exp.amount;
    });

    const totalEstimatedCost =
      accommodationTotal + activitiesTotal + transportationTotal + mealsTotal + otherTotal;

    const categoryBreakdown = [
      { name: "Accommodation", amount: accommodationTotal, color: "#3b82f6" },
      { name: "Activities", amount: activitiesTotal, color: "#10b981" },
      { name: "Transportation", amount: transportationTotal, color: "#f59e0b" },
      { name: "Meals", amount: mealsTotal, color: "#ec4899" },
      { name: "Other", amount: otherTotal, color: "#8b5cf6" },
    ].filter((c) => c.amount > 0);

    // If all zero, provide empty placeholder category
    if (categoryBreakdown.length === 0) {
      categoryBreakdown.push({ name: "Unallocated", amount: 0, color: "#94a3b8" });
    }

    // 2. Calculate Daily Expenses
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const totalDays = Math.max(
      1,
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );

    const dailyExpenses: {
      day: number;
      date: string;
      formattedDate: string;
      activitiesCost: number;
      accommodationCost: number;
      otherExpenses: number;
      total: number;
    }[] = [];

    for (let i = 0; i < totalDays; i++) {
      const currentDay = new Date(start);
      currentDay.setDate(start.getDate() + i);
      const dateStr = currentDay.toISOString().split("T")[0];
      const formattedDate = currentDay.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      // Find activities for this day
      let dayActivitiesCost = 0;
      trip.stops.forEach((stop) => {
        stop.activities.forEach((ia) => {
          const actDateStr = new Date(ia.date).toISOString().split("T")[0];
          if (actDateStr === dateStr) {
            dayActivitiesCost +=
              ia.customCost !== null && ia.customCost !== undefined
                ? ia.customCost
                : ia.activity?.estimatedCost || 0;
          }
        });
      });

      // Find accommodation cost for this day
      let dayAccomCost = 0;
      trip.stops.forEach((stop) => {
        const stopStart = new Date(stop.startDate);
        const stopEnd = new Date(stop.endDate);
        const stopDays = Math.max(
          1,
          Math.ceil((stopEnd.getTime() - stopStart.getTime()) / (1000 * 60 * 60 * 24)) + 1
        );
        if (currentDay >= stopStart && currentDay <= stopEnd) {
          dayAccomCost += (stop.accommodationCost || 0) / stopDays;
        }
      });

      // Find custom expenses on this date
      let dayOtherCost = 0;
      trip.expenses.forEach((exp) => {
        const expDateStr = new Date(exp.date).toISOString().split("T")[0];
        if (expDateStr === dateStr) {
          dayOtherCost += exp.amount;
        }
      });

      const dayTotal = dayActivitiesCost + dayAccomCost + dayOtherCost;

      dailyExpenses.push({
        day: i + 1,
        date: dateStr,
        formattedDate,
        activitiesCost: Math.round(dayActivitiesCost),
        accommodationCost: Math.round(dayAccomCost),
        otherExpenses: Math.round(dayOtherCost),
        total: Math.round(dayTotal),
      });
    }

    const averageDailyCost = totalDays > 0 ? totalEstimatedCost / totalDays : 0;
    const remainingBudget = trip.budget - totalEstimatedCost;
    const percentUsed = trip.budget > 0 ? (totalEstimatedCost / trip.budget) * 100 : 0;

    res.json({
      budget: {
        totalBudget: trip.budget,
        totalEstimatedCost,
        remainingBudget,
        percentUsed: Math.min(100, Math.round(percentUsed)),
        isOverBudget: totalEstimatedCost > trip.budget,
        averageDailyCost: Math.round(averageDailyCost),
        totalDays,
        categoryBreakdown,
        dailyExpenses,
        expenses: trip.expenses,
      },
    });
  } catch (error) {
    console.error("Get Trip Budget Error:", error);
    res.status(500).json({ error: "Failed to calculate trip budget" });
  }
};

export const addExpense = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id: tripId } = req.params;

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: req.user.id },
    });

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    const validated = expenseSchema.parse(req.body);

    const expense = await prisma.tripExpense.create({
      data: {
        tripId,
        title: validated.title,
        category: validated.category,
        amount: validated.amount,
        date: validated.date ? new Date(validated.date) : new Date(),
        notes: validated.notes || null,
      },
    });

    res.status(201).json({ message: "Expense added successfully", expense });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error("Add Expense Error:", error);
    res.status(500).json({ error: "Failed to add expense" });
  }
};

export const deleteExpense = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const existing = await prisma.tripExpense.findUnique({
      where: { id },
      include: { trip: true },
    });

    if (!existing || existing.trip.userId !== req.user.id) {
      return res.status(404).json({ error: "Expense not found" });
    }

    await prisma.tripExpense.delete({ where: { id } });

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Delete Expense Error:", error);
    res.status(500).json({ error: "Failed to delete expense" });
  }
};
