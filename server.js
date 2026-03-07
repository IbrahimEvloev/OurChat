const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(cors());
app.use(express.json());

const publicPath = path.join(__dirname, "public");
app.use(express.static(publicPath));

let users = {}; // { phone: { password, online } }
let chats = {}; // { chatId: [ { id, text, from, time } ] }

// Регистрация
app.post("/register", (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ error: "Заполните все поля" });
  if (users[phone]) return res.status(400).json({ error: "Пользователь уже существует" });
  users[phone] = { password, online: false };
  res.json({ success: true });
});

// Вход
app.post("/login", (req, res) => {
  const { phone, password } = req.body;
  if (!users[phone] || users[phone].password !== password)
    return res.status(400).json({ error: "Неверные данные" });
  users[phone].online = true;
  res.json({ success: true });
});

// Выход
app.post("/logout", (req, res) => {
  const { phone } = req.body;
  if (users[phone]) users[phone].online = false;
  res.json({ success: true });
});

// Поиск пользователей
app.get("/search", (req, res) => {
  const { phone } = req.query;
  if (!phone) return res.json(Object.keys(users));
  const results = Object.keys(users).filter(u => u.includes(phone));
  if (results.length === 0) return res.status(404).json({ error: "Пользователь не найден" });
  res.json(results);
});

// Socket.IO
io.on("connection", (socket) => {
  console.log("Пользователь подключился:", socket.id);

  socket.on("join", ({ chat, user }) => {
    const chatId = [chat, user].sort().join("_");
    socket.join(chatId);
    if (!chats[chatId]) chats[chatId] = [];
    socket.emit("history", chats[chatId]);
  });

  socket.on("message", ({ chat, user, msg }) => {
    const chatId = [chat, user].sort().join("_");
    if (!chats[chatId]) chats[chatId] = [];
    chats[chatId].push(msg);
    io.to(chatId).emit("message", msg);
  });

  socket.on("disconnect", () => console.log("Пользователь отключился:", socket.id));
});

// Маршруты для фронта
app.get("/", (req, res) => res.sendFile(path.join(publicPath, "index.html")));
app.get("/chats.html", (req, res) => res.sendFile(path.join(publicPath, "chats.html")));
app.get("/chat.html", (req, res) => res.sendFile(path.join(publicPath, "chat.html")));
app.get("*", (req, res) => res.sendFile(path.join(publicPath, "index.html")));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));