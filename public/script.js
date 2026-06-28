const socket = io();

const game = document.getElementById("game");
const players = {};

function createPlayer(id, x = 0, y = 0) {
  const el = document.createElement("div");
  el.style.position = "absolute";
  el.style.width = "20px";
  el.style.height = "20px";
  el.style.left = x + "px";
  el.style.top = y + "px";
  el.style.background = "red";
  game.appendChild(el);
  players[id] = el;
}

// connect
socket.on("connect", () => {
  createPlayer(socket.id);

  // FORCE blue once
  players[socket.id].style.background = "blue";
});

// initial state
function createPlayer(id, x = 0, y = 0) {
  const el = document.createElement("div");

  el.style.position = "absolute";
  el.style.width = "20px";
  el.style.height = "20px";
  el.style.background = "red";

  el.style.left = x + "px";
  el.style.top = y + "px";

  game.appendChild(el);
  players[id] = el;
}

// live state sync
socket.on("state", (serverPlayers) => {
  for (let id in serverPlayers) {
    const p = serverPlayers[id];

    if (!players[id]) {
      createPlayer(id, p.x, p.y);
    } else {
      players[id].style.left = p.x + "px";
      players[id].style.top = p.y + "px";
    }
  }

  if (players[socket.id]) {
    players[socket.id].style.background = "blue";
  }
});

// remove player
socket.on("removePlayer", (id) => {
  if (players[id]) {
    players[id].remove();
    delete players[id];
  }
});

// movement
window.addEventListener("keydown", (e) => {
  console.log("Key pressed:", e.key);
  socket.emit("move", e.key.toLowerCase());
});
