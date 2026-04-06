/*
  # Add Delete Policies for Attendance System

  1. Changes
    - Add DELETE policy for attendance_sessions table (teachers can delete their own sessions)
    - Add DELETE policy for attendance_records table (teachers can delete records from their sessions)
  
  2. Security
    - Teachers can only delete their own attendance sessions
    - Teachers can only delete attendance records that belong to their sessions
    - Students cannot delete any records
*/

-- Delete policy for attendance_sessions (teachers can delete their own sessions)
CREATE POLICY "Teachers can delete own sessions"
  ON attendance_sessions
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM teachers
      WHERE teachers.id = attendance_sessions.teacher_id
      AND teachers.id = auth.uid()
    )
  );

-- Delete policy for attendance_records (teachers can delete records from their sessions)
CREATE POLICY "Teachers can delete records from own sessions"
  ON attendance_records
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM attendance_sessions
      JOIN teachers ON teachers.id = attendance_sessions.teacher_id
      WHERE attendance_sessions.id = attendance_records.session_id
      AND teachers.id = auth.uid()
    )
  );
