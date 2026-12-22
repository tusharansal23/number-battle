const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = require("../database/connection");
const authenticateToken = require("./auth.middleware");

const {
    validateRegistration,
    validateLogin
} = require("./auth.validators");

const router = express.Router();

function generateToken(user) {
    return jwt.sign(
        {
            id: user.id,
            username: user.username
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

// REGISTER
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const errors = validateRegistration(username, email, password);

        if (errors.length > 0) {
            return res.status(400).json({ errors });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedUsername = username.trim();

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users (username, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, username, email`,
            [normalizedUsername, normalizedEmail, passwordHash]
        );

        const user = result.rows[0];
        const token = generateToken(user);

        return res.status(201).json({
            message: "Account created successfully!",
            token,
            user
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Unable to create your account."
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const errors = validateLogin(email, password);

        if (errors.length > 0) {
            return res.status(400).json({ errors });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            `SELECT id, username, email, password_hash
             FROM users
             WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = result.rows[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user);

        return res.json({
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Unable to log in."
        });
    }
});

// GET CURRENT USER
router.get("/me", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, username, email, created_at
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User account not found."
            });
        }

        return res.json({
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Current user error:", error);

        return res.status(500).json({
            message: "Unable to retrieve user information."
        });
    }
});

module.exports = router;
