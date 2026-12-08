-- ShipChamber license + admin schema (Cloudflare D1).
-- Mirrors the production database `shipchamber-licenses`.
-- Apply with: wrangler d1 execute shipchamber-licenses --remote --file schema.sql

CREATE TABLE IF NOT EXISTS licenses (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  email TEXT,
  customer_id TEXT,
  payment_id TEXT UNIQUE,
  checkout_id TEXT,
  product_id TEXT,
  status TEXT NOT NULL DEFAULT 'active', -- active | revoked
  created_at INTEGER NOT NULL,
  revoked_at INTEGER,
  tier TEXT NOT NULL DEFAULT 'lifetime', -- free | lifetime | admin
  max_installs INTEGER,
  expires_at INTEGER,
  note TEXT,
  updated_at INTEGER,
  amount_cents INTEGER,
  currency TEXT
);

CREATE TABLE IF NOT EXISTS activations (
  license_id TEXT NOT NULL,
  install_id TEXT NOT NULL,
  activated_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  app_version TEXT,
  platform TEXT,
  PRIMARY KEY (license_id, install_id),
  FOREIGN KEY (license_id) REFERENCES licenses(id)
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_ip TEXT
);

CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  at INTEGER NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  license_id TEXT,
  detail TEXT
);

CREATE TABLE IF NOT EXISTS email_log (
  id TEXT PRIMARY KEY,
  at INTEGER NOT NULL,
  to_email TEXT NOT NULL,
  kind TEXT NOT NULL,
  license_id TEXT,
  provider_id TEXT,
  ok INTEGER NOT NULL,
  error TEXT
);

CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  received_at INTEGER NOT NULL,
  payload TEXT
);

CREATE INDEX IF NOT EXISTS idx_licenses_payment ON licenses(payment_id);
CREATE INDEX IF NOT EXISTS idx_licenses_email ON licenses(email);
CREATE INDEX IF NOT EXISTS idx_audit_at ON audit_log(at);
CREATE INDEX IF NOT EXISTS idx_audit_license ON audit_log(license_id);
CREATE INDEX IF NOT EXISTS idx_email_at ON email_log(at);