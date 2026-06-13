-- Add hidden artwork support and a persistent localization selector setting via JSONB.

ALTER TABLE ruheqalam.art_pieces
ADD COLUMN IF NOT EXISTS is_hidden boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS ruheqalam.app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO ruheqalam.app_settings (key, value)
VALUES ('localization', '{"show_selector": true, "default_lang": "en"}')
ON CONFLICT (key) DO NOTHING;
