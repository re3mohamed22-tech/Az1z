
import React from 'react';
import { View } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  QrCode, 
  History, 
  Lightbulb,
  CheckCircle2
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: View;
  setView: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, setView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'students', label: 'إدارة الطلاب', icon: Users },
    { id: 'scanner', label: 'ماسح الباركود', icon: QrCode },
    { id: 'history', label: 'سجل الحضور', icon: History },
    { id: 'insights', label: 'تحليلات الذكاء الاصطناعي', icon: Lightbulb },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Sidebar / Bottom Nav */}
      <nav className="fixed bottom-0 w-full md:relative md:w-64 bg-white border-t md:border-t-0 md:border-l border-slate-200 z-50">
        <div className="p-4 hidden md:block">
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <CheckCircle2 size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">حاضر</h1>
          </div>
        </div>

        <ul className="flex md:flex-col justify-around md:justify-start p-2 md:p-4 gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <li key={item.id} className="w-full">
                <button
                  onClick={() => setView(item.id as View)}
                  className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 w-full p-2 md:p-3 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-indigo-50 text-indigo-600' 
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-xs md:text-sm font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
