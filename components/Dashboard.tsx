import React, { useMemo } from 'react';
import { OffboardingRecord } from '../types';
import { 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  offboardings: OffboardingRecord[];
  onSelectOffboarding: (id: string) => void;
  onCreateNew: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ offboardings, onSelectOffboarding, onCreateNew }) => {
  
  const stats = useMemo(() => {
    const active = offboardings.filter(o => o.status === 'Active');
    const completed = offboardings.filter(o => o.status === 'Completed');
    
    // Calculate global completion rate for active offboardings
    const totalTasks = active.reduce((acc, curr) => acc + curr.tasks.length, 0);
    const completedTasks = active.reduce((acc, curr) => acc + curr.tasks.filter(t => t.status === 'COMPLETED').length, 0);
    const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const highRiskCount = active.reduce((acc, curr) => {
       // Check for critical pending tasks overdue or close to date
       return acc + curr.tasks.filter(t => t.critical && t.status !== 'COMPLETED').length;
    }, 0);

    return {
      activeCount: active.length,
      completedCount: completed.length,
      completionRate,
      highRiskCount
    };
  }, [offboardings]);

  const pieData = [
    { name: 'Completed', value: stats.completionRate },
    { name: 'Remaining', value: 100 - stats.completionRate }
  ];
  const COLORS = ['#10B981', '#E2E8F0'];

  return (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Security Dashboard</h1>
          <p className="text-slate-500 mt-1">Monitor offboarding risks and progress.</p>
        </div>
        <button 
          onClick={onCreateNew}
          className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg flex items-center gap-2"
        >
          <Users size={18} />
          Start Offboarding
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Users size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Active Exits</span>
          </div>
          <div className="text-3xl font-bold text-slate-900">{stats.activeCount}</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Completed</span>
          </div>
          <div className="text-3xl font-bold text-slate-900">{stats.completedCount}</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <AlertTriangle size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Active Tasks Done</span>
          </div>
          <div className="flex items-center gap-4 h-12">
             <div className="text-3xl font-bold text-slate-900">{stats.completionRate}%</div>
             <div className="h-16 w-16 -mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={15} outerRadius={25} fill="#8884d8" paddingAngle={5} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <ShieldAlert size={20} />
            </div>
            <span className="text-sm font-medium text-slate-500">Critical Risks</span>
          </div>
          <div className="text-3xl font-bold text-red-600">{stats.highRiskCount}</div>
          <p className="text-xs text-red-400 mt-1">Open critical tasks</p>
        </div>
      </div>

      {/* Active Offboardings List */}
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Active Workflows</h2>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Employee</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Exit Date</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Progress</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {offboardings.filter(o => o.status === 'Active').map((record) => (
              <tr 
                key={record.id} 
                className="hover:bg-slate-50 transition-colors cursor-pointer"
                onClick={() => onSelectOffboarding(record.id)}
              >
                <td className="px-6 py-4">
                  <div className="font-medium text-slate-900">{record.employeeName}</div>
                  <div className="text-sm text-slate-500">{record.department}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                    {record.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {record.exitDate}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 w-24 bg-slate-100 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${record.progress === 100 ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                        style={{ width: `${record.progress}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-medium text-slate-600">{record.progress}%</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                    <ArrowRight size={20} />
                  </button>
                </td>
              </tr>
            ))}
            {offboardings.filter(o => o.status === 'Active').length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  No active offboardings found. Start a new one to secure your exits.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;