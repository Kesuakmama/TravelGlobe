import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { AuthRequest } from "../types";

export const getCities = async (req: Request, res: Response) => {
  try {
    const { region, search, costIndex, sortBy = "popularity" } = req.query;

    const where: any = {};

    if (region && region !== "ALL") {
      where.region = region as string;
    }

    if (costIndex && costIndex !== "ALL") {
      where.costIndex = Number(costIndex);
    }

    if (search) {
      const q = String(search).toLowerCase();
      where.OR = [
        { name: { contains: q } },
        { country: { contains: q } },
        { region: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const orderBy: any = {};
    if (sortBy === "name") {
      orderBy.name = "asc";
    } else if (sortBy === "costAsc") {
      orderBy.costIndex = "asc";
    } else if (sortBy === "costDesc") {
      orderBy.costIndex = "desc";
    } else {
      orderBy.popularity = "desc";
    }

    const cities = await prisma.city.findMany({
      where,
      orderBy,
      include: {
        _count: {
          select: {
            activities: true,
            savedByUsers: true,
          },
        },
      },
    });

    res.json({ cities });
  } catch (error) {
    console.error("Get Cities Error:", error);
    res.status(500).json({ error: "Failed to fetch cities" });
  }
};

export const getCityById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const city = await prisma.city.findUnique({
      where: { id },
      include: {
        activities: {
          orderBy: { rating: "desc" },
        },
        _count: {
          select: {
            savedByUsers: true,
            tripStops: true,
          },
        },
      },
    });

    if (!city) {
      return res.status(404).json({ error: "City not found" });
    }

    res.json({ city });
  } catch (error) {
    console.error("Get City By ID Error:", error);
    res.status(500).json({ error: "Failed to fetch city details" });
  }
};

export const toggleSaveCity = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id: cityId } = req.params;

    const existing = await prisma.savedDestination.findUnique({
      where: {
        userId_cityId: {
          userId: req.user.id,
          cityId,
        },
      },
    });

    if (existing) {
      await prisma.savedDestination.delete({
        where: { id: existing.id },
      });
      return res.json({ saved: false, message: "Removed from saved destinations" });
    } else {
      await prisma.savedDestination.create({
        data: {
          userId: req.user.id,
          cityId,
        },
      });
      return res.json({ saved: true, message: "Added to saved destinations" });
    }
  } catch (error) {
    console.error("Toggle Save City Error:", error);
    res.status(500).json({ error: "Failed to update saved destination" });
  }
};

export const getSavedCities = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const saved = await prisma.savedDestination.findMany({
      where: { userId: req.user.id },
      include: {
        city: {
          include: {
            _count: {
              select: { activities: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const cities = saved.map((s) => ({ ...s.city, savedAt: s.createdAt }));
    res.json({ savedCities: cities });
  } catch (error) {
    console.error("Get Saved Cities Error:", error);
    res.status(500).json({ error: "Failed to fetch saved destinations" });
  }
};
