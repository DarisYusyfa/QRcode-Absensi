import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, LogOut, Plus, Users, Clock, Calendar, Download, Trash2 } from 'lucide-react';

interface Session {
  id: string;
  session_code: string;
  session_name: string;
  created_at: string;
  expires_at: string;
  is_active: boolean;
}

interface AttendanceRecord {
  id: string;
  checked_in_at: string;
  student: {
    nis: string;
    name: string;
    major: string;
  };
}

export function TeacherDashboard() {
  const { teacher, logout } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [sessionName, setSessionName] = useState('');
  const [duration, setDuration] = useState(60);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (selectedSession) {
      loadAttendance(selectedSession.id);
      const interval = setInterval(() => loadAttendance(selectedSession.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedSession]);

  const loadSessions = async () => {
    if (!teacher) return;

    const { data } = await supabase.from('attendance_sessions').select('*').eq('teacher_id', teacher.id).order('created_at', { ascending: false });

    if (data) {
      setSessions(data);
    }
  };

  const loadAttendance = async (sessionId: string) => {
    const { data } = await supabase
      .from('attendance_records')
      .select(
        `
        id,
        checked_in_at,
        students (
          nis,
          name,
          major
        )
      `,
      )
      .eq('session_id', sessionId)
      .order('checked_in_at', { ascending: false });

    if (data) {
      const formattedData = data.map((record: any) => ({
        id: record.id,
        checked_in_at: record.checked_in_at,
        student: {
          nis: record.students?.nis || '',
          name: record.students?.name || '',
          major: record.students?.major || '',
        },
      }));
      setAttendanceRecords(formattedData);
    }
  };

  const createSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher) return;

    const sessionCode = `SESSION-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const expiresAt = new Date(Date.now() + duration * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('attendance_sessions')
      .insert({
        teacher_id: teacher.id,
        session_code: sessionCode,
        session_name: sessionName,
        expires_at: expiresAt,
        is_active: true,
      })
      .select()
      .single();

    if (!error && data) {
      setSessions([data, ...sessions]);
      setSelectedSession(data);
      setShowCreateForm(false);
      setSessionName('');
      setDuration(60);
    }
  };

  const toggleSessionStatus = async (session: Session) => {
    const { error } = await supabase.from('attendance_sessions').update({ is_active: !session.is_active }).eq('id', session.id);

    if (!error) {
      loadSessions();
      if (selectedSession?.id === session.id) {
        setSelectedSession({ ...session, is_active: !session.is_active });
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const isExpired = (expiresAt: string) => {
    return new Date() > new Date(expiresAt);
  };

  const exportToCSV = () => {
    if (!selectedSession || attendanceRecords.length === 0) return;

    const headers = ['No', 'NIS', 'Nama', 'Jurusan', 'Jam Hadir', 'Tanggal'];
    const rows = attendanceRecords.map((record, index) => [
      index + 1,
      record.student.nis,
      record.student.name,
      record.student.major,
      new Date(record.checked_in_at).toLocaleTimeString('id-ID'),
      new Date(record.checked_in_at).toLocaleDateString('id-ID'),
    ]);

    const csvContent = [
      ['DAFTAR KEHADIRAN'],
      ['Sesi:', selectedSession.session_name],
      ['Tanggal:', new Date().toLocaleDateString('id-ID')],
      ['Guru:', teacher?.name],
      [],
      [headers.join(','), ...rows.map((row) => row.join(','))].join('\n'),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `kehadiran_${selectedSession.session_name}_${new Date().getTime()}.csv`);
    link.click();
  };

  const exportToPDF = () => {
    if (!selectedSession || attendanceRecords.length === 0) return;

    let pdfContent = `DAFTAR KEHADIRAN\n`;
    pdfContent += `${'='.repeat(80)}\n\n`;
    pdfContent += `Sesi: ${selectedSession.session_name}\n`;
    pdfContent += `Guru: ${teacher?.name}\n`;
    pdfContent += `Tanggal: ${new Date().toLocaleDateString('id-ID')}\n`;
    pdfContent += `Jumlah Hadir: ${attendanceRecords.length} siswa\n`;
    pdfContent += `\n${'='.repeat(80)}\n`;
    pdfContent += `No | NIS | Nama | Jurusan | Jam Hadir | Tanggal\n`;
    pdfContent += `${'-'.repeat(80)}\n`;

    attendanceRecords.forEach((record, index) => {
      const time = new Date(record.checked_in_at).toLocaleTimeString('id-ID');
      const date = new Date(record.checked_in_at).toLocaleDateString('id-ID');
      pdfContent += `${index + 1} | ${record.student.nis} | ${record.student.name} | ${record.student.major} | ${time} | ${date}\n`;
    });

    pdfContent += `${'='.repeat(80)}\n`;

    const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `kehadiran_${selectedSession.session_name}_${new Date().getTime()}.txt`);
    link.click();
  };

  const deleteSession = async (sessionId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus sesi ini? Semua data kehadiran akan ikut terhapus.')) {
      return;
    }

    const { error } = await supabase.from('attendance_sessions').delete().eq('id', sessionId);

    if (!error) {
      setSessions(sessions.filter((s) => s.id !== sessionId));
      if (selectedSession?.id === sessionId) {
        setSelectedSession(null);
        setAttendanceRecords([]);
      }
    }
  };

  const deleteAttendanceRecord = async (recordId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data kehadiran ini?')) {
      return;
    }

    const { error } = await supabase.from('attendance_records').delete().eq('id', recordId);

    if (!error) {
      setAttendanceRecords(attendanceRecords.filter((r) => r.id !== recordId));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Dashboard Guru</h1>
              <p className="text-gray-600 mt-1">Selamat datang, {teacher?.name}</p>
              <p className="text-sm text-gray-500 mt-1">Kode: {teacher?.teacher_code}</p>
            </div>
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-emerald-600" />
                  Sesi Absensi
                </h2>
                <button onClick={() => setShowCreateForm(!showCreateForm)} className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 transition-colors">
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              {showCreateForm && (
                <form onSubmit={createSession} className="mb-4 p-4 bg-emerald-50 rounded-lg space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Sesi</label>
                    <input
                      type="text"
                      value={sessionName}
                      onChange={(e) => setSessionName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                      placeholder="Contoh: Matematika Kelas X"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Durasi (menit)</label>
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                      min="5"
                      max="240"
                      required
                    />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors">
                    Buat Sesi
                  </button>
                </form>
              )}

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {sessions.length === 0 ? (
                  <p className="text-gray-500 text-center py-4 text-sm">Belum ada sesi</p>
                ) : (
                  sessions.map((session) => (
                    <div
                      key={session.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${selectedSession?.id === session.id ? 'bg-emerald-100 border-2 border-emerald-500' : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'}`}
                      onClick={() => setSelectedSession(session)}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 text-sm">{session.session_name}</p>
                          <p className="text-xs text-gray-500 mt-1">{formatDate(session.created_at)}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSessionStatus(session);
                            }}
                            className={`text-xs px-2 py-1 rounded ${session.is_active && !isExpired(session.expires_at) ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                          >
                            {session.is_active && !isExpired(session.expires_at) ? 'Aktif' : 'Nonaktif'}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSession(session.id);
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Hapus sesi"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {selectedSession ? (
              <>
                <div className="bg-white rounded-2xl shadow-xl p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <QrCode className="w-6 h-6 text-emerald-600" />
                    QR Code Absensi
                  </h2>
                  <div className="flex flex-col items-center">
                    <div className="bg-white p-6 rounded-lg border-4 border-emerald-500">
                      <QRCodeSVG value={selectedSession.session_code} size={256} />
                    </div>
                    <p className="mt-4 text-lg font-medium text-gray-800">{selectedSession.session_name}</p>
                    <p className="text-sm text-gray-500">Berakhir: {formatDate(selectedSession.expires_at)}</p>
                    {isExpired(selectedSession.expires_at) && <p className="mt-2 text-sm text-red-600 font-medium">Sesi sudah berakhir</p>}
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                      <Users className="w-6 h-6 text-emerald-600" />
                      Daftar Kehadiran ({attendanceRecords.length} siswa)
                    </h2>
                    {attendanceRecords.length > 0 && (
                      <div className="flex gap-2">
                        <button onClick={exportToCSV} className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors text-sm font-medium">
                          <Download className="w-4 h-4" />
                          CSV
                        </button>
                        <button onClick={exportToPDF} className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors text-sm font-medium">
                          <Download className="w-4 h-4" />
                          TXT
                        </button>
                      </div>
                    )}
                  </div>

                  {attendanceRecords.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Belum ada siswa yang absen</p>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {attendanceRecords.map((record) => (
                        <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="flex-1">
                            <p className="font-medium text-gray-800">{record.student.name}</p>
                            <p className="text-sm text-gray-500">NIS: {record.student.nis}</p>
                            <p className="text-sm text-gray-500">{record.student.major}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Clock className="w-4 h-4" />
                                {formatDate(record.checked_in_at)}
                              </div>
                            </div>
                            <button onClick={() => deleteAttendanceRecord(record.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus kehadiran">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
                <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Pilih atau buat sesi untuk menampilkan QR Code</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
