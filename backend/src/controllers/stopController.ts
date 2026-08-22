import { Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { AuthRequest } from "../types";

const stopSchema = z.object({
  cityId: z.string().min(1, "City ID is required"),
  startDate: z.string(),
  endDate: z.string(),
  order: z.number().int().optional(),
  accommodationName: z.string().optional().nullable(),
  accommodationCost: z.number().nonnegative().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const addStop = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { tripId } = req.params;

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: req.user.id },
      include: { stops: true },
    });

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    const validated = stopSchema.parse(req.body);
    const start = new Date(validated.startDate);
    const end = new Date(validated.endDate);

    if (end < start) {
      return res.status(400).json({ error: "End date cannot be before start date" });
    }

    const nextOrder =
      validated.order !== undefined
        ? validated.order
        : trip.stops.length;

    const stop = await prisma.tripStop.create({
      data: {
        tripId,
        cityId: validated.cityId,
        startDate: start,
        endDate: end,
        order: nextOrder,
        accommodationName: validated.accommodationName,
        accommodationCost: validated.accommodationCost || 0,
        notes: validated.notes,
      },
      include: {
        city: true,
        activities: {
          include: { activity: true },
        },
      },
    });

    res.status(201).json({ message: "Destination stop added", stop });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error("Add Stop Error:", error);
    res.status(500).json({ error: "Failed to add stop to trip" });
  }
};

export const updateStop = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const existing = await prisma.tripStop.findUnique({
      where: { id },
      include: { trip: true },
    });

    if (!existing || existing.trip.userId !== req.user.id) {
      return res.status(404).json({ error: "Trip stop not found" });
    }

    const { startDate, endDate, accommodationName, accommodationCost, notes, order, cityId } =
      req.body;

    const data: any = {};
    if (startDate) data.startDate = new Date(startDate);
    if (endDate) data.endDate = new Date(endDate);
    if (accommodationName !== undefined) data.accommodationName = accommodationName;
    if (accommodationCost !== undefined) data.accommodationCost = Number(accommodationCost);
    if (notes !== undefined) data.notes = notes;
    if (order !== undefined) data.order = Number(order);
    if (cityId !== undefined) data.cityId = cityId;

    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      return res.status(400).json({ error: "End date cannot be before start date" });
    }

    const updated = await prisma.tripStop.update({
      where: { id },
      data,
      include: {
        city: true,
        activities: {
          include: { activity: true },
        },
      },
    });

    res.json({ message: "Stop updated successfully", stop: updated });
  } catch (error) {
    console.error("Update Stop Error:", error);
    res.status(500).json({ error: "Failed to update stop" });
  }
};

export const deleteStop = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const existing = await prisma.tripStop.findUnique({
      where: { id },
      include: { trip: true },
    });

    if (!existing || existing.trip.userId !== req.user.id) {
      return res.status(404).json({ error: "Trip stop not found" });
    }

    await prisma.tripStop.delete({ where: { id } });

    res.json({ message: "Stop removed from trip" });
  } catch (error) {
    console.error("Delete Stop Error:", error);
    res.status(500).json({ error: "Failed to delete stop" });
  }
};

export const reorderStops = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { tripId } = req.params;
    const { stopIds } = req.body as { stopIds: string[] };

    if (!Array.isArray(stopIds)) {
      return res.status(400).json({ error: "stopIds array is required" });
    }

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: req.user.id },
    });

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    await prisma.$transaction(
      stopIds.map((id, index) =>
        prisma.tripStop.update({
          where: { id },
          data: { order: index },
        })
      )
    );

    res.json({ message: "Stops reordered successfully" });
  } catch (error) {
    console.error("Reorder Stops Error:", error);
    res.status(500).json({ error: "Failed to reorder stops" });
  }
};
