const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

let players = {};

// when player connects
io.on("connection", (socket) => {
  console.log("A player connected:", socket.id);

  // create player
  players[socket.id] = {
    x: 100,
    y: 100,
  };

  // send all players to new player
  socket.emit("currentPlayers", players);

  // tell others a new player joined
  socket.broadcast.emit("newPlayer", {
    id: socket.id,
    x: players[socket.id].x,
    y: players[socket.id].y,
  });

  // MOVEMENT (ONLY SYSTEM USED)
  socket.on("move", (key) => {
    if (!players[socket.id]) return;

    const speed = 5;

    if (key === "w") players[socket.id].y -= speed;
    if (key === "s") players[socket.id].y += speed;
    if (key === "a") players[socket.id].x -= speed;
    if (key === "d") players[socket.id].x += speed;

    console.log(players[socket.id]);
    console.log("Move received:", key);

    io.emit("state", players);
  });

  // when player disconnects
  socket.on("disconnect", () => {
    console.log("A player disconnected:", socket.id);

    delete players[socket.id];

    io.emit("removePlayer", socket.id);
  });
});

// start server
server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
