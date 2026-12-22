require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const path = require("path");

const { registerMultiplayer } = require("./multiplayer");
const authRoutes = require("./auth/auth.routes");
const gameRecordRoutes = require("./game-records/game-records.routes");

const app = express();
const server = http.createServer(app);

// Allow requests from external game-hosting platforms.
app.use(cors({
    origin: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

const io = new Server(server, {
    cors: {
        origin: true,
        methods: ["GET", "POST"]
    }
});

registerMultiplayer(io);

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Authentication API
app.use("/api/auth", authRoutes);
app.use("/api/game-records", gameRecordRoutes);

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// Health check
app.get("/health", (req, res) => {
    res.json({
        status: "running",
        game: "Number Battle"
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`Number Battle server running at http://localhost:${PORT}`);
});

// Online players counter
io.on("connection", (socket) => {
    console.log("Player connected:", socket.id);

    io.emit("onlinePlayersCount", io.of("/").sockets.size);

    socket.on("disconnect", () => {
        console.log("Player disconnected:", socket.id);

        io.emit("onlinePlayersCount", io.of("/").sockets.size);
    });
});
