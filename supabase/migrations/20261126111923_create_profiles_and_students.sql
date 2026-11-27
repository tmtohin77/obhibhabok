/*
# Create profiles and students tables for Obhibhabok

1. Plain-English summary
   Obhibhabok is a Madrasah guardian notification app. Madrasah admins send
   notices, guardians (parents) log in with a login code to read them. This
   migration creates the two foundation tables the app needs.

2. New Tables
   - `profiles`
     - `id` (uuid, primary key, matches auth.users id)
     - `role` (text, "admin" or "guardian", not null)
     - `full_name` (text)
     - `phone` (text)
     - `created_at` (timestamptz, default now)
   - `students`
     - `id` (uuid, primary key)
     - `login_code` (text, unique, not null) e.g. RA-2026-001
     - `guardian_phone` (text)
     - `guardian_user_id` (uuid, references profiles.id) set when a guardian signs up
     - `active` (boolean, default true)
     - `created_at` (timestamptz, default now)

3. Security
   - Enable RLS on both tables.
   - `profiles`: each authenticated user can read and update only their own profile.
   - `students`: only readable through the admin (service role) client during signup,
     so NO direct policies for anon/authenticated beyond an authenticated read of
     rows already linked to them (needed for dashboards later).
   - Grants: SELECT/UPDATE on profiles to authenticated; SELECT on students to
     authenticated (still restricted by policies); service_role granted for admin client.
   - The signup flow uses the service role client, which bypasses RLS.

4. Important Notes
   - No admin management UI yet; admin rows will be inserted manually into profiles.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin', 'guardian')),
  full_name text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  login_code text UNIQUE NOT NULL,
  guardian_phone text,
  guardian_user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Guardians can view linked students" ON students;
CREATE POLICY "Guardians can view linked students"
ON students FOR SELECT
TO authenticated
USING (auth.uid() = guardian_user_id);

GRANT SELECT, UPDATE ON profiles TO authenticated;
GRANT SELECT ON students TO authenticated;
GRANT SELECT, UPDATE ON students, profiles TO service_role;
