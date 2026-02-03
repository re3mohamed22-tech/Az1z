
import { Student, AttendanceRecord } from '../types';

const KEYS = {
  STUDENTS: 'attendance_app_students',
  RECORDS: 'attendance_app_records'
};

export const StorageService = {
  getStudents: (): Student[] => {
    const data = localStorage.getItem(KEYS.STUDENTS);
    return data ? JSON.parse(data) : [];
  },
  saveStudents: (students: Student[]) => {
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
  },
  getRecords: (): AttendanceRecord[] => {
    const data = localStorage.getItem(KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  },
  saveRecords: (records: AttendanceRecord[]) => {
    localStorage.setItem(KEYS.RECORDS, JSON.stringify(records));
  },
  addRecord: (record: AttendanceRecord) => {
    const records = StorageService.getRecords();
    records.unshift(record);
    StorageService.saveRecords(records);
  }
};
