CREATE TABLE mail_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  direction TEXT NOT NULL CHECK (direction IN ('received', 'sent')),
  origin TEXT NOT NULL CHECK (origin IN ('email', 'contact_form', 'admin')),
  correspondent_name TEXT,
  correspondent_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  message_id TEXT,
  is_partial INTEGER NOT NULL DEFAULT 0 CHECK (is_partial IN (0, 1)),
  created_at INTEGER NOT NULL,
  read_at INTEGER,
  CHECK ((direction = 'sent') = (origin = 'admin'))
);

CREATE INDEX mail_messages_by_correspondent ON mail_messages (correspondent_email, id);
