/*
# Tighten table grants to least privilege

1. Plain-English summary
   The default database setup gives every web visitor role broad insert/delete
   rights on all tables. The app never inserts or deletes profiles/students
   from the browser (signup runs server-side with the admin key), so those
   rights are removed. Row-level security already blocks unauthorized rows;
   this removes unused column-level permissions too.

2. Modified Tables
   - `profiles`: revoke INSERT/DELETE from anon + authenticated; revoke all from anon.
   - `students`: revoke INSERT/UPDATE/DELETE from anon + authenticated; revoke all from anon.

3. Security
   - Authenticated users keep SELECT (own rows via policy) and UPDATE on profiles only.
   - Authenticated users keep SELECT on linked students only.
   - service_role keeps full access for the admin signup flow.
*/

REVOKE ALL ON profiles FROM anon;
REVOKE ALL ON students FROM anon;

REVOKE INSERT, DELETE ON profiles FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON students FROM authenticated;
