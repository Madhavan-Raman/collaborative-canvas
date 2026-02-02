const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("client")); // make sure your HTML & JS are in 'client' folder

let strokes = []; // store all strokes globally

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Send existing strokes to new user
  socket.emit("init", strokes);

  // Receive stroke from one client and broadcast to others
  socket.on("stroke", (stroke) => {
    strokes.push(stroke); // save stroke
    socket.broadcast.emit("stroke", stroke); // send to all other users
  });

  socket.on("clear", () => {
    strokes = [];
    io.emit("clear"); // notify all users
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
