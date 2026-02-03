
export interface Student {
  id: string;
  name: string;
  grade: string;
  qrCodeData: string;
  createdAt: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  timestamp: number;
  date: string; // YYYY-MM-DD
}

export type View = 'dashboard' | 'students' | 'scanner' | 'history' | 'insights';
