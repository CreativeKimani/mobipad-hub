const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const rooms = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("create-room", (roomId) => {
    socket.join(roomId);
    rooms[roomId] = rooms[roomId] || { players: [] };

    socket.role = "tv";
    socket.roomId = roomId;

    console.log("Room created:", roomId);
  });

  socket.on("join-room", (roomId) => {
    if (!rooms[roomId]) return;

    socket.join(roomId);
    socket.roomId = roomId;
    socket.role = "controller";

    const playerId = `P${rooms[roomId].players.length + 1}`;
    socket.playerId = playerId;
    rooms[roomId].players.push(playerId);

    io.to(roomId).emit("player-joined", playerId);
  });

  socket.on("input", (data) => {
    if (!socket.roomId) return;

    io.to(socket.roomId).emit("controller-input", {
      playerId: socket.playerId,
      input: data
    });
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});

// REQUIRED FOR RENDER
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
