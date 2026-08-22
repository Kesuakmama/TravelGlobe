import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import citiesData from "./cities_data.json";
import activitiesData from "./activities_data.json";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting GlobeTrotter database seeding...");

  await prisma.itineraryActivity.deleteMany();
  await prisma.tripExpense.deleteMany();
  await prisma.tripStop.deleteMany();
  await prisma.savedDestination.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.city.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);
  const adminPasswordHash = await bcrypt.hash("admin123", 10);

  const alex = await prisma.user.create({
    data: {
      name: "Alex Rivera",
      email: "alex@globetrotter.com",
      password: passwordHash,
      role: "USER",
      travelStyle: "Adventurer",
      language: "en",
      profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
    },
  });

  const sarah = await prisma.user.create({
    data: {
      name: "Sarah Jenkins",
      email: "sarah@globetrotter.com",
      password: passwordHash,
      role: "USER",
      travelStyle: "Luxury Explorer",
      language: "en",
      profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80",
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: "GlobeTrotter Admin",
      email: "admin@globetrotter.com",
      password: adminPasswordHash,
      role: "ADMIN",
      travelStyle: "Global Citizen",
      language: "en",
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
    },
  });

  console.log("👤 Created demo users (Alex, Sarah, Admin).");

  const createdCities: Record<string, any> = {};

  for (const c of citiesData) {
    const customActs = (activitiesData as any)[c.name] || [
      {
        name: `${c.name} Highlights & Landmark Walk`,
        category: "Sightseeing",
        duration: "3 hours",
        cost: 35,
        rating: 4.8,
        img: c.img,
        desc: `Discover the most iconic monuments, historical architecture, and scenic viewpoints across ${c.name}.`,
      },
      {
        name: `${c.name} Culinary & Street Food Tasting`,
        category: "Food",
        duration: "2.5 hours",
        cost: 45,
        rating: 4.9,
        img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80",
        desc: `Taste authentic regional specialties and market treats with a local foodie guide in ${c.name}.`,
      },
      {
        name: `${c.name} Heritage Museum & Art Gallery`,
        category: "Culture",
        duration: "2 hours",
        cost: 25,
        rating: 4.7,
        img: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&auto=format&fit=crop&q=80",
        desc: `Explore priceless art collections, cultural artifacts, and heritage exhibits in ${c.name}.`,
      },
    ];

    const city = await prisma.city.create({
      data: {
        name: c.name,
        country: c.country,
        region: c.region,
        description: c.desc,
        image: c.img,
        costIndex: c.cost,
        popularity: c.pop,
        climate: "Temperate",
        bestSeason: "Spring / Autumn",
        activities: {
          create: customActs.map((a: any) => ({
            name: a.name,
            description: a.desc,
            category: a.category,
            duration: a.duration,
            estimatedCost: a.cost,
            image: a.img,
            rating: a.rating,
          })),
        },
      },
      include: { activities: true },
    });
    createdCities[c.name] = city;
  }

  console.log(`🏙️ Seeded ${Object.keys(createdCities).length} cities with full activities.`);

  // Create demo trips for Alex
  const now = new Date();
  const trip1Start = new Date(now.getFullYear(), now.getMonth() + 1, 10);
  const trip1End = new Date(now.getFullYear(), now.getMonth() + 1, 20);

  const trip1 = await prisma.trip.create({
    data: {
      userId: alex.id,
      name: "Grand European Odyssey",
      description: "An unforgettable 10-day journey exploring the art of Paris, romance of Rome, and architecture of Barcelona.",
      startDate: trip1Start,
      endDate: trip1End,
      coverImage: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80",
      budget: 3500.0,
      isPublic: true,
      publicSlug: "grand-european-odyssey-demo",
      status: "Upcoming",
    },
  });

  const stopParis = await prisma.tripStop.create({
    data: {
      tripId: trip1.id,
      cityId: createdCities["Paris"].id,
      startDate: trip1Start,
      endDate: new Date(trip1Start.getTime() + 2 * 24 * 60 * 60 * 1000),
      order: 0,
      accommodationName: "Hotel Le Marais Boutique",
      accommodationCost: 360,
      notes: "Centrally located in the 4th arrondissement. 5 min walk to metro.",
    },
  });

  const parisActs = createdCities["Paris"].activities;
  await prisma.itineraryActivity.create({
    data: {
      tripStopId: stopParis.id,
      activityId: parisActs[0]?.id,
      date: trip1Start,
      startTime: "10:00",
      endTime: "13:00",
      order: 0,
      customCost: 65,
      notes: "Summit tickets pre-booked for 10:30 AM slot.",
      transportMode: "Metro",
    },
  });

  await prisma.itineraryActivity.create({
    data: {
      tripStopId: stopParis.id,
      activityId: parisActs[2]?.id,
      date: trip1Start,
      startTime: "19:30",
      endTime: "22:00",
      order: 1,
      customCost: 110,
      notes: "Smart casual dress code. Departs from Pont Neuf.",
      transportMode: "Taxi",
    },
  });

  const stopRome = await prisma.tripStop.create({
    data: {
      tripId: trip1.id,
      cityId: createdCities["Rome"].id,
      startDate: new Date(trip1Start.getTime() + 3 * 24 * 60 * 60 * 1000),
      endDate: new Date(trip1Start.getTime() + 6 * 24 * 60 * 60 * 1000),
      order: 1,
      accommodationName: "Navona Grand Suites",
      accommodationCost: 420,
      notes: "Steps away from Piazza Navona fountains.",
    },
  });

  const romeActs = createdCities["Rome"].activities;
  await prisma.itineraryActivity.create({
    data: {
      tripStopId: stopRome.id,
      activityId: romeActs[0]?.id,
      date: new Date(trip1Start.getTime() + 3 * 24 * 60 * 60 * 1000),
      startTime: "09:00",
      endTime: "12:30",
      order: 0,
      customCost: 70,
      transportMode: "Metro",
    },
  });

  const stopBarca = await prisma.tripStop.create({
    data: {
      tripId: trip1.id,
      cityId: createdCities["Barcelona"].id,
      startDate: new Date(trip1Start.getTime() + 7 * 24 * 60 * 60 * 1000),
      endDate: trip1End,
      order: 2,
      accommodationName: "El Born Luxury Loft",
      accommodationCost: 380,
    },
  });

  const barcaActs = createdCities["Barcelona"].activities;
  await prisma.itineraryActivity.create({
    data: {
      tripStopId: stopBarca.id,
      activityId: barcaActs[0]?.id,
      date: new Date(trip1Start.getTime() + 7 * 24 * 60 * 60 * 1000),
      startTime: "10:00",
      endTime: "12:30",
      order: 0,
      customCost: 45,
      transportMode: "Metro",
    },
  });

  await prisma.tripExpense.createMany({
    data: [
      {
        tripId: trip1.id,
        title: "Flights (Paris In / Barcelona Out)",
        category: "Transportation",
        amount: 680,
        date: trip1Start,
        notes: "Direct flights with checked luggage.",
      },
      {
        tripId: trip1.id,
        title: "High-Speed Rail (Paris -> Rome -> Barcelona)",
        category: "Transportation",
        amount: 240,
        date: new Date(trip1Start.getTime() + 3 * 24 * 60 * 60 * 1000),
      },
      {
        tripId: trip1.id,
        title: "Travel Insurance Policy",
        category: "Other",
        amount: 95,
        date: trip1Start,
      },
    ],
  });

  // Trip 2: Japan Golden Route
  const trip2Start = new Date(now.getFullYear(), now.getMonth() + 3, 5);
  const trip2End = new Date(now.getFullYear(), now.getMonth() + 3, 15);
  const trip2 = await prisma.trip.create({
    data: {
      userId: alex.id,
      name: "Japan Golden Route & Serenity",
      description: "Exploring ultra-futuristic Tokyo neon and serene historic Kyoto temples with bullet train journeys.",
      startDate: trip2Start,
      endDate: trip2End,
      coverImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80",
      budget: 4200.0,
      isPublic: true,
      publicSlug: "japan-golden-route-demo",
      status: "Upcoming",
    },
  });

  const stopTokyo = await prisma.tripStop.create({
    data: {
      tripId: trip2.id,
      cityId: createdCities["Tokyo"].id,
      startDate: trip2Start,
      endDate: new Date(trip2Start.getTime() + 4 * 24 * 60 * 60 * 1000),
      order: 0,
      accommodationName: "Park Hotel Tokyo Shiodome",
      accommodationCost: 650,
    },
  });

  const tokyoActs = createdCities["Tokyo"].activities;
  await prisma.itineraryActivity.create({
    data: {
      tripStopId: stopTokyo.id,
      activityId: tokyoActs[0]?.id,
      date: trip2Start,
      startTime: "18:00",
      endTime: "21:00",
      order: 0,
      customCost: 50,
      transportMode: "Metro",
    },
  });

  // Saved Destinations
  await prisma.savedDestination.createMany({
    data: [
      { userId: alex.id, cityId: createdCities["Santorini"].id },
      { userId: alex.id, cityId: createdCities["Reykjavik"].id },
      { userId: alex.id, cityId: createdCities["Bali"].id },
    ],
  });

  console.log("✅ Database seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
