CREATE TABLE IF NOT EXISTS notes (
  id        BIGINT PRIMARY KEY,
  title     TEXT    NOT NULL,
  body      TEXT    NOT NULL,
  tag       TEXT    NOT NULL DEFAULT 'общее',
  date      TEXT    NOT NULL,
  starred   BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS chat (
  id        SERIAL PRIMARY KEY,
  role      TEXT NOT NULL,
  content   TEXT NOT NULL,
  sources   TEXT[] NOT NULL DEFAULT '{}'
);
