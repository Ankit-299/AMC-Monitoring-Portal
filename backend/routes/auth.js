import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

/* =====================================================
   REGISTER  (Sign Up)
===================================================== */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, post, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Normalize role
    const finalRole =
      role === "IT_ADMIN" || role === "ADMIN" || role === "SUPER_ADMIN"
        ? "admin"
        : "user";

    const newUser = await User.create({
      name,
      email,
      passwordHash: hashedPassword,
      role: finalRole,
      post: post || "",
      department: department || "",
    });

    const token = jwt.sign(
      { id: newUser._id, role: finalRole },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      message: "Signup successful",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: finalRole,
        post: newUser.post,
        department: newUser.department,
      },
    });
  } catch (err) {
    console.error("Register Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/* =====================================================
   LOGIN
===================================================== */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    // Normalize DB role
    const finalRole =
      user.role === "IT_ADMIN" ||
      user.role === "ADMIN" ||
      user.role === "SUPER_ADMIN" ||
      user.role === "admin"
        ? "admin"
        : "user";

    const token = jwt.sign(
      { id: user._id, role: finalRole },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: finalRole,
        post: user.post || "",
        department: user.department || "",
      },
    });
  } catch (err) {
    console.error("Login Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/* =====================================================
   GET ALL USERS
===================================================== */
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-passwordHash");

    res.json({
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role:
          u.role === "IT_ADMIN" ||
          u.role === "ADMIN" ||
          u.role === "SUPER_ADMIN" ||
          u.role === "admin"
            ? "admin"
            : "user",
        post: u.post || "",
        department: u.department || "",
      })),
    });
  } catch (err) {
    console.error("Fetch Users Error:", err.message);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

export default router;
