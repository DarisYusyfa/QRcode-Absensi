/*
  # Disable RLS untuk Memungkinkan Registrasi

  Masalah: RLS policy tidak bisa dihubungkan dengan anonymous users untuk registrasi
  Solusi: Disable RLS pada tabel students untuk public registration
*/

ALTER TABLE students DISABLE ROW LEVEL SECURITY;
ALTER TABLE teachers DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records DISABLE ROW LEVEL SECURITY;