require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const fs      = require("fs");
const path    = require("path");

const app     = express();
const PORT    = 3001;
const DB_PATH = path.join(__dirname, "notewise-data.json");

// ─── JSON-файл как локальная база данных ────────────────────────────────────
// Все данные хранятся в notewise-data.json рядом с server.js.
// Файл никуда не отправляется — он на устройстве пользователя.

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch {
    return { notes: [], chat: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// ─── Notes CRUD ─────────────────────────────────────────────────────────────

// Получить все заметки
app.get("/api/notes", (req, res) => {
  const db = readDB();
  res.json(db.notes);
});

// Создать заметку
app.post("/api/notes", (req, res) => {
  const db   = readDB();
  const note = req.body;
  db.notes.unshift(note);          // новые заметки — в начало списка
  writeDB(db);
  res.json({ ok: true });
});

// Обновить заметку (редактирование, избранное)
app.put("/api/notes/:id", (req, res) => {
  const db      = readDB();
  const id      = Number(req.params.id);
  const updated = req.body;
  db.notes      = db.notes.map(n => n.id === id ? { ...n, ...updated } : n);
  writeDB(db);
  res.json({ ok: true });
});

// Удалить заметку
app.delete("/api/notes/:id", (req, res) => {
  const db = readDB();
  const id = Number(req.params.id);
  db.notes = db.notes.filter(n => n.id !== id);
  writeDB(db);
  res.json({ ok: true });
});

// ─── Chat history ────────────────────────────────────────────────────────────

// Получить историю чата
app.get("/api/chat", (req, res) => {
  const db = readDB();
  res.json(db.chat);
});

// Добавить сообщение в историю
app.post("/api/chat/message", (req, res) => {
  const db  = readDB();
  const msg = req.body;
  db.chat.push(msg);
  writeDB(db);
  res.json({ ok: true });
});

// Очистить историю чата
app.delete("/api/chat", (req, res) => {
  const db = readDB();
  db.chat  = [];
  writeDB(db);
  res.json({ ok: true });
});

// ─── Groq API proxy ──────────────────────────────────────────────────────────
// Ключ хранится в .env и никогда не попадает в браузер.
// Фронтенд не знает ключ — он отправляет запрос сюда, сервер добавляет ключ.

app.post("/api/groq", async (req, res) => {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return res.status(500).json({ error: { message: "GROQ_API_KEY не задан в файле .env" } });
  }
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method:  "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": "Bearer " + key,
      },
      body: JSON.stringify(req.body),
    });
    const data = await response.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: { message: e.message } });
  }
});

// ─── Старт ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✦ NoteWise backend  →  http://localhost:${PORT}`);
  console.log(`  Данные хранятся в: ${DB_PATH}`);
  console.log(`  API-ключ: ${process.env.GROQ_API_KEY ? "загружен ✓" : "НЕ НАЙДЕН — проверьте .env ✗"}`);
});
