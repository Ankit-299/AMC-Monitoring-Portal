import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import { authMiddleware } from "./middleware/authMiddleware.js";
import { adminOnly } from "./middleware/roleMiddleware.js";
import taskRoutes from "./routes/task.js";




console.log("Server file loaded...");

dotenv.config();
console.log("Server file loaded...");
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Error:", err));


const app = express();
app.use(
  cors({
    origin: "http://localhost:8080",
    credentials: true,
  })
);
app.use(express.json());
// Health Check Route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});


// connect auth routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.get("/api/secret", authMiddleware, (req, res) => {
  res.json({ message: `Welcome ${req.user.role}! You accessed a protected route.` });
});

app.get("/api/admin", authMiddleware, adminOnly, (req, res) => {
  res.json({ message: "Admin access granted!" });
});


// Test route
app.get("/api/ping", (req, res) => {
  res.json({ message: "Backend is running!" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
