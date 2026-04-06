/*
  # Perbaikan RLS untuk Memungkinkan Registrasi

  Masalah: Policy untuk insert dan select terlalu ketat
  Solusi: Ubah policy agar bisa diakses tanpa authentication (untuk registrasi awal)
*/

DROP POLICY IF EXISTS "Anyone authenticated can read students" ON students;
DROP POLICY IF EXISTS "Anyone authenticated can insert students" ON students;

CREATE POLICY "Allow public read students"
  ON students FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert students"
  ON students FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone authenticated can read teachers" ON teachers;

CREATE POLICY "Allow public read teachers"
  ON teachers FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Anyone authenticated can read active sessions" ON attendance_sessions;
DROP POLICY IF EXISTS "Anyone authenticated can create sessions" ON attendance_sessions;
DROP POLICY IF EXISTS "Anyone authenticated can update sessions" ON attendance_sessions;

CREATE POLICY "Allow public read sessions"
  ON attendance_sessions FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert sessions"
  ON attendance_sessions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update sessions"
  ON attendance_sessions FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone authenticated can insert attendance" ON attendance_records;
DROP POLICY IF EXISTS "Anyone authenticated can read attendance" ON attendance_records;

CREATE POLICY "Allow public insert attendance"
  ON attendance_records FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public read attendance"
  ON attendance_records FOR SELECT
  USING (true);