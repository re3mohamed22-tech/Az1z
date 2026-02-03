
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Student, AttendanceRecord } from '../types';
import { StorageService } from '../services/storage';
// Added ShieldAlert to imports and removed unused RefreshCw
import { Camera, ShieldAlert, CheckCircle2, AlertCircle, Smartphone } from 'lucide-react';

interface ScannerProps {
  students: Student[];
  onAttendanceMarked: (studentName: string) => void;
}

const Scanner: React.FC<ScannerProps> = ({ students, onAttendanceMarked }) => {
  const [status, setStatus] = useState<{ type: 'success' | 'duplicate' | 'error', message: string, name?: string } | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  
  // Cooldown to prevent multiple scans of same QR
  const lastScannedId = useRef<string | null>(null);
  const cooldownRef = useRef<number | null>(null);

  // Ultra-short 0.1s beep sound in Base64 (WAV format)
  const BEEP_DATA = "data:audio/wav;base64,UklGRigAAABXQVZFRm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(BEEP_DATA);
    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(console.error);
      }
    };
  }, []);

  const playBeep = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(e => console.log("Audio play blocked", e));
    }
  };

  const startScanner = async () => {
    setStatus(null);
    setIsScanning(true);
    
    try {
      const html5QrCode = new Html5Qrcode("reader");
      html5QrCodeRef.current = html5QrCode;

      const config = { fps: 10, qrbox: { width: 250, height: 250 } };

      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          handleScan(decodedText);
        },
        (errorMessage) => {
          // ignore common scan errors
        }
      );
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', message: 'تعذر تشغيل الكاميرا. تأكد من إعطاء الصلاحيات.' });
      setIsScanning(false);
    }
  };

  const handleScan = useCallback((studentId: string) => {
    // 1. Cooldown check (prevent rapid fire scans of same ID)
    if (lastScannedId.current === studentId) return;

    const student = students.find(s => s.id === studentId);
    
    if (!student) {
      setStatus({ type: 'error', message: 'رمز غير معروف' });
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const records = StorageService.getRecords();
    
    // 2. Database check (prevent double attendance on same day)
    const alreadyAttended = records.some(r => r.studentId === studentId && r.date === today);

    if (alreadyAttended) {
      setStatus({ type: 'duplicate', message: 'مسجل حضور بالفعل اليوم', name: student.name });
      playBeep(); // Still beep to notify user scan happened
    } else {
      const newRecord: AttendanceRecord = {
        id: `rec-${Date.now()}`,
        studentId: student.id,
        studentName: student.name,
        grade: student.grade,
        timestamp: Date.now(),
        date: today
      };

      StorageService.addRecord(newRecord);
      setStatus({ type: 'success', message: 'تم تسجيل الحضور بنجاح', name: student.name });
      playBeep();
      onAttendanceMarked(student.name);
    }

    // Set cooldown
    lastScannedId.current = studentId;
    if (cooldownRef.current) window.clearTimeout(cooldownRef.current);
    cooldownRef.current = window.setTimeout(() => {
      lastScannedId.current = null;
    }, 3000); // 3 seconds cooldown
  }, [students, onAttendanceMarked]);

  const stopScanner = async () => {
    if (html5QrCodeRef.current) {
      await html5QrCodeRef.current.stop();
      setIsScanning(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl overflow-hidden relative">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Camera className="text-indigo-600" />
            تسجيل الحضور
          </h2>
          {isScanning && (
            <button 
              onClick={stopScanner}
              className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full font-bold"
            >
              إيقاف الكاميرا
            </button>
          )}
        </div>

        <div className="relative aspect-square bg-slate-900 rounded-2xl overflow-hidden border-4 border-slate-100 shadow-inner">
          {!isScanning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
              <div className="bg-indigo-500/20 p-6 rounded-full mb-4">
                <Camera size={48} className="text-indigo-400" />
              </div>
              <p className="text-slate-300 mb-6 text-sm">اضغط على الزر أدناه لبدء مسح باركود الطلاب</p>
              <button 
                onClick={startScanner}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 flex items-center gap-2"
              >
                <Smartphone size={20} />
                فتح الكاميرا
              </button>
            </div>
          )}
          <div id="reader" className="w-full h-full"></div>
          
          {isScanning && (
            <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
              <div className="w-full h-full border-2 border-indigo-400/50 rounded-lg relative">
                 <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-r-4 border-indigo-500 -mt-1 -mr-1 rounded-tr-md"></div>
                 <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-l-4 border-indigo-500 -mt-1 -ml-1 rounded-tl-md"></div>
                 <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-r-4 border-indigo-500 -mb-1 -mr-1 rounded-br-md"></div>
                 <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-l-4 border-indigo-500 -mb-1 -ml-1 rounded-bl-md"></div>
              </div>
            </div>
          )}
        </div>

        {status && (
          <div className={`mt-6 p-4 rounded-2xl flex items-center gap-4 animate-in slide-in-from-top-2 duration-300 ${
            status.type === 'success' ? 'bg-green-50 border border-green-100' : 
            status.type === 'duplicate' ? 'bg-amber-50 border border-amber-100' : 
            'bg-red-50 border border-red-100'
          }`}>
            <div className={`p-2 rounded-full ${
              status.type === 'success' ? 'bg-green-500 text-white' : 
              status.type === 'duplicate' ? 'bg-amber-500 text-white' : 
              'bg-red-500 text-white'
            }`}>
              {status.type === 'success' ? <CheckCircle2 size={24} /> : 
               status.type === 'duplicate' ? <AlertCircle size={24} /> : 
               /* Corrected: Use ShieldAlert icon which is now imported */
               <ShieldAlert size={24} />}
            </div>
            <div>
              <p className={`font-bold ${
                status.type === 'success' ? 'text-green-800' : 
                status.type === 'duplicate' ? 'text-amber-800' : 
                'text-red-800'
              }`}>{status.message}</p>
              {status.name && <p className="text-sm opacity-80">{status.name}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="bg-indigo-50 p-4 rounded-xl flex gap-3 items-center">
        <AlertCircle className="text-indigo-600 flex-shrink-0" size={20} />
        <p className="text-xs text-indigo-700 leading-relaxed">
          نصيحة: اجعل المسافة بين الكاميرا والباركود حوالي 15-20 سم للحصول على أفضل دقة مسح. الصوت يعمل تلقائياً عند التعرف على الطالب.
        </p>
      </div>
    </div>
  );
};

export default Scanner;
