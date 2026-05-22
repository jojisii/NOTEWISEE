import { useState, useEffect, useRef } from "react";

// ─── Адрес локального бэкенда ────────────────────────────────────────────────
// API-ключ больше не хранится здесь. Он в файле .env на сервере.
const API = "http://localhost:3001/api";

const STORAGE_KEY = "notewise_notes"; // оставлен для однократной миграции

function TagSelect({ value, onChange, tags }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const options = [{ value: "all", label: "Все теги" }, ...tags.map(t => ({ value: t, label: t }))];
  const current = options.find(o => o.value === value)?.label || "Все теги";

  return (
    <div ref={ref} style={{ position: "relative", userSelect: "none" }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{ background: "#130d1c", border: "1px solid #3d2d58", borderRadius: 8, padding: "9px 36px 9px 12px", color: "#f4eeff", fontSize: 13, cursor: "pointer", width: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", position: "relative" }}
      >
        {current}
        <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#9b88b8", fontSize: 10, pointerEvents: "none" }}>▼</span>
      </div>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, width: 180, background: "#1e1530", border: "1px solid #3d2d58", borderRadius: 8, zIndex: 50, overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.4)" }}>
          {options.map(o => (
            <div
              key={o.value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              style={{ padding: "9px 12px", cursor: "pointer", fontSize: 13, color: o.value === value ? "#f2acd0" : "#f4eeff", background: o.value === value ? "rgba(242,172,208,0.08)" : "transparent", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
              onMouseLeave={e => e.currentTarget.style.background = o.value === value ? "rgba(242,172,208,0.08)" : "transparent"}
            >
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const C = {
  bg:       "#130d1c",
  surface:  "#1e1530",
  surface2: "#2a1d40",
  border:   "#3d2d58",
  pink:     "#f2acd0",
  lavender: "#c4a0f0",
  text:     "#f4eeff",
  muted:    "#9b88b8",
  danger:   "#e88fa0",
  gold:     "#f5c842",
};

function formatDate(ts) {
  return new Date(ts).toLocaleDateString("ru-RU");
}

function noteToTxt(n) {
  return (
    `${n.title}\n` +
    `${"=".repeat(Math.max(n.title.length, 3))}\n` +
    `Дата: ${n.date}\n` +
    `Тег:  ${n.tag}\n` +
    (n.starred ? `★ Избранная\n` : ``) +
    `\n${n.body}\n`
  );
}

function notesToTxt(list) {
  return list.map(noteToTxt).join("\n\n---\n\n");
}

async function downloadFile(filename, content, mime) {
  if (window.showSaveFilePicker) {
    try {
      const ext    = filename.split(".").pop();
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: ext.toUpperCase() + " файл", accept: { [mime]: ["." + ext] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  const blob = new Blob([content], { type: mime });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function NoteGrid({ list, hoveredNote, setHoveredNote, toggleStar, deleteNote, openEditModal, onExport, S }) {
  return (
    <div style={S.grid}>
      {list.map(n => (
        <div
          key={n.id}
          style={S.card(hoveredNote === n.id)}
          onMouseEnter={() => setHoveredNote(n.id)}
          onMouseLeave={() => setHoveredNote(null)}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <button
              onClick={() => toggleStar(n.id)}
              title={n.starred ? "Убрать из избранного" : "В избранное"}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, color: n.starred ? C.gold : C.border, padding: 0, lineHeight: 1, flexShrink: 0 }}
            >
              {n.starred ? "★" : "☆"}
            </button>
            <span style={{ ...S.noteDate, userSelect: "text", flex: 1 }}>{n.date}</span>
            <button
              onClick={() => onExport(n)}
              title="Скачать заметку"
              style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 13, padding: "0 4px", lineHeight: 1 }}
            >
              ↓
            </button>
            <button
              onClick={() => deleteNote(n.id)}
              title="Удалить заметку"
              style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 13, padding: "0 4px", lineHeight: 1 }}
            >
              ✕
            </button>
          </div>
          <div style={{ ...S.noteTitle, userSelect: "text" }}>{n.title}</div>
          <div style={{ ...S.notePreview, userSelect: "text" }}>{n.body}</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: 10, gap: 8 }}>
            <span style={{ ...S.noteTag, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "calc(100% - 90px)" }}>{n.tag}</span>
            <button
              onClick={() => openEditModal(n)}
              style={{ background: "rgba(196,160,240,0.18)", border: "1px solid rgba(196,160,240,0.35)", color: C.lavender, cursor: "pointer", fontSize: 11, padding: "3px 10px", borderRadius: 6, fontWeight: 600, flexShrink: 0 }}
            >
              ✎ изменить
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [page, setPage]               = useState("notes");
  const [notes, setNotes]             = useState([]);
  const [messages, setMessages]       = useState([]);
  const [showModal, setShowModal]     = useState(false);
  const [form, setForm]               = useState({ title: "", tag: "", body: "" });
  const [input, setInput]             = useState("");
  const [thinking, setThinking]       = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);
  const [editId, setEditId]           = useState(null);
  const [searchText, setSearchText]   = useState("");
  const [tagFilter, setTagFilter]     = useState("all");
  const [exportTarget, setExportTarget] = useState(null);
  const [appLoading, setAppLoading]   = useState(true);
  const [serverError, setServerError] = useState(false);
  const chatEndRef = useRef(null);

  // ─── Загрузка данных с бэкенда при старте ──────────────────────────────────
  useEffect(() => {
    Promise.all([
      fetch(`${API}/notes`).then(r => r.json()),
      fetch(`${API}/chat`).then(r => r.json()),
    ])
      .then(([loadedNotes, loadedChat]) => {
        setNotes(loadedNotes);
        setMessages(loadedChat);
        setAppLoading(false);
      })
      .catch(() => {
        // Бэкенд недоступен — пробуем загрузить из localStorage (fallback)
        try {
          const s = localStorage.getItem(STORAGE_KEY);
          if (s) setNotes(JSON.parse(s));
        } catch {}
        setServerError(true);
        setAppLoading(false);
      });
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  // ─── Вспомогательные функции синхронизации с бэкендом ─────────────────────
  function syncPost(note) {
    fetch(`${API}/notes`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(note),
    }).catch(console.error);
  }

  function syncPut(note) {
    fetch(`${API}/notes/${note.id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(note),
    }).catch(console.error);
  }

  function syncDelete(id) {
    fetch(`${API}/notes/${id}`, { method: "DELETE" }).catch(console.error);
  }

  function pushChatMsg(msg) {
    fetch(`${API}/chat/message`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(msg),
    }).catch(console.error);
  }

  // ─── CRUD заметок ──────────────────────────────────────────────────────────
  function saveNote() {
    if (!form.title.trim() || !form.body.trim()) return;

    if (editId) {
      // Редактирование: обновляем локальный стейт и синхронизируем с бэкендом
      setNotes(prev => {
        const updated = prev.map(n =>
          n.id === editId
            ? { ...n, title: form.title.trim(), body: form.body.trim(), tag: form.tag.trim() || "общее" }
            : n
        );
        const changedNote = updated.find(n => n.id === editId);
        syncPut(changedNote);
        return updated;
      });
    } else {
      // Новая заметка: оптимистично добавляем в стейт, затем сохраняем на бэкенде
      const note = {
        id:      Date.now(),
        title:   form.title.trim(),
        body:    form.body.trim(),
        tag:     form.tag.trim() || "общее",
        date:    formatDate(Date.now()),
        starred: false,
      };
      setNotes(prev => [note, ...prev]);
      syncPost(note);
    }

    setShowModal(false);
    setEditId(null);
    setForm({ title: "", tag: "", body: "" });
  }

  function deleteNote(id) {
    setNotes(prev => prev.filter(n => n.id !== id));
    syncDelete(id);
  }

  function toggleStar(id) {
    setNotes(prev => {
      const next        = prev.map(n => n.id === id ? { ...n, starred: !n.starred } : n);
      const updatedNote = next.find(n => n.id === id);
      syncPut(updatedNote);
      return next;
    });
  }

  function openEditModal(n) {
    setEditId(n.id);
    setForm({ title: n.title, tag: n.tag, body: n.body });
    setShowModal(true);
  }

  function openNewModal() {
    setEditId(null);
    setForm({ title: "", tag: "", body: "" });
    setShowModal(true);
  }

  // ─── Экспорт ───────────────────────────────────────────────────────────────
  async function performExport(format) {
    const target = exportTarget;
    setExportTarget(null);
    if (!target) return;
    const stamp = new Date().toISOString().slice(0, 10);

    if (target === "all") {
      if (format === "json") {
        await downloadFile(`notewise-${stamp}.json`, JSON.stringify(notes, null, 2), "application/json");
      } else {
        await downloadFile(`notewise-${stamp}.txt`, notesToTxt(notes), "text/plain");
      }
    } else {
      const safe = (target.title || "note").replace(/[\\/:*?"<>|]/g, "_").slice(0, 60);
      if (format === "json") {
        await downloadFile(`${safe}.json`, JSON.stringify(target, null, 2), "application/json");
      } else {
        await downloadFile(`${safe}.txt`, noteToTxt(target), "text/plain");
      }
    }
  }

  // ─── Derived state ─────────────────────────────────────────────────────────
  const allTags  = [...new Set(notes.map(n => n.tag).filter(Boolean))].sort();
  const filtered = notes.filter(n =>
    (!searchText || n.title.toLowerCase().includes(searchText.toLowerCase())) &&
    (tagFilter === "all" || n.tag === tagFilter)
  );
  const starred  = filtered.filter(n => n.starred);
  const regular  = filtered.filter(n => !n.starred);

  // ─── AI чат ────────────────────────────────────────────────────────────────
  async function sendMsg() {
    if (thinking || !input.trim()) return;
    const q = input.trim();
    setInput("");

    // Оптимистично добавляем сообщение пользователя в UI
    const userMsg      = { role: "user", content: q };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    pushChatMsg(userMsg);                 // фиксируем в базе на бэкенде
    setThinking(true);

    try {
      const ctx = notes.length > 0
        ? notes.map((n, i) => `[Заметка ${i + 1}: "${n.title}" (тег: ${n.tag})]\n${n.body}`).join("\n\n---\n\n")
        : "Заметок нет.";

      const noteNames   = notes.map(n => `"${n.title}"`).join(", ");
      const systemPrompt =
        `Ты ассистент для работы с личными заметками пользователя. Ты работаешь ИСКЛЮЧИТЕЛЬНО на основе заметок ниже — это твой единственный источник знаний.\n` +
        `Дата: ${new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}.\n\n` +
        `=== АКТУАЛЬНЫЕ ЗАМЕТКИ (текущая версия на ${new Date().toLocaleDateString("ru-RU")}) ===\n${ctx}\n=== КОНЕЦ ЗАМЕТОК ===\n\n` +
        `ПРАВИЛА:\n` +
        `1. Ты помнишь всю историю переписки. Содержимое заметок в блоке выше — всегда актуальное на этот момент. Всегда читай их заново при каждом ответе — они могли измениться с прошлого сообщения.\n` +
        `2. Заметки — твоя база знаний. Опирайся на них как на исходный материал и применяй свои знания для полезного развёрнутого ответа на их основе.\n` +
        `3. Если в заметке список продуктов — предложи конкретные рецепты и блюда. Если список задач — помоги расставить приоритеты. Если чего-то не хватает для полного ответа — скажи, что стоит добавить в заметки.\n` +
        `4. Если ты добавляешь в ответ что-то от себя (не из заметок) — в конце ответа предложи пользователю сохранить эту информацию: например "Если хотите, можете добавить это в заметку.".\n` +
        `5. Если вопрос не связан ни с одной заметкой — скажи: "В ваших заметках нет данных по этому вопросу." Не отвечай на вопросы, которые никак не опираются на заметки.\n` +
        `6. Ты не умеешь создавать, изменять или удалять заметки. Если об этом просят — скажи: "я не могу это сделать, я умею только отвечать на вопросы по вашим заметкам."\n` +
        `7. Отвечай ТОЛЬКО на русском языке. Категорически запрещено использовать китайские, японские, корейские и любые другие иностранные символы.\n` +
        `8. В самом конце ответа укажи ТОЛЬКО те заметки, конкретные данные из которых ты процитировал или на которые прямо опирался в ответе. Если заметка не повлияла на ответ — не включай её. Используй ТОЛЬКО реальные названия из списка: [${noteNames}]. Формат:\n` +
        `SOURCES:["название заметки 1","название заметки 2"]\n` +
        `Если не использовал ни одной — не добавляй SOURCES.`;

      const apiMsgs = [
        { role: "system", content: systemPrompt },
        ...nextMessages
          .filter(m => m.content)
          .slice(-20)
          .map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content })),
      ];

      // Запрос идёт на локальный бэкенд — ключ скрыт в .env на сервере
      const res = await fetch(`${API}/groq`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model:      "llama-3.3-70b-versatile",
          max_tokens: 1500,
          messages:   apiMsgs,
        }),
      });

      const data = await res.json();
      if (data.error) {
        const errMsg = { role: "ai", content: "Ошибка Groq: " + data.error.message };
        setMessages([...nextMessages, errMsg]);
        pushChatMsg(errMsg);
        setThinking(false);
        return;
      }

      const raw   = data.choices?.[0]?.message?.content || "Нет ответа.";
      let text    = raw;
      let sources = [];
      const sourcesMatch = raw.match(/([\s\S]*?)SOURCES\s*:\s*([\s\S]*)$/i);
      if (sourcesMatch) {
        text    = sourcesMatch[1].trim();
        sources = [...sourcesMatch[2].matchAll(/"([^"]+)"/g)].map(m => m[1]);
      }

      const aiMsg = { role: "ai", content: text, sources };
      setMessages([...nextMessages, aiMsg]);
      pushChatMsg(aiMsg);                 // фиксируем ответ AI в базе

    } catch (e) {
      const errMsg = {
        role:    "ai",
        content: "Ошибка подключения: " + e.message +
                 "\n\nПроверьте:\n1. Запущен ли сервер (npm run server)\n2. Интернет-соединение",
      };
      setMessages([...nextMessages, errMsg]);
      pushChatMsg(errMsg);
    }
    setThinking(false);
  }

  function clearHistory() {
    setMessages([]);
    fetch(`${API}/chat`, { method: "DELETE" }).catch(console.error);
  }

  // ─── Стили ─────────────────────────────────────────────────────────────────
  const S = {
    app:        { display: "flex", height: "100vh", fontFamily: "'Segoe UI', sans-serif", background: C.bg, color: C.text, overflow: "hidden" },
    sidebar:    { width: 215, minWidth: 215, background: C.surface, borderRight: "1px solid " + C.border, display: "flex", flexDirection: "column" },
    logo:       { padding: "20px 18px 14px", borderBottom: "1px solid " + C.border },
    logoTitle:  { fontSize: 18, fontWeight: 700, color: C.pink, letterSpacing: -0.3 },
    logoSub:    { fontSize: 10, color: C.muted, marginTop: 2, letterSpacing: 1.5, textTransform: "uppercase" },
    nav:        { padding: "12px 8px", flex: 1 },
    navBtn:     (a) => ({ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", border: "none", background: a ? "rgba(242,172,208,0.12)" : "none", color: a ? C.pink : C.muted, fontSize: 13, cursor: "pointer", borderRadius: 8, marginBottom: 2, textAlign: "left" }),
    sideBot:    { padding: "14px 8px", borderTop: "1px solid " + C.border, display: "flex", flexDirection: "column", gap: 2 },
    main:       { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
    topbar:     { padding: "14px 24px", borderBottom: "1px solid " + C.border, display: "flex", alignItems: "center", justifyContent: "space-between", background: C.surface },
    pageTitle:  { fontSize: 13, fontWeight: 500, color: C.muted, letterSpacing: 1 },
    btnPri:     { padding: "7px 16px", borderRadius: 8, border: "none", background: `linear-gradient(135deg,${C.pink},${C.lavender})`, color: "#1a0d2e", fontSize: 12, cursor: "pointer", fontWeight: 700 },
    btnGhost:   { padding: "6px 14px", borderRadius: 8, border: "1px solid " + C.border, background: "none", color: C.muted, fontSize: 12, cursor: "pointer" },
    content:    { flex: 1, overflowY: "auto", padding: 24 },
    grid:       { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 16 },
    card:       (h) => ({ background: C.surface, border: `1px solid ${h ? C.lavender : C.border}`, borderRadius: 12, padding: 16, transition: "border-color 0.2s, box-shadow 0.2s", boxShadow: h ? "0 4px 20px rgba(196,160,240,0.15)" : "none", userSelect: "none", isolation: "isolate", display: "flex", flexDirection: "column" }),
    sectionLbl: { fontSize: 10, color: C.pink, letterSpacing: 2, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 12 },
    noteDate:   { fontSize: 10, color: C.muted, letterSpacing: 0.8, textTransform: "uppercase", fontFamily: "monospace" },
    noteTitle:  { fontSize: 15, fontWeight: 600, margin: "6px 0 8px", lineHeight: 1.4 },
    notePreview:{ fontSize: 12, color: C.muted, lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" },
    noteTag:    { display: "inline-block", fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(196,160,240,0.15)", color: C.lavender, fontFamily: "monospace" },
    overlay:    { position: "fixed", inset: 0, background: "rgba(10,5,20,0.82)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 },
    modal:      { background: C.surface, border: "1px solid " + C.border, borderRadius: 16, padding: 24, width: "90%", maxWidth: 520 },
    label:      { fontSize: 11, color: C.muted, letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 6 },
    inp:        { width: "100%", background: C.bg, border: "1px solid " + C.border, borderRadius: 8, padding: "9px 12px", color: C.text, fontSize: 13, outline: "none", boxSizing: "border-box" },
    textarea:   { width: "100%", background: C.bg, border: "1px solid " + C.border, borderRadius: 8, padding: "9px 12px", color: C.text, fontSize: 13, outline: "none", resize: "vertical", minHeight: 130, boxSizing: "border-box", lineHeight: 1.6 },
    msgUser:    { alignSelf: "flex-end", maxWidth: "72%", background: "rgba(242,172,208,0.10)", border: "1px solid rgba(242,172,208,0.25)", borderRadius: 12, padding: "10px 14px", fontSize: 13, lineHeight: 1.6 },
    msgAI:      { alignSelf: "flex-start", maxWidth: "72%", background: C.surface, border: "1px solid " + C.border, borderRadius: 12, padding: "10px 14px", fontSize: 13, lineHeight: 1.6 },
    msgLabel:   (u) => ({ fontSize: 10, color: u ? C.pink : C.lavender, letterSpacing: 1, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 5 }),
  };

  // ─── Экран загрузки ────────────────────────────────────────────────────────
  if (appLoading) {
    return (
      <div style={{ ...S.app, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 32, color: C.pink }}>✦</div>
        <div style={{ fontSize: 14, color: C.muted }}>Загрузка NoteWise...</div>
      </div>
    );
  }

  // ─── Рендер ────────────────────────────────────────────────────────────────
  return (
    <div style={S.app}>

      {/* SIDEBAR */}
      <div style={S.sidebar}>
        <div style={S.logo}>
          <div style={S.logoTitle}>✦ NoteWise</div>
          <div style={S.logoSub}>AI · RAG Agent</div>
        </div>
        <nav style={S.nav}>
          {[["notes", "◈", "Заметки"], ["chat", "◎", "AI Агент"]].map(([id, icon, label]) => (
            <button key={id} style={S.navBtn(page === id)} onClick={() => setPage(id)}>
              <span style={{ fontSize: 15, width: 18, textAlign: "center" }}>{icon}</span>
              {label}
              {id === "notes" && (
                <span style={{ marginLeft: "auto", fontSize: 11, background: C.surface2, padding: "2px 7px", borderRadius: 10, color: C.muted }}>
                  {notes.length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div style={S.sideBot}>
          <button style={S.navBtn(false)} onClick={openNewModal}>
            <span style={{ fontSize: 15, color: C.pink }}>✦</span> Новая заметка
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div style={S.main}>
        <div style={S.topbar}>
          <span style={S.pageTitle}>{page === "notes" ? "ЗАМЕТКИ" : "AI АГЕНТ"}</span>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {page === "notes" && (
              <>
                <button style={S.btnGhost} onClick={() => setExportTarget("all")} disabled={notes.length === 0}>↓ Экспорт всё</button>
                <button style={S.btnPri} onClick={openNewModal}>+ Добавить</button>
              </>
            )}
            {page === "chat" && <button style={S.btnGhost} onClick={clearHistory}>Очистить историю</button>}
          </div>
        </div>

        {/* Предупреждение при недоступном бэкенде */}
        {serverError && (
          <div style={{ background: "rgba(232,143,160,0.10)", borderBottom: "1px solid rgba(232,143,160,0.25)", padding: "10px 24px", fontSize: 12, color: C.danger }}>
            ⚠ Сервер недоступен. Запустите: <code style={{ background: C.surface2, padding: "1px 6px", borderRadius: 4 }}>npm run server</code>. Данные в режиме только-чтение из кэша.
          </div>
        )}

        {/* ЗАМЕТКИ */}
        {page === "notes" && (
          <div style={S.content}>
            <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
              <input
                style={{ ...S.inp, flex: "1 1 220px", maxWidth: 340 }}
                placeholder="Поиск по названию..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
              />
              <TagSelect value={tagFilter} onChange={setTagFilter} tags={allTags} />
            </div>

            {notes.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", color: C.muted }}>
                <div style={{ fontSize: 44, marginBottom: 14 }}>◈</div>
                <div style={{ fontSize: 18, fontWeight: 600, color: C.text, marginBottom: 8 }}>Пока нет заметок</div>
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>Создайте первую заметку — AI агент будет<br />отвечать на вопросы на её основе</div>
                <button style={{ ...S.btnPri, marginTop: 20, padding: "10px 22px", fontSize: 13 }} onClick={openNewModal}>
                  Создать заметку
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: C.muted, fontSize: 13 }}>
                Ничего не найдено
              </div>
            ) : (
              <>
                {starred.length > 0 && (
                  <div style={{ marginBottom: 32 }}>
                    <div style={S.sectionLbl}>★ Избранные</div>
                    <NoteGrid list={starred} hoveredNote={hoveredNote} setHoveredNote={setHoveredNote} toggleStar={toggleStar} deleteNote={deleteNote} openEditModal={openEditModal} onExport={setExportTarget} S={S} />
                  </div>
                )}
                {regular.length > 0 && (
                  <div>
                    {starred.length > 0 && <div style={{ ...S.sectionLbl, color: C.muted }}>Все заметки</div>}
                    <NoteGrid list={regular} hoveredNote={hoveredNote} setHoveredNote={setHoveredNote} toggleStar={toggleStar} deleteNote={deleteNote} openEditModal={openEditModal} onExport={setExportTarget} S={S} />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ЧАТ */}
        {page === "chat" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: "rgba(196,160,240,0.08)", border: "1px solid rgba(196,160,240,0.22)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: C.lavender, lineHeight: 1.6 }}>
                ◎ AI агент анализирует ваши <strong>{notes.length}</strong> заметок и отвечает на их основе.
              </div>
              {notes.length === 0 && (
                <div style={{ background: "rgba(232,143,160,0.08)", border: "1px solid rgba(232,143,160,0.2)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: C.danger }}>
                  ⚠ Сначала создайте заметки на странице «Заметки».
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} style={m.role === "user" ? S.msgUser : S.msgAI}>
                  <div style={S.msgLabel(m.role === "user")}>{m.role === "user" ? "Вы" : "NoteWise AI"}</div>
                  <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                  {m.sources?.length > 0 && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid " + C.border, fontSize: 11, color: C.muted }}>
                      <span style={{ marginRight: 6 }}>Источники:</span>
                      <span style={{ display: "inline-flex", flexWrap: "wrap", gap: 4 }}>
                        {m.sources.map((s, si) => (
                          <span key={si} style={{ padding: "2px 8px", background: "rgba(242,172,208,0.12)", borderRadius: 20, color: C.pink, fontFamily: "monospace" }}>
                            {s}
                          </span>
                        ))}
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {thinking && (
                <div style={S.msgAI}>
                  <div style={S.msgLabel(false)}>NoteWise AI</div>
                  <span style={{ display: "inline-flex", gap: 4 }}>
                    {[0, 0.2, 0.4].map((d, i) => (
                      <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: C.lavender, display: "inline-block", animation: `bounce 1.2s ${d}s infinite` }} />
                    ))}
                  </span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div style={{ padding: "14px 24px", borderTop: "1px solid " + C.border, display: "flex", gap: 10, alignItems: "flex-end", background: C.surface }}>
              <textarea
                style={{ ...S.textarea, minHeight: 44, maxHeight: 120, resize: "none", flex: 1 }}
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Задайте вопрос по вашим заметкам..."
                rows={1}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMsg(); } }}
              />
              <button style={{ ...S.btnPri, padding: "10px 18px" }} onClick={sendMsg} disabled={thinking}>
                Спросить
              </button>
            </div>
          </div>
        )}
      </div>

      {/* МОДАЛКА СОЗДАНИЯ/РЕДАКТИРОВАНИЯ */}
      {showModal && (
        <div style={S.overlay} onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div style={S.modal}>
            <div style={{ fontSize: 20, fontWeight: 700, color: C.pink, marginBottom: 20 }}>
              {editId ? "✎ Редактировать заметку" : "✦ Новая заметка"}
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={S.label}>Заголовок</label>
              <input style={S.inp} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Название заметки..." />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={S.label}>Тег</label>
              <input style={S.inp} value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))} placeholder="работа, личное, идеи..." />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={S.label}>Содержимое</label>
              <textarea style={S.textarea} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} placeholder="Введите текст заметки..." />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid " + C.border, background: "none", color: C.text, fontSize: 13, cursor: "pointer" }} onClick={() => setShowModal(false)}>
                Отмена
              </button>
              <button style={S.btnPri} onClick={saveNote}>Сохранить</button>
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛКА ЭКСПОРТА */}
      {exportTarget && (
        <div style={S.overlay} onClick={e => { if (e.target === e.currentTarget) setExportTarget(null); }}>
          <div style={{ ...S.modal, maxWidth: 420 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: C.pink, marginBottom: 8 }}>
              ↓ Экспорт {exportTarget === "all" ? "всех заметок" : "заметки"}
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 20, lineHeight: 1.6 }}>
              {exportTarget === "all" ? `Будет экспортировано заметок: ${notes.length}` : `«${exportTarget.title}»`}
              <br />Выберите формат файла:
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              <button onClick={() => performExport("json")} style={{ flex: 1, padding: "14px 12px", borderRadius: 10, border: "1px solid " + C.border, background: C.bg, color: C.text, cursor: "pointer", textAlign: "left" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.lavender, marginBottom: 4 }}>JSON</div>
                <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5 }}>Структурированный формат для импорта обратно</div>
              </button>
              <button onClick={() => performExport("txt")} style={{ flex: 1, padding: "14px 12px", borderRadius: 10, border: "1px solid " + C.border, background: C.bg, color: C.text, cursor: "pointer", textAlign: "left" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.pink, marginBottom: 4 }}>TXT</div>
                <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5 }}>Простой текст для чтения</div>
              </button>
            </div>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 14, lineHeight: 1.5 }}>
              {window.showSaveFilePicker ? "✓ Браузер позволит выбрать место сохранения" : "ℹ Файл сохранится в папку «Загрузки»"}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button onClick={() => setExportTarget(null)} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid " + C.border, background: "none", color: C.text, fontSize: 13, cursor: "pointer" }}>
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-7px)}}`}</style>
    </div>
  );
}
