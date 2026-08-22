import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { AuthRequest } from "../types";

export const toggleShare = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;
    const { isPublic } = req.body;

    const trip = await prisma.trip.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    let publicSlug = trip.publicSlug;
    if (!publicSlug) {
      const base = trip.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      publicSlug = `${base || "trip"}-${randomSuffix}`;
    }

    const updated = await prisma.trip.update({
      where: { id },
      data: {
        isPublic: isPublic !== undefined ? Boolean(isPublic) : !trip.isPublic,
        publicSlug,
      },
    });

    res.json({
      message: updated.isPublic ? "Trip is now publicly shared" : "Trip is now private",
      isPublic: updated.isPublic,
      publicSlug: updated.publicSlug,
    });
  } catch (error) {
    console.error("Toggle Share Error:", error);
    res.status(500).json({ error: "Failed to update sharing settings" });
  }
};

export const getPublicTrip = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const trip = await prisma.trip.findFirst({
      where: {
        publicSlug: slug,
        isPublic: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            profileImage: true,
            travelStyle: true,
          },
        },
        stops: {
          orderBy: { order: "asc" },
          include: {
            city: true,
            activities: {
              orderBy: [{ date: "asc" }, { order: "asc" }],
              include: {
                activity: true,
              },
            },
          },
        },
        expenses: true,
      },
    });

    if (!trip) {
      return res.status(404).json({ error: "Public itinerary not found or is private" });
    }

    // Compute estimated total cost
    let activitiesCost = 0;
    trip.stops.forEach((stop) => {
      activitiesCost += stop.accommodationCost || 0;
      stop.activities.forEach((ia) => {
        const cost =
          ia.customCost !== null && ia.customCost !== undefined
            ? ia.customCost
            : ia.activity?.estimatedCost || 0;
        activitiesCost += cost;
      });
    });

    const expensesCost = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalEstimatedCost = activitiesCost + expensesCost;

    res.json({
      trip: {
        ...trip,
        totalEstimatedCost,
      },
    });
  } catch (error) {
    console.error("Get Public Trip Error:", error);
    res.status(500).json({ error: "Failed to fetch public itinerary" });
  }
};
