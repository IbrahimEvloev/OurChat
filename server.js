const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Тестовые пользователи для проверки поиска
let users = {
  "+79990001122": { password: "1234", online: false },
  "+79990001123": { password: "abcd", online: false }
};

let chats = {};   // { chatId: [ { id, text, from, time } ] }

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

// Socket.IO
io.on("connection", (socket) => {
  console.log("Пользователь подключился:", socket.id);

  socket.on("join", ({ user, chat }) => {
    socket.join(chat);
    if (!chats[chat]) chats[chat] = [];
    socket.emit("history", chats[chat]);
  });

  socket.on("message", ({ chat, msg }) => {
    if (!chats[chat]) chats[chat] = [];
    chats[chat].push(msg);
    io.to(chat).emit("message", msg);
  });

  socket.on("disconnect", () => {
    console.log("Пользователь отключился:", socket.id);
  });
});

// Поиск пользователя
app.get("/search", (req, res) => {
  const { phone } = req.query;
  if (!phone) return res.status(400).json({ error: "Введите номер для поиска" });

  if (!users[phone]) {
    return res.status(404).json({ error: "Пользователь не найден" });
  }

  res.json({ phone });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`Сервер запущен на http://localhost:${PORT}`));