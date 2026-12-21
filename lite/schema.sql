CREATE TABLE users (
  name text PRIMARY KEY,
  role text NOT NULL CHECK (role IN ('owner','viewer')),
  password_hash text NOT NULL
);
CREATE TABLE attempts (
  id uuid PRIMARY KEY,
  student text NOT NULL REFERENCES users(name),
  problem text NOT NULL,
  state text NOT NULL CHECK (state IN ('running','paused','verifying','completed','abandoned')),
  revision integer NOT NULL DEFAULT 1,
  data jsonb NOT NULL DEFAULT '{}',
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE UNIQUE INDEX one_open ON attempts(student)
  WHERE state IN ('running','paused','verifying');
CREATE TABLE receipts (
  student text REFERENCES users(name),
  command_id uuid,
  response jsonb NOT NULL,
  PRIMARY KEY (student,command_id)
);
CREATE TABLE outbox (
  id uuid PRIMARY KEY,
  payload jsonb NOT NULL,
  published_at timestamptz
);
