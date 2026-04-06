import { useState } from 'react';
import { CircleUser as UserCircle2, GraduationCap } from 'lucide-react';
import { StudentAuth } from './StudentAuth';
import { TeacherAuth } from './TeacherAuth';
import logo from '../assets/logo.png';

export function LandingPage() {
  const [view, setView] = useState<'landing' | 'student' | 'teacher'>('landing');

  if (view === 'student') {
    return (
      <div>
        <button onClick={() => setView('landing')} className="fixed top-4 left-4 z-10 px-3 py-2 text-sm bg-white shadow rounded-lg text-gray-600 hover:bg-gray-100">
          ← Kembali
        </button>
        <StudentAuth />
      </div>
    );
  }

  if (view === 'teacher') {
    return (
      <div>
        <button onClick={() => setView('landing')} className="fixed top-4 left-4 z-10 px-3 py-2 text-sm bg-white shadow rounded-lg text-gray-600 hover:bg-gray-100">
          ← Kembali
        </button>
        <TeacherAuth />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Background Blur */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-64 h-64 md:w-80 md:h-80 bg-blue-200 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 md:w-80 md:h-80 bg-cyan-200 rounded-full blur-3xl opacity-20"></div>
      </div>

      <div className="relative flex flex-col items-center justify-center px-4 py-10 md:py-16">
        <div className="max-w-5xl w-full">
          {/* HEADER */}
          <div className="text-center mb-10 md:mb-16">
            <div className="flex justify-center mb-6 md:mb-8">
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-xl">
                <img src={logo} alt="Logo" className="w-12 h-12 md:w-20 md:h-20 object-contain" />{' '}
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-800 mb-3">Absensi Digital</h1>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-800 mb-3">SMKN 1 CIJATI</h2>

            <p className="text-base md:text-xl text-gray-600 mb-1">Sistem Kehadiran Berbasis QR Code</p>
          </div>

          {/* CARD */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-8 mb-10 md:mb-16">
            {/* STUDENT */}
            <button onClick={() => setView('student')} className="group bg-white rounded-2xl md:rounded-3xl shadow-md md:shadow-xl p-6 md:p-10 hover:shadow-2xl transition-all hover:-translate-y-1 border">
              <div className="flex flex-col items-center h-full">
                <div className="bg-blue-100 p-5 md:p-8 rounded-xl mb-5 md:mb-8 group-hover:scale-105 transition">
                  <UserCircle2 className="w-12 h-12 md:w-20 md:h-20 text-blue-600" />
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-3">Portal Siswa</h2>

                <p className="text-sm md:text-base text-gray-600 text-center mb-6 flex-grow">Scan QR untuk absensi dan lihat riwayat kehadiran secara real-time.</p>

                <div className="px-5 py-3 bg-blue-600 text-white rounded-lg text-sm md:text-base">Masuk Siswa →</div>
              </div>
            </button>

            {/* TEACHER */}
            <button onClick={() => setView('teacher')} className="group bg-white rounded-2xl md:rounded-3xl shadow-md md:shadow-xl p-6 md:p-10 hover:shadow-2xl transition-all hover:-translate-y-1 border">
              <div className="flex flex-col items-center h-full">
                <div className="bg-emerald-100 p-5 md:p-8 rounded-xl mb-5 md:mb-8 group-hover:scale-105 transition">
                  <GraduationCap className="w-12 h-12 md:w-20 md:h-20 text-emerald-600" />
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-3">Portal Guru</h2>

                <p className="text-sm md:text-base text-gray-600 text-center mb-6 flex-grow">Buat sesi absensi dan kelola data siswa dengan QR code.</p>

                <div className="px-5 py-3 bg-emerald-600 text-white rounded-lg text-sm md:text-base">Masuk Guru →</div>
              </div>
            </button>
          </div>

          {/* FOOTER */}
          <div className="mt-10 md:mt-16 text-center">
            <p className="text-xs md:text-sm text-gray-500">© 2026 SMKN 1 CIJATI</p>
          </div>
        </div>
      </div>
    </div>
  );
}
