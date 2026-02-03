
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Layout from './components/Layout';
import Scanner from './components/Scanner';
import { Student, AttendanceRecord, View } from './types';
import { StorageService } from './services/storage';
import { getAttendanceInsights } from './services/geminiService';
// Added RefreshCw to the list of icons imported from lucide-react
import { 
  Plus, 
  Trash2, 
  Printer, 
  CheckCircle, 
  Search, 
  Info, 
  Users, 
  Lightbulb, 
  WifiOff, 
  Wifi,
  ShieldCheck,
  Smartphone,
  Zap,
  LayoutDashboard,
  QrCode,
  History,
  RefreshCw
} from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [insights, setInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Form state
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState('');

  useEffect(() => {
    // Initial data load from local storage
    setStudents(StorageService.getStudents());
    setRecords(StorageService.getRecords());

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newGrade) return;

    const newStudent: Student = {
      id: `std-${Date.now()}`,
      name: setNewName ? newName : '',
      grade: newGrade,
      qrCodeData: `std-${Date.now()}`,
      createdAt: Date.now()
    };

    const updated = [...students, newStudent];
    setStudents(updated);
    StorageService.saveStudents(updated);
    setNewName('');
    setNewGrade('');
  };

  const deleteStudent = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الطالب؟')) {
      const updated = students.filter(s => s.id !== id);
      setStudents(updated);
      StorageService.saveStudents(updated);
      // Clean records for deleted student
      const updatedRecords = records.filter(r => r.studentId !== id);
      setRecords(updatedRecords);
      StorageService.saveRecords(updatedRecords);
    }
  };

  const handleRefreshInsights = async () => {
    if (!isOnline) {
      alert('تحليلات الذكاء الاصطناعي تتطلب اتصالاً بالإنترنت.');
      return;
    }
    setLoadingInsights(true);
    const data = await getAttendanceInsights(students, records);
    setInsights(data || '');
    setLoadingInsights(false);
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecords = records.filter(r => r.date === todayStr);

  return (
    <Layout currentView={view} setView={setView}>
      {/* Network Status Header */}
      <div className={`mb-6 p-3 rounded-2xl flex items-center justify-between text-sm transition-all duration-300 ${isOnline ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-orange-50 text-orange-700 border border-orange-100'}`}>
        <div className="flex items-center gap-3 font-medium">
          {isOnline ? <Wifi size={18} className="animate-pulse" /> : <WifiOff size={18} />}
          <span>{isOnline ? 'النظام متصل بالإنترنت' : 'يعمل الآن في وضع الأوفلاين (يتم الحفظ محلياً)'}</span>
        </div>
        <div className="hidden sm:block text-[10px] uppercase tracking-wider font-bold bg-white/50 px-2 py-1 rounded-md">
          {isOnline ? 'Cloud Sync active' : 'Local Storage Only'}
        </div>
      </div>

      {view === 'dashboard' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">مرحباً بك مجدداً!</h1>
              <p className="text-slate-500">ملخص حالة الفصل ليوم {new Date().toLocaleDateString('ar-EG')}</p>
            </div>
            <button 
              onClick={() => setView('scanner')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-100 flex items-center gap-2 w-full md:w-auto justify-center active:scale-95"
            >
              <QrCode size={20} />
              ابدأ مسح الباركود
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <span className="text-slate-400 text-sm font-medium block mb-2">إجمالي الطلاب</span>
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black text-slate-800">{students.length}</span>
                <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                  <Users size={28} />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <span className="text-slate-400 text-sm font-medium block mb-2">الحضور اليوم</span>
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black text-emerald-600">{todayRecords.length}</span>
                <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600">
                  <CheckCircle size={28} />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <span className="text-slate-400 text-sm font-medium block mb-2">نسبة الانضباط</span>
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black text-orange-600">
                  {students.length > 0 ? Math.round((todayRecords.length / students.length) * 100) : 0}%
                </span>
                <div className="bg-orange-50 p-3 rounded-2xl text-orange-600">
                  <Zap size={28} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
             <div className="relative z-10">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <ShieldCheck className="text-indigo-400" />
                  أمان البيانات والعمل بدون إنترنت
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                      <WifiOff size={20} className="text-indigo-300" />
                    </div>
                    <h4 className="font-bold text-slate-100">أوفلاين بالكامل</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">نظام المسح وتسجيل الطلاب يعمل 100% بدون إنترنت. بياناتك تبقى على جهازك.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                      <Zap size={20} className="text-indigo-300" />
                    </div>
                    <h4 className="font-bold text-slate-100">سرعة المسح</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">استجابة فورية وصوت تنبيه مدمج لا يحتاج لشبكة عند كل عملية مسح.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                      <ShieldCheck size={20} className="text-indigo-300" />
                    </div>
                    <h4 className="font-bold text-slate-100">خصوصية تامة</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">لا يتم رفع صور الكاميرا أو أسماء الطلاب لأي خادم خارجي (إلا عند طلب تحليل AI).</p>
                  </div>
                </div>
             </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-800">آخر الحاضرين اليوم</h3>
              <button onClick={() => setView('history')} className="text-indigo-600 text-sm font-bold hover:underline">عرض كل السجلات</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-4 font-semibold">اسم الطالب</th>
                    <th className="px-6 py-4 font-semibold">الصف</th>
                    <th className="px-6 py-4 font-semibold">وقت الحضور</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {todayRecords.slice(0, 8).map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-700">{record.studentName}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs">{record.grade}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm">
                        {new Date(record.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                  {todayRecords.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center text-slate-300">
                          <History size={48} className="mb-2 opacity-20" />
                          <p>لا توجد تسجيلات حضور لهذا اليوم حتى الآن</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'students' && (
        <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
          <header>
            <h1 className="text-2xl font-bold text-slate-900">إدارة قوائم الطلاب</h1>
            <p className="text-slate-500">أضف طلابك وقم بطباعة أكواد الـ QR الخاصة بهم</p>
          </header>

          <form onSubmit={handleAddStudent} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-bold text-slate-700 mb-2">الاسم الكامل للطالب</label>
              <input 
                type="text" 
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                placeholder="مثال: محمد أحمد علي"
              />
            </div>
            <div className="w-full md:w-64">
              <label className="block text-sm font-bold text-slate-700 mb-2">الصف / المجموعة</label>
              <input 
                type="text" 
                required
                value={newGrade}
                onChange={(e) => setNewGrade(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                placeholder="مثال: 1/أ"
              />
            </div>
            <button 
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 h-[52px] w-full md:w-auto shadow-lg shadow-indigo-100"
            >
              <Plus size={20} />
              إضافة
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {students.map((student) => (
              <div key={student.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative">
                <button 
                  onClick={() => deleteStudent(student.id)}
                  className="absolute top-4 left-4 text-slate-300 hover:text-red-500 transition-colors p-2"
                  title="حذف الطالب"
                >
                  <Trash2 size={18} />
                </button>
                
                <div className="text-center mb-6 pt-4">
                  <h3 className="font-bold text-lg text-slate-800 mb-1">{student.name}</h3>
                  <p className="text-slate-400 text-sm font-medium">{student.grade}</p>
                </div>

                <div className="flex flex-col items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="bg-white p-3 rounded-xl shadow-sm mb-4">
                    <QRCodeSVG 
                      value={student.id} 
                      size={140}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                  <button 
                    onClick={() => window.print()} 
                    className="flex items-center gap-2 text-indigo-600 text-sm font-bold hover:bg-indigo-100 w-full justify-center py-2.5 rounded-xl transition-colors"
                  >
                    <Printer size={16} />
                    طباعة الكارت
                  </button>
                </div>
              </div>
            ))}
            {students.length === 0 && (
              <div className="col-span-full py-24 text-center bg-white rounded-3xl border border-dashed border-slate-300">
                <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="text-slate-200" size={40} />
                </div>
                <h3 className="text-slate-400 font-bold text-xl">قائمة الطلاب فارغة</h3>
                <p className="text-slate-300">ابدأ بإضافة الطلاب لتوليد رموز QR الخاصة بهم</p>
              </div>
            )}
          </div>
        </div>
      )}

      {view === 'scanner' && (
        <div className="animate-in zoom-in-95 duration-300 py-4">
           <Scanner 
             students={students} 
             onAttendanceMarked={(name) => {
               setRecords(StorageService.getRecords());
             }} 
           />
        </div>
      )}

      {view === 'history' && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
          <header className="flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">سجل الحضور والغياب</h1>
              <p className="text-slate-500">مراجعة كافة عمليات المسح المسجلة</p>
            </div>
            <button 
              onClick={() => {
                if(confirm('هل تريد مسح السجل بالكامل؟')) {
                  StorageService.saveRecords([]);
                  setRecords([]);
                }
              }}
              className="text-red-500 text-sm font-bold hover:bg-red-50 px-4 py-2 rounded-lg"
            >
              مسح السجل
            </button>
          </header>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50">
              <div className="relative">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="text" 
                  placeholder="ابحث عن طالب، صف، أو تاريخ..."
                  className="w-full pr-12 pl-4 py-3 border border-slate-200 rounded-2xl bg-white outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-widest border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-5 font-bold text-slate-500">الاسم</th>
                    <th className="px-6 py-5 font-bold text-slate-500">الصف</th>
                    <th className="px-6 py-5 font-bold text-slate-500 text-center">التاريخ</th>
                    <th className="px-6 py-5 font-bold text-slate-500 text-center">الوقت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {records.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-5 font-bold text-slate-800">{record.studentName}</td>
                      <td className="px-6 py-5">
                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">{record.grade}</span>
                      </td>
                      <td className="px-6 py-5 text-center text-slate-600 font-medium">{record.date}</td>
                      <td className="px-6 py-5 text-center text-slate-400 text-sm">
                        {new Date(record.timestamp).toLocaleTimeString('ar-EG')}
                      </td>
                    </tr>
                  ))}
                  {records.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-24 text-center">
                        <History size={64} className="mx-auto text-slate-100 mb-4" />
                        <p className="text-slate-400">لا توجد سجلات حضور مسجلة حتى الآن</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'insights' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <div className="bg-amber-100 p-2 rounded-xl">
                   <Lightbulb className="text-amber-600" />
                </div>
                تحليلات المعلم الذكية
              </h1>
              <p className="text-slate-500">تحليل تلقائي لنسب الحضور وتقديم نصائح تربوية</p>
            </div>
            <button 
              onClick={handleRefreshInsights}
              disabled={loadingInsights || !isOnline}
              className={`bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 w-full md:w-auto justify-center ${loadingInsights || !isOnline ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-700 shadow-xl shadow-indigo-100 active:scale-95'}`}
            >
              {loadingInsights ? (
                <>
                  <RefreshCw className="animate-spin" size={20} />
                  جاري التحليل...
                </>
              ) : isOnline ? 'تحديث التحليلات' : 'ميزة تتطلب إنترنت'}
            </button>
          </header>

          <div className="bg-white p-8 md:p-10 rounded-[2rem] border border-slate-200 shadow-sm min-h-[500px] relative overflow-hidden">
            {!isOnline && !insights && (
               <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center text-center p-6">
                 <div className="bg-orange-100 p-4 rounded-full mb-4">
                    <WifiOff size={32} className="text-orange-600" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-800 mb-2">أنت الآن في وضع الأوفلاين</h3>
                 <p className="text-slate-500 max-w-xs">تحليلات الذكاء الاصطناعي (Gemini) تتطلب اتصالاً بالإنترنت لمعالجة البيانات. يمكنك العودة لهذه الصفحة عند توفر الشبكة.</p>
               </div>
            )}

            {insights ? (
              <div className="prose prose-indigo max-w-none text-slate-700 leading-loose text-lg whitespace-pre-wrap">
                {insights}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 py-32 text-center">
                <Lightbulb size={80} className="mb-6 opacity-10" />
                <p className="text-lg font-medium">اضغط على زر "تحديث التحليلات" للحصول على تقرير مفصل عن مستوى حضور طلابك</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
