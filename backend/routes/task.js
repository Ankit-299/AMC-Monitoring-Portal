import express from "express";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

/* ============================================================================
   ADMIN: CREATE TASK — Assign to ALL USERS
============================================================================ */
router.post("/create", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { title, description, frequency, category } = req.body;

    if (!title || !description || !frequency || !category) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const users = await User.find({ role: "user" });

    if (users.length === 0) {
      return res.status(400).json({ message: "No users found to assign task" });
    }

    const createdTasks = [];

    for (const user of users) {
      const task = await Task.create({
        title,
        description,
        frequency,
        category,
        status: "pending",
        assignedTo: user._id,
        assignedToName: user.name,
        createdAt: new Date(),
      });

      createdTasks.push(task);
    }

    res.json({
      success: true,
      message: `Task assigned to all users (${createdTasks.length})`,
      tasks: createdTasks,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ============================================================================
   ADMIN: ASSIGN TASK TO SPECIFIC USER
============================================================================ */
router.post("/assign", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { taskId, userId } = req.body;

    if (!taskId || !userId) {
      return res.status(400).json({ message: "taskId & userId required" });
    }

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    task.assignedTo = user._id;
    task.assignedToName = user.name;
    await task.save();

    res.json({ success: true, message: "Task assigned successfully", task });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ============================================================================
   USER: MARK TASK COMPLETE
============================================================================ */
router.put("/complete/:id", authMiddleware, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your task" });
    }

    task.status = "completed";
    task.completedAt = new Date();
    await task.save();

    res.json({ success: true, message: "Task completed", task });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ============================================================================
   USER: GET MY TASKS  (FRONTEND USES THIS!)
============================================================================ */
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      tasks,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ============================================================================
   ALTERNATE ROUTE (Frontend may call /tasks/user/:id)
============================================================================ */
router.get("/user/:id", authMiddleware, async (req, res) => {
  try {
    const userId = req.params.id;

    const tasks = await Task.find({ assignedTo: userId })
      .sort({ createdAt: -1 });

    res.json({ success: true, tasks });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ============================================================================
   ADMIN: GET ALL TASKS
============================================================================ */
router.get("/all", authMiddleware, adminOnly, async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("assignedTo", "name email role");

    res.json({ success: true, tasks });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ============================================================================
   DEFAULT EXPORT
============================================================================ */
export default router;
