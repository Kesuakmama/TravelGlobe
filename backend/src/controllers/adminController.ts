import { Response } from "express";
import prisma from "../lib/prisma";
import { AuthRequest } from "../types";

export const getDashboardAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const trips = await prisma.trip.findMany({
      where: { userId: req.user.id },
      include: {
        stops: {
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

    const totalTrips = trips.length;
    const now = new Date();

    const upcomingTrips = trips.filter(
      (t) => new Date(t.startDate) >= now || t.status === "Upcoming"
    ).length;

    const completedTrips = trips.filter(
      (t) => new Date(t.endDate) < now || t.status === "Completed"
    ).length;

    // Collect all visited cities and regions
    const visitedCityNames = new Set<string>();
    const regionCounts: Record<string, number> = {};
    let totalEstimatedSpending = 0;
    let totalDaysPlanned = 0;

    trips.forEach((trip) => {
      const start = new Date(trip.startDate);
      const end = new Date(trip.endDate);
      const days = Math.max(
        1,
        Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
      );
      totalDaysPlanned += days;

      trip.stops.forEach((stop) => {
        visitedCityNames.add(stop.city.name);
        regionCounts[stop.city.region] = (regionCounts[stop.city.region] || 0) + 1;
        totalEstimatedSpending += stop.accommodationCost || 0;

        stop.activities.forEach((ia) => {
          const cost =
            ia.customCost !== null && ia.customCost !== undefined
              ? ia.customCost
              : ia.activity?.estimatedCost || 0;
          totalEstimatedSpending += cost;
        });
      });

      trip.expenses.forEach((exp) => {
        totalEstimatedSpending += exp.amount;
      });
    });

    let mostVisitedRegion = "None yet";
    let maxRegionCount = 0;
    for (const [region, count] of Object.entries(regionCounts)) {
      if (count > maxRegionCount) {
        maxRegionCount = count;
        mostVisitedRegion = region;
      }
    }

    const avgDuration = totalTrips > 0 ? Math.round(totalDaysPlanned / totalTrips) : 0;

    res.json({
      analytics: {
        totalTrips,
        upcomingTrips,
        completedTrips,
        citiesVisited: visitedCityNames.size,
        totalEstimatedSpending: Math.round(totalEstimatedSpending),
        mostVisitedRegion,
        avgDuration,
      },
    });
  } catch (error) {
    console.error("Dashboard Analytics Error:", error);
    res.status(500).json({ error: "Failed to fetch user analytics" });
  }
};

export const getAdminStats = async (_req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalTrips = await prisma.trip.count();
    const totalCities = await prisma.city.count();
    const totalActivities = await prisma.activity.count();

    const popularCities = await prisma.city.findMany({
      take: 6,
      orderBy: { popularity: "desc" },
      include: {
        _count: {
          select: { tripStops: true, savedByUsers: true },
        },
      },
    });

    const popularActivities = await prisma.activity.findMany({
      take: 6,
      orderBy: { rating: "desc" },
      include: {
        city: true,
        _count: {
          select: { itineraryActivities: true },
        },
      },
    });

    const recentUsers = await prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        travelStyle: true,
        createdAt: true,
        _count: {
          select: { trips: true },
        },
      },
    });

    res.json({
      stats: {
        totalUsers,
        totalTrips,
        totalCities,
        totalActivities,
        popularCities,
        popularActivities,
        recentUsers,
      },
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);
    res.status(500).json({ error: "Failed to fetch admin stats" });
  }
};
