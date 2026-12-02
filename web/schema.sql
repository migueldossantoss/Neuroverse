CREATE TABLE IF NOT EXISTS accounts (
 id uuid PRIMARY KEY, google_sub text UNIQUE NOT NULL, email text NOT NULL, name text NOT NULL,
 consent_at timestamptz, payload text, revision integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash text PRIMARY KEY, account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS private_diaries (
 account_id uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
 envelope jsonb NOT NULL, revision integer NOT NULL DEFAULT 1 CHECK (revision > 0)
);

CREATE TABLE IF NOT EXISTS personal_profiles (
 account_id uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
 payload text NOT NULL,
 revision integer NOT NULL DEFAULT 1 CHECK (revision > 0)
);

CREATE TABLE IF NOT EXISTS personal_brains (
 account_id uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
 payload text NOT NULL,
 revision integer NOT NULL DEFAULT 1 CHECK (revision > 0)
);

CREATE TABLE IF NOT EXISTS academic_records (
 account_id uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
 payload text NOT NULL,
 revision integer NOT NULL DEFAULT 1 CHECK (revision > 0)
);

CREATE TABLE IF NOT EXISTS personal_agendas (
 account_id uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
 payload text NOT NULL,
 revision integer NOT NULL DEFAULT 1 CHECK (revision > 0)
);
