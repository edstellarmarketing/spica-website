-- Up Migration
-- Product usage analytics (tracker row "Usage analytics inside the app").
-- First-party only: no cookies, no IP address, no browser fingerprint. Each
-- row is one screen opened or one feature used by a signed-in person; rows go
-- when the person's account is deleted and after 13 months in any case.
CREATE TABLE usage_events (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tenant_id uuid REFERENCES tenants(id) ON DELETE SET NULL,
  role text NOT NULL,
  event text NOT NULL,
  path text,
  lang text,
  device text
);
CREATE INDEX usage_events_created_idx ON usage_events (created_at);
CREATE INDEX usage_events_event_idx ON usage_events (event, created_at);

-- Down Migration
DROP TABLE usage_events;
