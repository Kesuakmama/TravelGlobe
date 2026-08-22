import { Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { AuthRequest } from "../types";

const addActivitySchema = z.object({
  activityId: z.string().optional().nullable(),
  customTitle: z.string().optional().nullable(),
  date: z.string(),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  order: z.number().int().optional(),
  customCost: z.number().nonnegative().optional().nullable(),
  notes: z.string().optional().nullable(),
  transportMode: z.string().optional().nullable(),
});

export const getActivities = async (req: Request, res: Response) => {
  try {
    const { category, cityId, search, maxCost } = req.query;

    const where: any = {};

    if (category && category !== "ALL") {
      where.category = category as string;
    }

    if (cityId) {
      where.cityId = cityId as string;
    }

    if (maxCost) {
      where.estimatedCost = { lte: Number(maxCost) };
    }

    if (search) {
      const q = String(search).toLowerCase();
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { city: { name: { contains: q } } },
        { city: { country: { contains: q } } },
      ];
    }

    const activities = await prisma.activity.findMany({
      where,
      include: {
        city: true,
      },
      orderBy: { rating: "desc" },
    });

    res.json({ activities });
  } catch (error) {
    console.error("Get Activities Error:", error);
    res.status(500).json({ error: "Failed to fetch activities" });
  }
};

export const getActivitiesByCity = async (req: Request, res: Response) => {
  try {
    const { cityId } = req.params;
    const activities = await prisma.activity.findMany({
      where: { cityId },
      include: { city: true },
      orderBy: { rating: "desc" },
    });

    res.json({ activities });
  } catch (error) {
    console.error("Get City Activities Error:", error);
    res.status(500).json({ error: "Failed to fetch city activities" });
  }
};

export const addActivityToStop = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { stopId } = req.params;

    const stop = await prisma.tripStop.findUnique({
      where: { id: stopId },
      include: {
        trip: true,
        activities: true,
      },
    });

    if (!stop || stop.trip.userId !== req.user.id) {
      return res.status(404).json({ error: "Trip stop not found" });
    }

    const validated = addActivitySchema.parse(req.body);
    const dateObj = new Date(validated.date);

    // If activityId is provided, we can fetch default estimated cost if customCost not given
    let cost = validated.customCost;
    if (validated.activityId && (cost === undefined || cost === null)) {
      const act = await prisma.activity.findUnique({ where: { id: validated.activityId } });
      if (act) cost = act.estimatedCost;
    }

    const nextOrder =
      validated.order !== undefined
        ? validated.order
        : stop.activities.filter(
            (a) => new Date(a.date).toDateString() === dateObj.toDateString()
          ).length;

    const itineraryActivity = await prisma.itineraryActivity.create({
      data: {
        tripStopId: stopId,
        activityId: validated.activityId || null,
        customTitle: validated.customTitle || null,
        date: dateObj,
        startTime: validated.startTime || "10:00",
        endTime: validated.endTime || "12:00",
        order: nextOrder,
        customCost: cost !== undefined ? cost : 0,
        notes: validated.notes || null,
        transportMode: validated.transportMode || "Walk",
      },
      include: {
        activity: true,
      },
    });

    res.status(201).json({
      message: "Activity added to itinerary",
      activity: itineraryActivity,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error("Add Activity Error:", error);
    res.status(500).json({ error: "Failed to add activity" });
  }
};

export const updateItineraryActivity = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const existing = await prisma.itineraryActivity.findUnique({
      where: { id },
      include: {
        tripStop: {
          include: { trip: true },
        },
      },
    });

    if (!existing || existing.tripStop.trip.userId !== req.user.id) {
      return res.status(404).json({ error: "Itinerary activity not found" });
    }

    const {
      customTitle,
      date,
      startTime,
      endTime,
      order,
      customCost,
      notes,
      transportMode,
    } = req.body;

    const data: any = {};
    if (customTitle !== undefined) data.customTitle = customTitle;
    if (date) data.date = new Date(date);
    if (startTime !== undefined) data.startTime = startTime;
    if (endTime !== undefined) data.endTime = endTime;
    if (order !== undefined) data.order = Number(order);
    if (customCost !== undefined) data.customCost = customCost !== null ? Number(customCost) : null;
    if (notes !== undefined) data.notes = notes;
    if (transportMode !== undefined) data.transportMode = transportMode;

    const updated = await prisma.itineraryActivity.update({
      where: { id },
      data,
      include: {
        activity: true,
      },
    });

    res.json({ message: "Activity updated successfully", activity: updated });
  } catch (error) {
    console.error("Update Activity Error:", error);
    res.status(500).json({ error: "Failed to update activity" });
  }
};

export const deleteItineraryActivity = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const existing = await prisma.itineraryActivity.findUnique({
      where: { id },
      include: {
        tripStop: {
          include: { trip: true },
        },
      },
    });

    if (!existing || existing.tripStop.trip.userId !== req.user.id) {
      return res.status(404).json({ error: "Itinerary activity not found" });
    }

    await prisma.itineraryActivity.delete({ where: { id } });

    res.json({ message: "Activity removed from itinerary" });
  } catch (error) {
    console.error("Delete Activity Error:", error);
    res.status(500).json({ error: "Failed to delete activity" });
  }
};

export const reorderItineraryActivities = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { stopId } = req.params;
    const { activityIds } = req.body as { activityIds: string[] };

    if (!Array.isArray(activityIds)) {
      return res.status(400).json({ error: "activityIds array is required" });
    }

    const stop = await prisma.tripStop.findUnique({
      where: { id: stopId },
      include: { trip: true },
    });

    if (!stop || stop.trip.userId !== req.user.id) {
      return res.status(404).json({ error: "Trip stop not found" });
    }

    await prisma.$transaction(
      activityIds.map((id, index) =>
        prisma.itineraryActivity.update({
          where: { id },
          data: { order: index },
        })
      )
    );

    res.json({ message: "Activities reordered successfully" });
  } catch (error) {
    console.error("Reorder Activities Error:", error);
    res.status(500).json({ error: "Failed to reorder activities" });
  }
};
