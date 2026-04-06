import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Student {
  id: string;
  nis: string;
  name: string;
  major: string;
  created_at: string;
}

export interface Teacher {
  id: string;
  teacher_code: string;
  name: string;
  created_at: string;
}

export interface AttendanceSession {
  id: string;
  teacher_id: string;
  session_code: string;
  session_name: string;
  created_at: string;
  expires_at: string;
  is_active: boolean;
}

export interface AttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  checked_in_at: string;
  created_at: string;
}
