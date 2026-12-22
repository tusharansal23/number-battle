const express = require("express");

const pool = require("../database/connection");
const authenticateToken = require("../auth/auth.middleware");

const {
    validateGameRecord
} = require("./game-records.validators");

const router = express.Router();

// All routes require authentication.
router.use(authenticateToken);

// SAVE GAME RECORD
router.post("/", async (req, res) => {
    try {
        const errors = validateGameRecord(req.body);

        if (errors.length > 0) {
            return res.status(400).json({ errors });
        }

        const {
            result,
            score,
            durationSeconds,
            difficulty,
            attempts,
            maxAttempts,
            dailyChallenge
        } = req.body;

        const savedRecord = await pool.query(
            `INSERT INTO game_records (
                user_id,
                result,
                score,
                duration_seconds,
                difficulty,
                attempts,
                max_attempts,
                daily_challenge
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [
                req.user.id,
                result,
                score,
                durationSeconds,
                difficulty,
                attempts,
                maxAttempts,
                dailyChallenge
            ]
        );

        return res.status(201).json({
            message: "Game record saved successfully.",
            record: savedRecord.rows[0]
        });

    } catch (error) {
        console.error("Save game record error:", error);

        return res.status(500).json({
            message: "Unable to save game record."
        });
    }
});

// PERSONAL STATISTICS
router.get("/stats", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COUNT(*)::INTEGER AS games_played,
                COUNT(*) FILTER (WHERE result = 'win')::INTEGER AS wins,
                COUNT(*) FILTER (WHERE result = 'loss')::INTEGER AS losses,
                COALESCE(SUM(score), 0)::INTEGER AS total_points,
                MIN(duration_seconds) FILTER (
                    WHERE result = 'win'
                ) AS best_time
            FROM game_records
            WHERE user_id = $1`,
            [req.user.id]
        );

        return res.json({ stats: result.rows[0] });

    } catch (error) {
        console.error("Get player stats error:", error);

        return res.status(500).json({
            message: "Unable to retrieve statistics."
        });
    }
});

// PERSONAL MATCH HISTORY
router.get("/history", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                id,
                result,
                score,
                duration_seconds,
                difficulty,
                attempts,
                max_attempts,
                daily_challenge,
                created_at
            FROM game_records
            WHERE user_id = $1
            ORDER BY created_at DESC
            LIMIT 100`,
            [req.user.id]
        );

        return res.json({ history: result.rows });

    } catch (error) {
        console.error("Get match history error:", error);

        return res.status(500).json({
            message: "Unable to retrieve match history."
        });
    }
});

// GLOBAL LEADERBOARD
router.get("/leaderboard", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                u.id AS user_id,
                u.username,
                COUNT(g.id)::INTEGER AS games_played,
                COUNT(g.id) FILTER (
                    WHERE g.result = 'win'
                )::INTEGER AS wins,
                COUNT(g.id) FILTER (
                    WHERE g.result = 'loss'
                )::INTEGER AS losses,
                CASE
                    WHEN COUNT(g.id) = 0 THEN 0
                    ELSE ROUND(
                        COUNT(g.id) FILTER (
                            WHERE g.result = 'win'
                        ) * 100.0 / COUNT(g.id)
                    )::INTEGER
                END AS win_rate,
                COALESCE(SUM(g.score), 0)::INTEGER AS total_points
            FROM users u
            INNER JOIN game_records g ON g.user_id = u.id
            GROUP BY u.id, u.username
            ORDER BY total_points DESC, wins DESC, games_played DESC
            LIMIT 10`
        );

        return res.json({
            leaderboard: result.rows
        });

    } catch (error) {
        console.error("Get leaderboard error:", error);

        return res.status(500).json({
            message: "Unable to retrieve leaderboard."
        });
    }
});

module.exports = router;
