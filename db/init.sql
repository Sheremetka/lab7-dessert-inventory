CREATE TABLE IF NOT EXISTS desserts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL CHECK (char_length(trim(name)) > 0),
  description TEXT NOT NULL DEFAULT '',
  photo_filename VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);