const dns = require("node:dns");

// Prefer IPv4
dns.setDefaultResultOrder("ipv4first");

const express = require("express");
const cors = require("cors");
require("dotenv").config();

// ==========================================
// CONFIGURATION
// ==========================================

const connectDB = require("./src/config/db");

// ==========================================
// ROUTE IMPORTS
// ==========================================

const authRoutes = require("./src/routes/authRoutes");
const authMiddleware = require("./src/middleware/authMiddleware");

const projectRoutes = require("./src/routes/projectRoutes");
const activityRoutes = require("./src/routes/activityRoutes");
const notificationRoutes = require("./src/routes/notificationRoutes");
const aiRoutes = require("./src/routes/aiRoutes");
const executionRoutes = require("./src/routes/executionRoutes");

// ==========================================
// EXPRESS APPLICATION
// ==========================================

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ==========================================
// API ROUTES
// ==========================================

// Authentication
app.use("/api/auth", authRoutes);

// Projects
app.use("/api/projects", projectRoutes);

// Activities
app.use("/api/activities", activityRoutes);

// Notifications
app.use("/api/notifications", notificationRoutes);

// AI APIs
app.use("/api/ai", aiRoutes);
  // Code Execution
app.use("/api/execute", executionRoutes);
// ==========================================
// WELCOME ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to CodePilot Backend API",
    version: "1.0.0",
  });
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CodePilot server is running successfully",
    status: "OK",
  });
});

// ==========================================
// PROTECTED API
// ==========================================

app.get("/api/protected", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You are authenticated!",
    userId: req.userId,
  });
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ==========================================
// ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  console.error("Backend error:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error.",
  });
});

// ==========================================
// SERVER PORT
// ==========================================

const PORT = process.env.PORT || 5000;

// ==========================================
// START SERVER
// ==========================================

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("----------------------------------");
      console.log("CodePilot backend started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log("----------------------------------");

      console.log("Registered AI endpoints:");
      console.log("POST /api/ai/generate");
      console.log("POST /api/ai/debug");

      console.log("----------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();