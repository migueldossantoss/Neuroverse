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
