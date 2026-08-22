import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes";
import tripRoutes from "./routes/tripRoutes";
import stopRoutes from "./routes/stopRoutes";
import activityRoutes from "./routes/activityRoutes";
import cityRoutes from "./routes/cityRoutes";
import budgetRoutes from "./routes/budgetRoutes";
import shareRoutes from "./routes/shareRoutes";
import adminRoutes from "./routes/adminRoutes";
import { errorHandler } from "./middleware/errorHandler";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "GlobeTrotter API",
    tagline: "Dream. Plan. Explore.",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/stops", stopRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/cities", cityRoutes);
app.use("/api/budget", budgetRoutes);
app.use("/api/public", shareRoutes);
app.use("/api", adminRoutes);

// Error Handling Middleware
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`🌍 GlobeTrotter Backend Server running on http://localhost:${PORT}`);
});
