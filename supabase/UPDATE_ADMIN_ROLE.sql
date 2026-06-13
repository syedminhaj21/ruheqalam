-- Update Supabase user to admin role
-- User ID: fc164c07-31a2-45cf-a4ee-543395e44dda
-- Email: syedminhaj21@gmail.com

UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb
WHERE id = 'fc164c07-31a2-45cf-a4ee-543395e44dda';

-- Verify the update
SELECT id, email, raw_app_meta_data
FROM auth.users
WHERE id = 'fc164c07-31a2-45cf-a4ee-543395e44dda';
