const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let players = [
    { name: "Алексей", score: 5 },
    { name: "Мария", score: 2 },
    { name: "Игорь", score: 8 },
    { name: "Олег", score: 3 }
];

io.on("connection", socket => {
    console.log("Игрок подключился:", socket.id);

    // отправляем список игроков
    socket.emit("players", players);

    // обработка вращения
    socket.on("spin", () => {
        const spins = 5 + Math.floor(Math.random() * 3);
        const rotation = spins * 360 + Math.floor(Math.random() * 360);
        io.emit("spinResult", { rotation });
    });
});

server.listen(3000, () => {
    console.log("Сервер запущен на http://localhost:3000");
});
