require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const { Pool } = require("pg");

const app  = express();
const PORT = 3001;

// Подключение к PostgreSQL 
const pool = new Pool({
  host:     process.env.DB_HOST     || "localhost",
  port:     Number(process.env.DB_PORT) || 5433,
  database: process.env.DB_NAME     || "notewise",
  user:     process.env.DB_USER     || "notewise",
  password: process.env.DB_PASSWORD || "notewise_pass",
});

// Middleware 
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// Notes CRUD 

// Получить все заметки (новые — первыми)
app.get("/api/notes", async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM notes ORDER BY id DESC");
  res.json(rows);
});

// Создать заметку
app.post("/api/notes", async (req, res) => {
  const { id, title, body, tag, date, starred } = req.body;
  await pool.query(
    "INSERT INTO notes (id, title, body, tag, date, starred) VALUES ($1,$2,$3,$4,$5,$6)",
    [id, title, body, tag || "общее", date, starred ?? false]
  );
  res.json({ ok: true });
});

// Обновить заметку (редактирование, избранное)
app.put("/api/notes/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, body, tag, starred } = req.body;
  await pool.query(
    "UPDATE notes SET title=$1, body=$2, tag=$3, starred=$4 WHERE id=$5",
    [title, body, tag, starred, id]
  );
  res.json({ ok: true });
});

// Удалить заметку
app.delete("/api/notes/:id", async (req, res) => {
  const id = Number(req.params.id);
  await pool.query("DELETE FROM notes WHERE id=$1", [id]);
  res.json({ ok: true });
});

// Chat history 

// Получить историю чата
app.get("/api/chat", async (req, res) => {
  const { rows } = await pool.query("SELECT role, content, sources FROM chat ORDER BY id ASC");
  res.json(rows);
});

// Добавить сообщение в историю
app.post("/api/chat/message", async (req, res) => {
  const { role, content, sources } = req.body;
  await pool.query(
    "INSERT INTO chat (role, content, sources) VALUES ($1,$2,$3)",
    [role, content, sources ?? []]
  );
  res.json({ ok: true });
});

// Очистить историю чата
app.delete("/api/chat", async (req, res) => {
  await pool.query("DELETE FROM chat");
  res.json({ ok: true });
});

//  Groq API proxy 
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

// Старт 
app.listen(PORT, async () => {
  try {
    await pool.query("SELECT 1");
    console.log(`✦ NoteWise backend  →  http://localhost:${PORT}`);
    console.log(`  База данных: PostgreSQL ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME} ✓`);
    console.log(`  API-ключ: ${process.env.GROQ_API_KEY ? "загружен ✓" : "НЕ НАЙДЕН — проверьте .env ✗"}`);
  } catch (e) {
    console.error("✗ Не удалось подключиться к PostgreSQL:", e.message);
    process.exit(1);
  }
});
