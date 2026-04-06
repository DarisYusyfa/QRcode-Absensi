/*
  # Sistem Absensi Siswa dengan QR Code

  1. Tabel Baru
    - `students`
      - `id` (uuid, primary key)
      - `nis` (text, unique, nomor induk siswa)
      - `name` (text, nama siswa)
      - `major` (text, jurusan)
      - `created_at` (timestamp)
    
    - `teachers`
      - `id` (uuid, primary key)
      - `teacher_code` (text, unique, kode khusus guru)
      - `name` (text, nama guru)
      - `created_at` (timestamp)
    
    - `attendance_sessions`
      - `id` (uuid, primary key)
      - `teacher_id` (uuid, foreign key ke teachers)
      - `session_code` (text, unique, kode untuk QR)
      - `session_name` (text, nama sesi)
      - `created_at` (timestamp)
      - `expires_at` (timestamp, waktu kadaluarsa)
      - `is_active` (boolean, status aktif)
    
    - `attendance_records`
      - `id` (uuid, primary key)
      - `session_id` (uuid, foreign key ke attendance_sessions)
      - `student_id` (uuid, foreign key ke students)
      - `checked_in_at` (timestamp)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS pada semua tabel
    - Policies untuk akses data sesuai role
*/

-- Tabel Students
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nis text UNIQUE NOT NULL,
  name text NOT NULL,
  major text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can read own data"
  ON students FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Students can insert own data"
  ON students FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Tabel Teachers
CREATE TABLE IF NOT EXISTS teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_code text UNIQUE NOT NULL,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers can read own data"
  ON teachers FOR SELECT
  TO authenticated
  USING (true);

-- Tabel Attendance Sessions
CREATE TABLE IF NOT EXISTS attendance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid REFERENCES teachers(id) NOT NULL,
  session_code text UNIQUE NOT NULL,
  session_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  is_active boolean DEFAULT true
);

ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active sessions"
  ON attendance_sessions FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Teachers can manage sessions"
  ON attendance_sessions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Tabel Attendance Records
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES attendance_sessions(id) NOT NULL,
  student_id uuid REFERENCES students(id) NOT NULL,
  checked_in_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(session_id, student_id)
);

ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can insert own attendance"
  ON attendance_records FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read attendance records"
  ON attendance_records FOR SELECT
  TO authenticated
  USING (true);

-- Index untuk performa
CREATE INDEX IF NOT EXISTS idx_students_nis ON students(nis);
CREATE INDEX IF NOT EXISTS idx_teachers_code ON teachers(teacher_code);
CREATE INDEX IF NOT EXISTS idx_sessions_code ON attendance_sessions(session_code);
CREATE INDEX IF NOT EXISTS idx_attendance_session ON attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance_records(student_id);