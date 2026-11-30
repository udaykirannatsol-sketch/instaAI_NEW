
const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
require("dotenv").config();

const pool = require("./config/db");
const initializeSocket = require("./services/socketService");

// Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const commentRoutes = require("./routes/commentRoutes");
const likeRoutes = require("./routes/likeRoutes");
const chatRoutes = require("./routes/chatRoutes");
const aiRoutes = require("./routes/aiRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const storyRoutes = require("./routes/storyRoutes");
const musicRoutes = require("./routes/musicRoutes");
const initializeStoriesSchema = require("./database/initializeStories");

// Middleware
const {
  notFound,
  errorHandler
} = require("./middleware/errorMiddleware");

const app = express();
const server = http.createServer(app);

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
}));

// Body Parser Middleware
app.use(express.json({ limit: "16mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads"), {
  fallthrough: false,
  maxAge: "1d",
  setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
}));

// Home API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to InstaAI Backend API",
  });
});

// Health Check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      success: true,
      message: "InstaAI Backend and PostgreSQL are running!",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/chat", chatRoutes);

// AI Assistant API Route
app.use("/api/ai", aiRoutes);

app.use("/api/notifications", notificationRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/music", musicRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Socket Connection
initializeSocket(server);

// Start Server
const PORT = process.env.PORT || 5001;

initializeStoriesSchema()
  .catch((error) => console.error("Could not initialize stories tables:", error.message))
  .finally(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("InstaAI AI Assistant API is ready!");
    });
  });
