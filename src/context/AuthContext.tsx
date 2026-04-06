import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, Student, Teacher } from '../lib/supabase';

interface AuthContextType {
  student: Student | null;
  teacher: Teacher | null;
  userType: 'student' | 'teacher' | null;
  loading: boolean;
  loginStudent: (nis: string) => Promise<{ success: boolean; error?: string }>;
  loginTeacher: (teacherCode: string) => Promise<{ success: boolean; error?: string }>;
  registerStudent: (nis: string, name: string, major: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<Student | null>(null);
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [userType, setUserType] = useState<'student' | 'teacher' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUserType = localStorage.getItem('userType');
    const storedUserId = localStorage.getItem('userId');

    if (storedUserType && storedUserId) {
      if (storedUserType === 'student') {
        loadStudent(storedUserId);
      } else if (storedUserType === 'teacher') {
        loadTeacher(storedUserId);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const loadStudent = async (id: string) => {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (data && !error) {
      setStudent(data);
      setUserType('student');
    }
    setLoading(false);
  };

  const loadTeacher = async (id: string) => {
    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (data && !error) {
      setTeacher(data);
      setUserType('teacher');
    }
    setLoading(false);
  };

  const registerStudent = async (nis: string, name: string, major: string) => {
    try {
      const { data: existing } = await supabase
        .from('students')
        .select('*')
        .eq('nis', nis)
        .maybeSingle();

      if (existing) {
        return { success: false, error: 'NIS sudah terdaftar. Silakan login dengan NIS Anda.' };
      }

      const { data, error } = await supabase
        .from('students')
        .insert({ nis: nis.trim(), name: name.trim(), major })
        .select()
        .single();

      if (error) {
        console.error('Registration error:', error);
        return { success: false, error: 'Gagal melakukan registrasi. Silakan coba lagi.' };
      }

      if (data) {
        setStudent(data);
        setUserType('student');
        localStorage.setItem('userType', 'student');
        localStorage.setItem('userId', data.id);
        return { success: true };
      }

      return { success: false, error: 'Registrasi gagal. Silakan coba lagi.' };
    } catch (err) {
      console.error('Registration exception:', err);
      return { success: false, error: 'Terjadi kesalahan. Silakan coba lagi nanti.' };
    }
  };

  const loginStudent = async (nis: string) => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('nis', nis.trim())
        .maybeSingle();

      if (error) {
        console.error('Login error:', error);
        return { success: false, error: 'Gagal melakukan login. Silakan coba lagi.' };
      }

      if (!data) {
        return { success: false, error: 'NIS tidak ditemukan. Silakan daftar terlebih dahulu.' };
      }

      setStudent(data);
      setUserType('student');
      localStorage.setItem('userType', 'student');
      localStorage.setItem('userId', data.id);
      return { success: true };
    } catch (err) {
      console.error('Login exception:', err);
      return { success: false, error: 'Terjadi kesalahan. Silakan coba lagi nanti.' };
    }
  };

  const loginTeacher = async (teacherCode: string) => {
    try {
      const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .eq('teacher_code', teacherCode.trim())
        .maybeSingle();

      if (error) {
        console.error('Teacher login error:', error);
        return { success: false, error: 'Gagal melakukan login. Silakan coba lagi.' };
      }

      if (!data) {
        return { success: false, error: 'Kode guru tidak valid. Silakan periksa kode Anda.' };
      }

      setTeacher(data);
      setUserType('teacher');
      localStorage.setItem('userType', 'teacher');
      localStorage.setItem('userId', data.id);
      return { success: true };
    } catch (err) {
      console.error('Teacher login exception:', err);
      return { success: false, error: 'Terjadi kesalahan. Silakan coba lagi nanti.' };
    }
  };

  const logout = () => {
    setStudent(null);
    setTeacher(null);
    setUserType(null);
    localStorage.removeItem('userType');
    localStorage.removeItem('userId');
  };

  return (
    <AuthContext.Provider value={{
      student,
      teacher,
      userType,
      loading,
      loginStudent,
      loginTeacher,
      registerStudent,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
