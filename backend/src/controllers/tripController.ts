import { Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { AuthRequest } from "../types";

const tripSchema = z.object({
  name: z.string().min(1, "Trip name is required"),
  description: z.string().optional().nullable(),
  startDate: z.string(),
  endDate: z.string(),
  coverImage: z.string().optional().nullable(),
  budget: z.number().nonnegative().optional().default(2000),
  isPublic: z.boolean().optional().default(false),
  status: z.string().optional().default("Upcoming"),
});

const generateSlug = (name: string) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `${base || "trip"}-${randomSuffix}`;
};

export const getTrips = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { search, status, sortBy = "startDate", order = "asc" } = req.query;

    const where: any = {
      userId: req.user.id,
    };

    if (status && status !== "ALL") {
      where.status = status as string;
    }

    if (search) {
      const q = String(search).toLowerCase();
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        {
          stops: {
            some: {
              city: {
                OR: [
                  { name: { contains: q } },
                  { country: { contains: q } },
                ],
              },
            },
          },
        },
      ];
    }

    const orderBy: any = {};
    if (sortBy === "name") {
      orderBy.name = order === "desc" ? "desc" : "asc";
    } else if (sortBy === "budget") {
      orderBy.budget = order === "desc" ? "desc" : "asc";
    } else {
      orderBy.startDate = order === "desc" ? "desc" : "asc";
    }

    const trips = await prisma.trip.findMany({
      where,
      orderBy,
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
        expenses: true,
      },
    });

    // Compute estimated total cost and stats per trip
    const tripsWithStats = trips.map((trip) => {
      let activitiesCost = 0;
      let totalActivitiesCount = 0;

      trip.stops.forEach((stop) => {
        activitiesCost += stop.accommodationCost || 0;
        stop.activities.forEach((ia) => {
          totalActivitiesCount++;
          const cost = ia.customCost !== null && ia.customCost !== undefined
            ? ia.customCost
            : ia.activity?.estimatedCost || 0;
          activitiesCost += cost;
        });
      });

      const expensesCost = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
      const totalEstimatedCost = activitiesCost + expensesCost;

      const cities = Array.from(new Set(trip.stops.map((s) => s.city.name)));

      return {
        ...trip,
        cities,
        totalActivitiesCount,
        totalEstimatedCost,
        remainingBudget: trip.budget - totalEstimatedCost,
      };
    });

    res.json({ trips: tripsWithStats });
  } catch (error) {
    console.error("Get Trips Error:", error);
    res.status(500).json({ error: "Failed to fetch trips" });
  }
};

export const getTripById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const trip = await prisma.trip.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      include: {
        stops: {
          orderBy: { order: "asc" },
          include: {
            city: {
              include: {
                activities: true,
              },
            },
            activities: {
              orderBy: [{ date: "asc" }, { order: "asc" }],
              include: {
                activity: true,
              },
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

    res.json({ trip });
  } catch (error) {
    console.error("Get Trip By ID Error:", error);
    res.status(500).json({ error: "Failed to fetch trip details" });
  }
};

export const createTrip = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const validated = tripSchema.parse(req.body);
    const start = new Date(validated.startDate);
    const end = new Date(validated.endDate);

    if (end < start) {
      return res.status(400).json({ error: "End date cannot be before start date" });
    }

    const defaultImages = [
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80",
    ];
    const coverImage =
      validated.coverImage ||
      defaultImages[Math.floor(Math.random() * defaultImages.length)];

    const trip = await prisma.trip.create({
      data: {
        userId: req.user.id,
        name: validated.name,
        description: validated.description || "",
        startDate: start,
        endDate: end,
        coverImage,
        budget: validated.budget,
        isPublic: validated.isPublic || false,
        publicSlug: generateSlug(validated.name),
        status: validated.status || "Upcoming",
      },
      include: {
        stops: {
          include: {
            city: true,
            activities: { include: { activity: true } },
          },
        },
      },
    });

    res.status(201).json({ message: "Trip created successfully", trip });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error("Create Trip Error:", error);
    res.status(500).json({ error: "Failed to create trip" });
  }
};

export const updateTrip = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const existing = await prisma.trip.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "Trip not found" });
    }

    const { name, description, startDate, endDate, coverImage, budget, isPublic, status } =
      req.body;

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (startDate) data.startDate = new Date(startDate);
    if (endDate) data.endDate = new Date(endDate);
    if (coverImage !== undefined) data.coverImage = coverImage;
    if (budget !== undefined) data.budget = Number(budget);
    if (isPublic !== undefined) {
      data.isPublic = Boolean(isPublic);
      if (data.isPublic && !existing.publicSlug) {
        data.publicSlug = generateSlug(existing.name);
      }
    }
    if (status !== undefined) data.status = status;

    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      return res.status(400).json({ error: "End date cannot be before start date" });
    }

    const updatedTrip = await prisma.trip.update({
      where: { id },
      data,
      include: {
        stops: {
          orderBy: { order: "asc" },
          include: {
            city: true,
            activities: { include: { activity: true } },
          },
        },
        expenses: true,
      },
    });

    res.json({ message: "Trip updated successfully", trip: updatedTrip });
  } catch (error) {
    console.error("Update Trip Error:", error);
    res.status(500).json({ error: "Failed to update trip" });
  }
};

export const deleteTrip = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const existing = await prisma.trip.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "Trip not found" });
    }

    await prisma.trip.delete({ where: { id } });

    res.json({ message: "Trip deleted successfully" });
  } catch (error) {
    console.error("Delete Trip Error:", error);
    res.status(500).json({ error: "Failed to delete trip" });
  }
};

export const cloneTrip = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    // Can clone either user's own trip OR a public trip
    const sourceTrip = await prisma.trip.findFirst({
      where: {
        id,
        OR: [{ userId: req.user.id }, { isPublic: true }],
      },
      include: {
        stops: {
          orderBy: { order: "asc" },
          include: {
            activities: {
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    if (!sourceTrip) {
      return res.status(404).json({ error: "Trip not found or is private" });
    }

    const clonedTrip = await prisma.trip.create({
      data: {
        userId: req.user.id,
        name: `${sourceTrip.name} (Copy)`,
        description: sourceTrip.description,
        startDate: sourceTrip.startDate,
        endDate: sourceTrip.endDate,
        coverImage: sourceTrip.coverImage,
        budget: sourceTrip.budget,
        isPublic: false,
        publicSlug: generateSlug(`${sourceTrip.name}-copy`),
        status: "Upcoming",
      },
    });

    // Copy stops & itinerary activities
    for (const stop of sourceTrip.stops) {
      const clonedStop = await prisma.tripStop.create({
        data: {
          tripId: clonedTrip.id,
          cityId: stop.cityId,
          startDate: stop.startDate,
          endDate: stop.endDate,
          order: stop.order,
          accommodationName: stop.accommodationName,
          accommodationCost: stop.accommodationCost,
          notes: stop.notes,
        },
      });

      for (const act of stop.activities) {
        await prisma.itineraryActivity.create({
          data: {
            tripStopId: clonedStop.id,
            activityId: act.activityId,
            customTitle: act.customTitle,
            date: act.date,
            startTime: act.startTime,
            endTime: act.endTime,
            order: act.order,
            customCost: act.customCost,
            notes: act.notes,
            transportMode: act.transportMode,
          },
        });
      }
    }

    res.status(201).json({
      message: "Trip copied successfully to your account",
      tripId: clonedTrip.id,
    });
  } catch (error) {
    console.error("Clone Trip Error:", error);
    res.status(500).json({ error: "Failed to clone trip" });
  }
};
