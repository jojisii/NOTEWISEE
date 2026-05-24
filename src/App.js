import { useState, useEffect, useRef } from "react";

const API = "http://localhost:3001/api";
const STORAGE_KEY = "notewise_notes";

// Палитра
const T = {
  bg:           "#FDF5F7",   
  bgSubtle:     "#F8ECF0",
  surface:      "#FFFFFF",
  surfaceAlt:   "#FDF5F7",
  text:         "#1E1A2E",
  text2:        "#5C5470",
  text3:        "#9E93B0",
  border:       "#EAE0EF",
  borderStrong: "#D5C8E0",
  accent:       "#7C5CBF",   
  accentHover:  "#6748A8",
  accentSoft:   "#EFE8FA",   
  accentInk:    "#3D2270",   
  danger:       "#C0392B",
  gold:         "#7C5CBF",
  tagPeach:     ["#EFE8FA", "#3D2270"],
  tagButter:    ["#FBF0FF", "#6B2D8B"],
  tagSage:      ["#E8F0FA", "#1E4D80"],
  tagBlue:      ["#E8F5F0", "#1A5C40"],
  tagRose:      ["#FAE8F0", "#7A2248"],
};

// Цветочек
function FlowerIcon({ size = 32 }) {
  const petalColor  = "#C4B0E8";  // 
  const centerColor = "#F2A7BC";  // 
  const angles = [0, 72, 144, 216, 288];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: "block", flexShrink: 0 }}>
      {angles.map((a, i) => {
        const rad = (a - 18) * Math.PI / 180;
        const cx  = 50 + 22 * Math.sin(rad);
        const cy  = 50 - 22 * Math.cos(rad);
        return <ellipse key={i} cx={cx} cy={cy} rx="16" ry="22"
                  transform={`rotate(${a}, ${cx}, ${cy})`}
                  fill={petalColor} />;
      })}
      <circle cx="50" cy="50" r="16" fill={centerColor} />
    </svg>
  );
}

// Скрепка 
function ClipIcon({ size = 16, color = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
         style={{ display: "block", flexShrink: 0 }}>
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66L9.41 17.41a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

// Иконки 
function Icon({ name, size = 18, color = "currentColor", strokeWidth = 1.7 }) {
  const paths = {
    diamond:   "M12 2L22 12 12 22 2 12z",
    circle:    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    plus:      "M12 5v14 M5 12h14",
    search:    "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3",
    download:  "M12 3v12 M7 10l5 5 5-5 M5 21h14",
    star:      "M12 3 L14.5 9 L21 9.8 L16 14.2 L17.5 21 L12 17.5 L6.5 21 L8 14.2 L3 9.8 L9.5 9 Z",
    starFill:  "M12 3 L14.5 9 L21 9.8 L16 14.2 L17.5 21 L12 17.5 L6.5 21 L8 14.2 L3 9.8 L9.5 9 Z",
    arrowDown: "M12 5v14 M6 13l6 6 6-6",
    x:         "M18 6 L6 18 M6 6 l12 12",
    edit:      "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.1 2.1 0 0 1 3 3 L12 15 L8 16 L9 12 z",
    send:      "M22 2 L11 13 M22 2 L15 22 L11 13 L2 9 z",
    chevDown:  "M6 9 L12 15 L18 9",
    trash:     "M3 6h18 M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M5 6l1 14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-14",
    tag:       "M3 12V3h9l9 9-9 9z M7.5 7.5h.01",
    file:      "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6",
  };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth={strokeWidth}
         strokeLinecap="round" strokeLinejoin="round"
         style={{ display: "block", flexShrink: 0 }}>
      <path d={paths[name] || paths.star} />
    </svg>
  );
}

// Логотип 
function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <FlowerIcon size={34} />
      <span style={{ fontSize: 18, fontWeight: 700, color: T.text, letterSpacing: "-.01em", lineHeight: 1 }}>
        NoteWise
      </span>
    </div>
  );
}

// Тег-чип 
function TagChip({ children, palette }) {
  const p = palette || T.tagPeach;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      background: p[0], color: p[1],
      fontSize: 12, fontWeight: 800, lineHeight: 1,
      padding: "5px 10px", borderRadius: 999,
    }}>{children}</span>
  );
}

const TAG_PALETTES = [T.tagPeach, T.tagButter, T.tagSage, T.tagBlue, T.tagRose];
function tagPalette(tag) {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) & 0xffff;
  return TAG_PALETTES[h % TAG_PALETTES.length];
}

// Кнопки 
function PrimaryBtn({ children, icon, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      display: "inline-flex", alignItems: "center", gap: 8,
      background: disabled ? T.borderStrong : T.accent, color: "#FFFFFF",
      border: "none", borderRadius: 12, padding: "11px 18px",
      fontSize: 14, fontWeight: 800, letterSpacing: "-.005em",
      cursor: disabled ? "default" : "pointer",
    }}>
      {icon && <Icon name={icon} size={16} color="#FFFFFF" />}
      {children}
    </button>
  );
}

function SecondaryBtn({ children, icon, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      display: "inline-flex", alignItems: "center", gap: 8,
      background: T.surface, color: T.text,
      border: `1.2px solid ${T.border}`, borderRadius: 12, padding: "10px 16px",
      fontSize: 13, fontWeight: 700, cursor: disabled ? "default" : "pointer",
    }}>
      {icon && <Icon name={icon} size={15} color={T.text2} />}
      {children}
    </button>
  );
}

// Дропдаун тегов 
function TagSelect({ value, onChange, tags }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const options = [{ value: "all", label: "Все теги" }, ...tags.map(t => ({ value: t, label: t }))];
  const current = options.find(o => o.value === value)?.label || "Все теги";

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display: "flex", alignItems: "center", gap: 10, width: "100%",
        background: T.surface, border: `1.2px solid ${T.border}`,
        borderRadius: 12, padding: "12px 16px",
        fontSize: 14, color: T.text, fontWeight: 600, cursor: "pointer",
        textAlign: "left",
      }}>
        <Icon name="tag" size={15} color={T.text3} />
        <span style={{ flex: 1 }}>{current}</span>
        <Icon name="chevDown" size={15} color={T.text3} />
      </button>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
          background: T.surface, border: `1.2px solid ${T.border}`,
          borderRadius: 12, zIndex: 50, overflow: "hidden",
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        }}>
          {options.map(o => (
            <div key={o.value} onClick={() => { onChange(o.value); setOpen(false); }}
              style={{
                padding: "10px 16px", cursor: "pointer", fontSize: 14, fontWeight: 600,
                color: o.value === value ? T.accentInk : T.text,
                background: o.value === value ? T.accentSoft : "transparent",
              }}
              onMouseEnter={e => e.currentTarget.style.background = o.value === value ? T.accentSoft : T.bgSubtle}
              onMouseLeave={e => e.currentTarget.style.background = o.value === value ? T.accentSoft : "transparent"}
            >
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Утилиты 
function formatDate(ts) {
  return new Date(ts).toLocaleDateString("ru-RU");
}

function noteToTxt(n) {
  return `${n.title}\n${"=".repeat(Math.max(n.title.length, 3))}\nДата: ${n.date}\nТег:  ${n.tag}\n${n.starred ? "★ Избранная\n" : ""}\n${n.body}\n`;
}

function notesToTxt(list) {
  return list.map(noteToTxt).join("\n\n---\n\n");
}

async function downloadFile(filename, content, mime) {
  if (window.showSaveFilePicker) {
    try {
      const ext = filename.split(".").pop();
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

// Карточка заметки 
function NoteCard({ note, onStar, onDelete, onEdit, onExport }) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: T.surface,
        border: `1.2px solid ${hovered ? T.accent : T.border}`,
        borderRadius: 14, padding: 18,
        display: "flex", flexDirection: "column", gap: 12,
        transition: "border-color 0.15s",
        boxShadow: hovered ? "0 4px 20px rgba(232,154,120,0.12)" : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => onStar(note.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}>
            <svg viewBox="0 0 24 24" width={16} height={16}
                 fill={note.starred ? "#F5C518" : "none"}
                 stroke={note.starred ? "#F5C518" : T.text3}
                 strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                 style={{ display: "block" }}>
              <path d="M12 3 L14.5 9 L21 9.8 L16 14.2 L17.5 21 L12 17.5 L6.5 21 L8 14.2 L3 9.8 L9.5 9 Z" />
            </svg>
          </button>
          <span style={{ fontSize: 12, color: T.text3, fontWeight: 500, letterSpacing: ".01em" }}>
            {note.date}
          </span>
        </div>
        <div style={{ display: "flex", gap: 2, color: T.text3 }}>
          <button onClick={() => onExport(note)} title="Скачать" style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "inherit", display: "flex" }}>
            <Icon name="arrowDown" size={15} />
          </button>
          <button onClick={() => onDelete(note.id)} title="Удалить" style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "inherit", display: "flex" }}>
            <Icon name="x" size={15} />
          </button>
        </div>
      </div>

      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text, lineHeight: 1.35, userSelect: "text" }}>
        {note.title}
      </h3>

      <p style={{
        margin: 0, fontSize: 13, color: T.text2, lineHeight: 1.55, flex: 1, userSelect: "text",
        display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden",
      }}>
        {note.body}
      </p>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: 1, minWidth: 0 }}>
          <TagChip palette={tagPalette(note.tag)}>{note.tag}</TagChip>
        </div>
        <button onClick={() => onEdit(note)} style={{
          display: "inline-flex", alignItems: "center", gap: 5,
          background: T.accentSoft, color: T.accentInk,
          border: "none", borderRadius: 999,
          padding: "6px 12px", fontSize: 12, fontWeight: 800,
          cursor: "pointer", flexShrink: 0,
        }}>
          <Icon name="edit" size={12} color={T.accentInk} />
          изменить
        </button>
      </div>
    </article>
  );
}

// ─── Поле формы ──────────────────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div>
      <label style={{
        display: "block", fontSize: 10, fontWeight: 800, color: T.text3,
        letterSpacing: ".2em", textTransform: "uppercase", marginBottom: 8,
      }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "12px 14px",
  border: `1.2px solid ${T.border}`, borderRadius: 10,
  fontSize: 14, color: T.text, outline: "none",
  background: T.surfaceAlt, fontWeight: 500, boxSizing: "border-box",
};

// Главный компонент 
export default function App() {
  const [page, setPage]             = useState("notes");
  const [notes, setNotes]           = useState([]);
  const [messages, setMessages]     = useState([]);
  const [showModal, setShowModal]   = useState(false);
  const [form, setForm]             = useState({ title: "", tag: "", body: "" });
  const [input, setInput]           = useState("");
  const [thinking, setThinking]     = useState(false);
  const [editId, setEditId]         = useState(null);
  const [searchText, setSearchText] = useState("");
  const [tagFilter, setTagFilter]   = useState("all");
  const [exportTarget, setExportTarget] = useState(null);
  const [appLoading, setAppLoading] = useState(true);
  const [serverError, setServerError] = useState(false);
  const chatEndRef = useRef(null);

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

  function syncPost(note) {
    fetch(`${API}/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(note) }).catch(console.error);
  }
  function syncPut(note) {
    fetch(`${API}/notes/${note.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(note) }).catch(console.error);
  }
  function syncDelete(id) {
    fetch(`${API}/notes/${id}`, { method: "DELETE" }).catch(console.error);
  }
  function pushChatMsg(msg) {
    fetch(`${API}/chat/message`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(msg) }).catch(console.error);
  }

  function saveNote() {
    if (!form.title.trim() || !form.body.trim()) return;
    if (editId) {
      setNotes(prev => {
        const updated = prev.map(n => n.id === editId ? { ...n, title: form.title.trim(), body: form.body.trim(), tag: form.tag.trim() || "общее" } : n);
        syncPut(updated.find(n => n.id === editId));
        return updated;
      });
    } else {
      const note = { id: Date.now(), title: form.title.trim(), body: form.body.trim(), tag: form.tag.trim() || "общее", date: formatDate(Date.now()), starred: false };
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
      const next = prev.map(n => n.id === id ? { ...n, starred: !n.starred } : n);
      syncPut(next.find(n => n.id === id));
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

  async function performExport(format) {
    const target = exportTarget;
    setExportTarget(null);
    if (!target) return;
    const stamp = new Date().toISOString().slice(0, 10);
    if (target === "all") {
      if (format === "json") await downloadFile(`notewise-${stamp}.json`, JSON.stringify(notes, null, 2), "application/json");
      else await downloadFile(`notewise-${stamp}.txt`, notesToTxt(notes), "text/plain");
    } else {
      const safe = (target.title || "note").replace(/[\\/:*?"<>|]/g, "_").slice(0, 60);
      if (format === "json") await downloadFile(`${safe}.json`, JSON.stringify(target, null, 2), "application/json");
      else await downloadFile(`${safe}.txt`, noteToTxt(target), "text/plain");
    }
  }

  const allTags  = [...new Set(notes.map(n => n.tag).filter(Boolean))].sort();
  const filtered = notes.filter(n =>
    (!searchText || n.title.toLowerCase().includes(searchText.toLowerCase())) &&
    (tagFilter === "all" || n.tag === tagFilter)
  );
  const starred = filtered.filter(n => n.starred);
  const regular = filtered.filter(n => !n.starred);

  async function sendMsg() {
    if (thinking || !input.trim()) return;
    const q = input.trim();
    setInput("");
    const userMsg      = { role: "user", content: q };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    pushChatMsg(userMsg);
    setThinking(true);

    try {
      const ctx = notes.length > 0
        ? notes.map((n, i) => `[Заметка ${i + 1}: "${n.title}" (тег: ${n.tag})]\n${n.body}`).join("\n\n---\n\n")
        : "Заметок нет.";

      const noteNames = notes.map(n => `"${n.title}"`).join(", ");
      const systemPrompt =
        `Ты ассистент для работы с личными заметками пользователя. Ты работаешь ИСКЛЮЧИТЕЛЬНО на основе заметок ниже — это твой единственный источник знаний.\n` +
        `Дата: ${new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}.\n\n` +
        `=== АКТУАЛЬНЫЕ ЗАМЕТКИ ===\n${ctx}\n=== КОНЕЦ ЗАМЕТОК ===\n\n` +
        `ПРАВИЛА:\n` +
        `1. Ты помнишь всю историю переписки. Содержимое заметок — всегда актуальное на этот момент.\n` +
        `2. Если в заметке список продуктов — предложи конкретные рецепты. Если список задач — помоги расставить приоритеты.\n` +
        `3. Если добавляешь что-то от себя — предложи сохранить это в заметку.\n` +
        `4. Если вопрос не связан ни с одной заметкой — скажи: "В ваших заметках нет данных по этому вопросу."\n` +
        `5. Ты не умеешь создавать, изменять или удалять заметки.\n` +
        `6. Отвечай ТОЛЬКО на русском языке.\n` +
        `7. В конце ответа укажи только те заметки, на которые прямо опирался. Формат:\n` +
        `SOURCES:["название заметки 1","название заметки 2"]\n` +
        `Если не использовал ни одной — не добавляй SOURCES.\n` +
        `Доступные заметки: [${noteNames}]`;

      const apiMsgs = [
        { role: "system", content: systemPrompt },
        ...nextMessages.filter(m => m.content).slice(-20).map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content })),
      ];

      const res  = await fetch(`${API}/groq`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "llama-3.3-70b-versatile", max_tokens: 1500, messages: apiMsgs }) });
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
      const m     = raw.match(/([\s\S]*?)\n?\w+\s*:\s*\[("[^"]*"(?:\s*,\s*"[^"]*")*)\]\s*$/i);
      if (m) { text = m[1].trim(); sources = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]); }

      const aiMsg = { role: "ai", content: text, sources };
      setMessages([...nextMessages, aiMsg]);
      pushChatMsg(aiMsg);
    } catch (e) {
      const errMsg = { role: "ai", content: "Ошибка подключения: " + e.message + "\n\nПроверьте:\n1. Запущен ли сервер (npm run server)\n2. Интернет-соединение" };
      setMessages([...nextMessages, errMsg]);
      pushChatMsg(errMsg);
    }
    setThinking(false);
  }

  function clearHistory() {
    setMessages([]);
    fetch(`${API}/chat`, { method: "DELETE" }).catch(console.error);
  }

  // Загрузка 
  if (appLoading) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16, background: T.bg }}>
        <FlowerIcon size={40} />
        <div style={{ fontSize: 14, color: T.text3, fontWeight: 500 }}>Загрузка NoteWise...</div>
      </div>
    );
  }

  // Рендер
  return (
    <div style={{ display: "flex", height: "100vh", background: T.bg, overflow: "hidden" }}>

      {/* SIDEBAR */}
      <aside style={{ width: 248, background: T.surface, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", padding: "24px 16px", flexShrink: 0 }}>
        <div style={{ padding: "4px 8px 28px" }}><Logo /></div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {[
            { id: "notes", label: "Заметки",  useClip: true },
            { id: "chat",  label: "AI Агент", icon: "circle" },
          ].map(({ id, label, icon, useClip }) => {
            const on = page === id;
            return (
              <button key={id} onClick={() => setPage(id)} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "11px 12px", borderRadius: 10, border: "none",
                background: on ? T.accentSoft : "transparent",
                color: on ? T.accentInk : T.text2,
                fontSize: 14, fontWeight: on ? 700 : 500, cursor: "pointer",
                textAlign: "left",
              }}>
                {useClip
                  ? <ClipIcon size={16} color={on ? T.accent : T.text2} />
                  : <Icon name={icon} size={16} color={on ? T.accent : T.text2} />
                }
                <span style={{ flex: 1 }}>{label}</span>
                {id === "notes" && (
                  <span style={{ fontSize: 11, fontWeight: 600, background: on ? "#FFFFFF" : T.bg, color: on ? T.accentInk : T.text3, padding: "3px 8px", borderRadius: 999 }}>
                    {notes.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div style={{ flex: 1 }} />

        <div style={{ padding: "10px 12px", marginBottom: 8, fontSize: 11, color: T.text3, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: serverError ? "#C0392B" : T.accent }} />
          {serverError ? "Сервер недоступен" : `${notes.length} заметок`}
        </div>

        <button onClick={openNewModal} style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "12px 14px", background: "transparent",
          border: `1.2px dashed ${T.borderStrong}`, borderRadius: 12,
          fontSize: 13, fontWeight: 700, color: T.text2, cursor: "pointer", textAlign: "left",
        }}>
          <Icon name="plus" size={16} color={T.accent} />
          Новая заметка
        </button>
      </aside>

      {/* MAIN */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* HEADER */}
        <header style={{ padding: "22px 32px 18px", display: "flex", alignItems: "center", gap: 16, borderBottom: `1px solid ${T.border}`, background: T.surface }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: T.text, letterSpacing: "-.01em" }}>
              {page === "notes" ? "Заметки" : "AI Агент"}
            </h1>
          </div>
          {page === "notes" && (
            <>
              <SecondaryBtn icon="download" onClick={() => setExportTarget("all")} disabled={notes.length === 0}>Экспорт всё</SecondaryBtn>
              <PrimaryBtn icon="plus" onClick={openNewModal}>Добавить</PrimaryBtn>
            </>
          )}
          {page === "chat" && (
            <SecondaryBtn icon="trash" onClick={clearHistory}>Очистить историю</SecondaryBtn>
          )}
        </header>

        {/* SERVER ERROR BANNER */}
        {serverError && (
          <div style={{ background: "#FEF3F2", borderBottom: `1px solid #FECDC9`, padding: "10px 32px", fontSize: 12, color: "#C0392B", fontWeight: 600 }}>
            ⚠ Сервер недоступен. Запустите: <code style={{ background: "#FEE4E2", padding: "1px 6px", borderRadius: 4 }}>npm run server</code>
          </div>
        )}

        {/* ─── ЗАМЕТКИ ─────────────────────────────────────────────────────── */}
        {page === "notes" && (
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "20px 32px 0", display: "grid", gridTemplateColumns: "1fr 280px", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: T.surface, border: `1.2px solid ${T.border}`, borderRadius: 12, padding: "12px 16px" }}>
                <Icon name="search" size={16} color={T.text3} />
                <input
                  placeholder="Поиск по названию..."
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  style={{ border: "none", outline: "none", flex: 1, fontSize: 14, color: T.text, background: "transparent", fontWeight: 500 }}
                />
              </div>
              <TagSelect value={tagFilter} onChange={setTagFilter} tags={allTags} />
            </div>

            <div style={{ flex: 1, padding: "20px 32px 28px" }}>
              {notes.length === 0 ? (
                /* EMPTY STATE */
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 0" }}>
                  <div style={{ textAlign: "center", maxWidth: 440 }}>
                    <div style={{ width: 120, height: 120, margin: "0 auto 24px", background: T.accentSoft, border: `1.5px solid ${T.borderStrong}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                      <FlowerIcon size={56} />
                      <span style={{ position: "absolute", top: -10, right: -10, width: 22, height: 22, background: T.surface, border: `1.5px solid ${T.borderStrong}`, transform: "rotate(45deg)", borderRadius: 4 }} />
                      <span style={{ position: "absolute", bottom: -8, left: -8, width: 16, height: 16, background: T.accent, transform: "rotate(45deg)", borderRadius: 3 }} />
                    </div>
                    <h2 style={{ margin: "0 0 10px", fontSize: 22, fontWeight: 700, color: T.text }}>Пока ни одной заметки</h2>
                    <p style={{ margin: "0 0 24px", fontSize: 14, color: T.text2, lineHeight: 1.6 }}>
                      Создайте первую — и AI-агент начнёт искать в ней ответы на ваши вопросы.
                    </p>
                    <PrimaryBtn icon="plus" onClick={openNewModal}>Создать первую заметку</PrimaryBtn>
                    <div style={{ marginTop: 32, padding: "16px 20px", background: T.surface, border: `1.2px dashed ${T.borderStrong}`, borderRadius: 14, textAlign: "left" }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 10 }}>С чего начать</div>
                      {["Конспект сегодняшней лекции", "Идеи на потом", "Список покупок или дел", "Цитаты из книги, которую читаете"].map((s, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: T.text2, fontWeight: 600, marginBottom: i < 3 ? 8 : 0 }}>
                          <Icon name="plus" size={13} color={T.accent} />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : filtered.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: T.text3, fontSize: 14, fontWeight: 600 }}>Ничего не найдено</div>
              ) : (
                <>
                  {starred.length > 0 && (
                    <div style={{ marginBottom: 28 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: T.accent, letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                        <svg viewBox="0 0 24 24" width={13} height={13} fill="#F5C518" stroke="#F5C518" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 L14.5 9 L21 9.8 L16 14.2 L17.5 21 L12 17.5 L6.5 21 L8 14.2 L3 9.8 L9.5 9 Z" /></svg>
                        Избранные
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
                        {starred.map(n => <NoteCard key={n.id} note={n} onStar={toggleStar} onDelete={deleteNote} onEdit={openEditModal} onExport={setExportTarget} />)}
                      </div>
                    </div>
                  )}
                  {regular.length > 0 && (
                    <div>
                      {starred.length > 0 && <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 14 }}>Все заметки</div>}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
                        {regular.map(n => <NoteCard key={n.id} note={n} onStar={toggleStar} onDelete={deleteNote} onEdit={openEditModal} onExport={setExportTarget} />)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ─── ЧАТ ─────────────────────────────────────────────────────────── */}
        {page === "chat" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ flex: 1, overflowY: "auto", padding: "22px 32px 16px", display: "flex", flexDirection: "column", gap: 0 }}>

              {/* Info banner */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1.2px solid ${T.border}`, borderRadius: 12, padding: "14px 18px", marginBottom: 22 }}>
                <Icon name="circle" size={18} color={T.accent} />
                <div style={{ fontSize: 13, color: T.text2, fontWeight: 600 }}>
                  AI агент анализирует ваши <b style={{ color: T.text, fontWeight: 800 }}>{notes.length}</b> заметок и отвечает на их основе.
                </div>
              </div>

              {notes.length === 0 && (
                <div style={{ background: "#FEF3F2", border: "1px solid #FECDC9", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#C0392B", fontWeight: 600, marginBottom: 16 }}>
                  ⚠ Сначала создайте заметки на странице «Заметки».
                </div>
              )}

              {messages.map((m, i) => (
                m.role === "user" ? (
                  <div key={i} style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
                    <div style={{ maxWidth: 560 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: ".12em", textAlign: "right", marginBottom: 6, textTransform: "uppercase" }}>Вы</div>
                      <div style={{ background: T.accentSoft, color: T.text, padding: "14px 18px", borderRadius: "14px 14px 4px 14px", fontSize: 14, lineHeight: 1.5, fontWeight: 600, whiteSpace: "pre-wrap" }}>
                        {m.content}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={i} style={{ display: "flex", justifyContent: "flex-start", marginBottom: 20 }}>
                    <div style={{ maxWidth: 680, width: "100%" }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: ".08em", marginBottom: 6, display: "flex", alignItems: "center", gap: 6, textTransform: "uppercase" }}>
                        <FlowerIcon size={14} />
                        NoteWise AI
                      </div>
                      <div style={{ background: T.surface, border: `1.2px solid ${T.border}`, padding: "16px 20px", borderRadius: "4px 14px 14px 14px", fontSize: 14, lineHeight: 1.6, color: T.text, whiteSpace: "pre-wrap" }}>
                        {m.content}
                        {m.sources?.length > 0 && (
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.border}` }}>
                            <span style={{ fontSize: 11, color: T.text3, fontWeight: 500, padding: "6px 0" }}>Источники:</span>
                            {m.sources.map((s, si) => (
                              <span key={si} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: T.surface, border: `1.2px solid ${T.border}`, borderRadius: 999, padding: "5px 11px", fontSize: 12, fontWeight: 700, color: T.text }}>
                                <Icon name="file" size={12} color={T.text3} />
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              ))}

              {thinking && (
                <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 20 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: ".08em", marginBottom: 6, display: "flex", alignItems: "center", gap: 6, textTransform: "uppercase" }}>
                      <FlowerIcon size={14} />
                      NoteWise AI
                    </div>
                    <div style={{ background: T.surface, border: `1.2px solid ${T.border}`, padding: "16px 20px", borderRadius: "4px 14px 14px 14px", display: "inline-flex", gap: 5 }}>
                      {[0, 0.2, 0.4].map((d, i) => (
                        <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: T.accent, display: "inline-block", animation: `bounce 1.2s ${d}s infinite` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Composer */}
            <div style={{ padding: "14px 32px 24px", borderTop: `1px solid ${T.border}`, background: T.bg }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1.2px solid ${T.border}`, borderRadius: 14, padding: "6px 6px 6px 18px" }}>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMsg(); } }}
                  placeholder="Задайте вопрос по вашим заметкам..."
                  rows={1}
                  style={{ border: "none", outline: "none", flex: 1, fontSize: 14, color: T.text, background: "transparent", padding: "12px 0", fontWeight: 500, resize: "none", maxHeight: 120 }}
                />
                <button onClick={sendMsg} disabled={thinking} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: thinking ? T.borderStrong : T.accent, color: "#FFFFFF", border: "none", borderRadius: 10, padding: "11px 20px", fontSize: 14, fontWeight: 800, cursor: thinking ? "default" : "pointer" }}>
                  Спросить
                  <Icon name="send" size={15} color="#FFFFFF" />
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, padding: "0 4px" }}>
                <span style={{ fontSize: 11, color: T.text3, fontWeight: 500, letterSpacing: ".04em" }}>
                  Enter — отправить &nbsp;·&nbsp; Shift + Enter — новая строка
                </span>
                <span style={{ fontSize: 11, color: T.text3, fontWeight: 600 }}>Ответы основаны только на ваших заметках</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─── МОДАЛКА СОЗДАНИЯ/РЕДАКТИРОВАНИЯ ─────────────────────────────── */}
      {showModal && (
        <div onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}
          style={{ position: "fixed", inset: 0, background: "rgba(42,37,32,.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ width: 560, background: T.surface, border: `1.2px solid ${T.border}`, borderRadius: 18, boxShadow: "0 30px 60px -20px rgba(74,50,30,.25)", padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {editId ? <Icon name="edit" size={18} color={T.accent} strokeWidth={1.8} /> : <FlowerIcon size={24} />}
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: T.text }}>
                  {editId ? "Редактировать заметку" : "Новая заметка"}
                </h2>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: T.text3, display: "flex" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Field label="Заголовок">
                <input style={inputStyle} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Название заметки..." />
              </Field>
              <Field label="Тег">
                <input style={inputStyle} value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))} placeholder="работа, личное, идеи..." />
              </Field>
              <Field label="Содержимое">
                <textarea style={{ ...inputStyle, minHeight: 180, resize: "vertical", lineHeight: 1.55 }} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} placeholder="Введите текст заметки..." />
              </Field>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
              <SecondaryBtn onClick={() => setShowModal(false)}>Отмена</SecondaryBtn>
              <PrimaryBtn onClick={saveNote}>Сохранить</PrimaryBtn>
            </div>
          </div>
        </div>
      )}

      {/* ─── МОДАЛКА ЭКСПОРТА ─────────────────────────────────────────────── */}
      {exportTarget && (
        <div onClick={e => { if (e.target === e.currentTarget) setExportTarget(null); }}
          style={{ position: "fixed", inset: 0, background: "rgba(42,37,32,.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ width: 420, background: T.surface, border: `1.2px solid ${T.border}`, borderRadius: 18, boxShadow: "0 30px 60px -20px rgba(74,50,30,.25)", padding: 28 }}>
            <h2 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 800, color: T.text }}>
              Экспорт {exportTarget === "all" ? "всех заметок" : "заметки"}
            </h2>
            <p style={{ margin: "0 0 20px", fontSize: 13, color: T.text2, lineHeight: 1.6 }}>
              {exportTarget === "all" ? `Будет экспортировано: ${notes.length} заметок` : `«${exportTarget.title}»`}
              <br />Выберите формат:
            </p>
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              {[["json", "JSON", "Структурированный формат", T.accentInk], ["txt", "TXT", "Простой текст для чтения", T.text2]].map(([fmt, name, desc, col]) => (
                <button key={fmt} onClick={() => performExport(fmt)} style={{ flex: 1, padding: "14px 12px", borderRadius: 12, border: `1.2px solid ${T.border}`, background: T.bg, cursor: "pointer", textAlign: "left" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: col, marginBottom: 4 }}>{name}</div>
                  <div style={{ fontSize: 11, color: T.text3, lineHeight: 1.5 }}>{desc}</div>
                </button>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <SecondaryBtn onClick={() => setExportTarget(null)}>Отмена</SecondaryBtn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
