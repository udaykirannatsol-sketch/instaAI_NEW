
const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const generateToken = require("../utils/generateToken");

const router = express.Router();

// Test Auth Routes
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "InstaAI Auth Routes Working!"
  });
});

// ================= REGISTER =================

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUsername.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Username must be at least 3 characters"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters"
      });
    }

    // Check existing user
    const existingUser = await pool.query(
      `SELECT id FROM users
       WHERE email = $1 OR username = $2`,
      [cleanEmail, cleanUsername]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Username or Email already exists"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert user
    const result = await pool.query(
      `INSERT INTO users
       (name, username, email, password)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, username, email`,
      [
        cleanUsername,
        cleanUsername,
        cleanEmail,
        hashedPassword
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Registration Successful!",
      user: result.rows[0]
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Username or Email already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration Failed"
    });
  }
});

// ================= LOGIN =================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const result = await pool.query(
      `SELECT id, name, username, email, password
       FROM users
       WHERE email = $1`,
      [email.trim().toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = result.rows[0];

    const validPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env");
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: "Login Successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Login Failed"
    });
  }
});

module.exports = router;
