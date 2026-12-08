CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TABLE IF NOT EXISTS payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id text NOT NULL UNIQUE,
  stellar_account text NOT NULL,
  country_code text NOT NULL,
  fiat_currency text NOT NULL,
  source_asset text NOT NULL,
  source_amount numeric(30,7) NOT NULL,
  payout_method text NOT NULL,
  quote_id text NOT NULL,
  anchor_domain text NOT NULL,
  anchor_transaction_id text,
  anchor_url text,
  anchor_status text NOT NULL DEFAULT 'pending_user_action',
  destination_amount numeric(30,7),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payouts_account_created_idx ON payouts(stellar_account, created_at DESC);
CREATE INDEX IF NOT EXISTS payouts_anchor_transaction_idx ON payouts(anchor_transaction_id);

CREATE TABLE IF NOT EXISTS payout_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id text NOT NULL,
  anchor_status text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS payout_events_public_id_idx ON payout_events(public_id, occurred_at DESC);
