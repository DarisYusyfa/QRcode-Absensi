import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, LogOut, CheckCircle, Clock, XCircle } from 'lucide-react';

interface AttendanceHistory {
  id: string;
  session_name: string;
  checked_in_at: string;
}

export function StudentDashboard() {
  const { student, logout } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [history, setHistory] = useState<AttendanceHistory[]>([]);
  const [scanner, setScanner] = useState<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (scanning) {
      const html5QrcodeScanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: 250 }, false);

      html5QrcodeScanner.render(onScanSuccess, onScanError);
      setScanner(html5QrcodeScanner);

      return () => {
        html5QrcodeScanner.clear();
      };
    } else if (scanner) {
      scanner.clear();
    }
  }, [scanning]);

  const loadHistory = async () => {
    if (!student) return;

    const { data } = await supabase
      .from('attendance_records')
      .select(
        `
        id,
        checked_in_at,
        attendance_sessions (
          session_name
        )
      `,
      )
      .eq('student_id', student.id)
      .order('checked_in_at', { ascending: false })
      .limit(10);

    if (data) {
      const formattedData = data.map((record: any) => ({
        id: record.id,
        session_name: record.attendance_sessions?.session_name || 'Unknown',
        checked_in_at: record.checked_in_at,
      }));
      setHistory(formattedData);
    }
  };

  const onScanSuccess = async (decodedText: string) => {
    if (!student) return;

    setScanning(false);

    const { data: session } = await supabase.from('attendance_sessions').select('*').eq('session_code', decodedText).eq('is_active', true).maybeSingle();

    if (!session) {
      setMessage({ type: 'error', text: 'QR Code tidak valid atau sesi sudah berakhir' });
      return;
    }

    const now = new Date();
    const expiresAt = new Date(session.expires_at);
    if (now > expiresAt) {
      setMessage({ type: 'error', text: 'Sesi absensi sudah berakhir' });
      return;
    }

    const { data: existing } = await supabase.from('attendance_records').select('*').eq('session_id', session.id).eq('student_id', student.id).maybeSingle();

    if (existing) {
      setMessage({ type: 'error', text: 'Anda sudah melakukan absensi untuk sesi ini' });
      return;
    }

    const { error } = await supabase.from('attendance_records').insert({
      session_id: session.id,
      student_id: student.id,
    });

    if (error) {
      setMessage({ type: 'error', text: 'Gagal menyimpan absensi' });
    } else {
      setMessage({ type: 'success', text: 'Absensi berhasil dicatat!' });
      loadHistory();
    }
  };

  const onScanError = () => {};

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Dashboard Siswa</h1>
              <p className="text-gray-600 mt-1">Selamat datang, {student?.name}</p>
              <div className="mt-2 space-y-1">
                <p className="text-sm text-gray-500">NIS: {student?.nis}</p>
                <p className="text-sm text-gray-500">Jurusan: {student?.major}</p>
              </div>
            </div>
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <QrCode className="w-6 h-6 text-blue-600" />
            Scan QR Code Absensi
          </h2>

          {message && (
            <div className={`mb-4 p-4 rounded-lg flex items-center gap-2 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              {message.text}
            </div>
          )}

          {!scanning ? (
            <button
              onClick={() => {
                setScanning(true);
                setMessage(null);
              }}
              className="w-full bg-blue-600 text-white py-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <QrCode className="w-5 h-5" />
              Mulai Scan QR Code
            </button>
          ) : (
            <div className="space-y-4">
              <div id="qr-reader" className="rounded-lg overflow-hidden"></div>
              <button onClick={() => setScanning(false)} className="w-full bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors">
                Batal
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            Riwayat Absensi
          </h2>

          {history.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Belum ada riwayat absensi</p>
          ) : (
            <div className="space-y-3">
              {history.map((record: { id: any; session_name: any; checked_in_at: string }) => (
                <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div>
                    <p className="font-medium text-gray-800">{record.session_name}</p>
                    <p className="text-sm text-gray-500">{formatDate(record.checked_in_at)}</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
