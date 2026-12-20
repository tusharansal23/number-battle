const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const { registerMultiplayer } = require("./multiplayer");

const app = express();
const server = http.createServer(app);

const io = new Server(server);
registerMultiplayer(io);

const PORT = process.env.PORT || 3000;

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

app.get("/health", (req, res) => {
  res.json({
    status: "running",
    game: "Number Battle",
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`Number Battle server running at http://localhost:${PORT}`);
});

// Socket.IO connection and online player count
io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  // Broadcast current online player count
  io.emit("onlinePlayersCount", io.of("/").sockets.size);

  socket.on("disconnect", () => {
    console.log("Player disconnected:", socket.id);

    // Broadcast updated online player count
    io.emit("onlinePlayersCount", io.of("/").sockets.size);
  });
});