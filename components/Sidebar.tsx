import React from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  FileText, 
  LogOut,
  Lock
} from 'lucide-react';

interface SidebarProps {
  onNavigate: (view: 'dashboard') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="p-2 bg-indigo-600 rounded-lg text-white">
            <Lock size={20} />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">ExitLock</span>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <button 
            onClick={() => onNavigate('dashboard')}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg bg-slate-800 text-white transition-colors"
        >
          <LayoutDashboard size={18} />
          Dashboard
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
          <FileText size={18} />
          Audit Logs
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
          <Settings size={18} />
          Templates
        </button>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white">
            JD
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">John Doe</p>
            <p className="text-xs text-slate-500 truncate">Admin</p>
          </div>
          <LogOut size={16} className="text-slate-500 hover:text-white cursor-pointer" />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;