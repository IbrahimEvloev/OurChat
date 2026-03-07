const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// --- База данных ---
const db = new sqlite3.Database("./users.db");

// Создаем таблицу пользователей, если нет
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    phone TEXT PRIMARY KEY,
    password TEXT,
    online INTEGER
  )
`);

// --- Регистрация ---
app.post("/register", (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ error: "Заполните все поля" });

  db.get("SELECT * FROM users WHERE phone = ?", [phone], (err, row) => {
    if (err) return res.status(500).json({ error: "Ошибка сервера" });
    if (row) return res.status(400).json({ error: "Пользователь уже существует" });

    db.run("INSERT INTO users(phone, password, online) VALUES (?, ?, ?)", [phone, password, 0], err => {
      if (err) return res.status(500).json({ error: "Ошибка сохранения" });
      res.json({ success: true });
    });
  });
});

// --- Вход ---
app.post("/login", (req, res) => {
  const { phone, password } = req.body;
  db.get("SELECT * FROM users WHERE phone = ?", [phone], (err, row) => {
    if (err) return res.status(500).json({ error: "Ошибка сервера" });
    if (!row || row.password !== password) return res.status(400).json({ error: "Неверные данные" });

    db.run("UPDATE users SET online = 1 WHERE phone = ?", [phone]);
    res.json({ success: true });
  });
});

// --- Выход ---
app.post("/logout", (req, res) => {
  const { phone } = req.body;
  db.run("UPDATE users SET online = 0 WHERE phone = ?", [phone]);
  res.json({ success: true });
});

// --- Поиск пользователя ---
app.get("/search", (req, res) => {
  const { phone } = req.query;
  if (!phone) return res.status(400).json({ error: "Введите номер для поиска" });

  db.get("SELECT * FROM users WHERE phone = ?", [phone], (err, row) => {
    if (err) return res.status(500).json({ error: "Ошибка сервера" });
    if (!row) return res.status(404).json({ error: "Пользователь не найден" });
    res.json({ phone: row.phone, online: !!row.online });
  });
});

// --- Socket.IO для чата ---
let chats = {}; // можно позже хранить в базе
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

// --- Запуск сервера ---
const PORT = 3000;
server.listen(PORT, () => console.log(`Сервер запущен на http://localhost:${PORT}`));