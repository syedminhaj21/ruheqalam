-- Grant the native read-write role access to the ruheqalam schema
GRANT USAGE ON SCHEMA ruheqalam TO rq_read_write;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ruheqalam TO rq_read_write;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ruheqalam TO rq_read_write;

-- Enable row-level security on app_settings and allow read-only/select access for rq_read_only,
-- while allowing write access only for rq_read_write.
ALTER TABLE ruheqalam.app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY app_settings_select
  ON ruheqalam.app_settings
  FOR SELECT
  TO rq_read_only, rq_read_write
  USING (true);

CREATE POLICY app_settings_write
  ON ruheqalam.app_settings
  FOR ALL
  TO rq_read_write
  USING (true)
  WITH CHECK (true);
