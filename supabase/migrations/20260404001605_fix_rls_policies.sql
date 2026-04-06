/*
  # Perbaikan RLS Policies untuk Sistem Absensi

  Masalah: Policy untuk insert dan select siswa terlalu ketat
  Solusi: Ubah policy agar authenticated users bisa insert siswa baru dan read semua siswa
*/

DROP POLICY IF EXISTS "Students can read own data" ON students;
DROP POLICY IF EXISTS "Students can insert own data" ON students;

CREATE POLICY "Anyone authenticated can read students"
  ON students FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone authenticated can insert students"
  ON students FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Teachers can read own data" ON teachers;

CREATE POLICY "Anyone authenticated can read teachers"
  ON teachers FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Anyone can read active sessions" ON attendance_sessions;
DROP POLICY IF EXISTS "Teachers can manage sessions" ON attendance_sessions;

CREATE POLICY "Anyone authenticated can read active sessions"
  ON attendance_sessions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone authenticated can create sessions"
  ON attendance_sessions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone authenticated can update sessions"
  ON attendance_sessions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Students can insert own attendance" ON attendance_records;
DROP POLICY IF EXISTS "Anyone can read attendance records" ON attendance_records;

CREATE POLICY "Anyone authenticated can insert attendance"
  ON attendance_records FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone authenticated can read attendance"
  ON attendance_records FOR SELECT
  TO authenticated
  USING (true);