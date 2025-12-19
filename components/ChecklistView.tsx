import React, { useState, useEffect } from 'react';
import { OffboardingRecord, TaskCategory, TaskStatus, OffboardingTask } from '../types';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  ShieldAlert, 
  Download, 
  ArrowLeft, 
  Search,
  CheckSquare
} from 'lucide-react';
import { analyzeRisk } from '../services/geminiService';

interface ChecklistViewProps {
  record: OffboardingRecord;
  onUpdateRecord: (updated: OffboardingRecord) => void;
  onBack: () => void;
}

const ChecklistView: React.FC<ChecklistViewProps> = ({ record, onUpdateRecord, onBack }) => {
  const [filter, setFilter] = useState<string>('');
  const [riskAssessment, setRiskAssessment] = useState<string>('Analyzing security posture...');

  // Group tasks by category
  const groupedTasks = React.useMemo(() => {
    const groups: Record<string, OffboardingTask[]> = {};
    Object.values(TaskCategory).forEach(cat => groups[cat] = []);
    
    record.tasks.forEach(task => {
      if (task.title.toLowerCase().includes(filter.toLowerCase())) {
        if (!groups[task.category]) groups[task.category] = [];
        groups[task.category].push(task);
      }
    });
    return groups;
  }, [record.tasks, filter]);

  useEffect(() => {
    // Basic risk analysis text update logic (simulated for immediate response, could trigger AI)
    const overdueCritical = record.tasks.filter(t => t.critical && t.status !== TaskStatus.COMPLETED).length;
    if (overdueCritical > 0) {
        setRiskAssessment(`${overdueCritical} Critical Tasks pending. High security risk.`);
    } else if (record.progress === 100) {
        setRiskAssessment("All systems secure. Ready for archive.");
    } else {
        setRiskAssessment("Offboarding in progress. Proceed with checklist.");
    }
  }, [record.tasks, record.progress]);

  const toggleTask = (taskId: string) => {
    const newTasks = record.tasks.map(t => {
      if (t.id === taskId) {
        const isComplete = t.status === TaskStatus.COMPLETED;
        return {
          ...t,
          status: isComplete ? TaskStatus.PENDING : TaskStatus.COMPLETED,
          completedAt: isComplete ? undefined : new Date().toISOString(),
          completedBy: isComplete ? undefined : 'Current User' // In real app, from auth
        };
      }
      return t;
    });

    const total = newTasks.length;
    const completed = newTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const progress = Math.round((completed / total) * 100);
    const status = progress === 100 ? 'Completed' : 'Active';

    onUpdateRecord({ ...record, tasks: newTasks, progress, status });
  };

  const handleExport = () => {
    alert("In a production environment, this would download a signed PDF audit log for legal compliance.");
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-10">
        <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{record.employeeName}</h1>
                    <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                        <span className="font-medium text-slate-700">{record.role}</span>
                        <span>•</span>
                        <span>Exiting {record.exitDate}</span>
                        <span>•</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${record.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                            {record.status}
                        </span>
                    </div>
                </div>
            </div>
            <div className="flex gap-3">
                <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium transition-colors">
                    <Download size={16} />
                    Export Audit Log
                </button>
            </div>
        </div>

        {/* Progress & Risk */}
        <div className="mt-8 flex items-center justify-between gap-8">
            <div className="flex-1">
                <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold text-slate-700">Offboarding Progress</span>
                    <span className="text-slate-500">{record.progress}%</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-500 ease-out ${record.progress === 100 ? 'bg-emerald-500' : 'bg-slate-900'}`} 
                        style={{ width: `${record.progress}%` }}
                    />
                </div>
            </div>
            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-start gap-3">
                <ShieldAlert className="text-amber-500 mt-0.5" size={20} />
                <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Security & Compliance Check</h4>
                    <p className="text-sm text-slate-600 mt-0.5">{riskAssessment}</p>
                </div>
            </div>
        </div>
      </div>

      {/* Main Checklist Area */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-4xl mx-auto">
            
            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text"
                    placeholder="Filter tasks..."
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
            </div>

            <div className="space-y-8">
                {(Object.entries(groupedTasks) as [string, OffboardingTask[]][]).map(([category, tasks]) => {
                    if (tasks.length === 0) return null;
                    return (
                        <div key={category} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex justify-between items-center">
                                <h3 className="font-semibold text-slate-800">{category}</h3>
                                <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded">
                                    {tasks.filter(t => t.status === TaskStatus.COMPLETED).length} / {tasks.length}
                                </span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {tasks.map(task => (
                                    <div 
                                        key={task.id} 
                                        className={`group flex items-start gap-4 p-5 hover:bg-slate-50 transition-all cursor-pointer ${task.status === TaskStatus.COMPLETED ? 'bg-slate-50/50' : ''}`}
                                        onClick={() => toggleTask(task.id)}
                                    >
                                        <div className={`mt-0.5 flex-shrink-0 transition-colors ${task.status === TaskStatus.COMPLETED ? 'text-emerald-500' : 'text-slate-300 group-hover:text-slate-400'}`}>
                                            {task.status === TaskStatus.COMPLETED ? <CheckCircle2 size={22} className="fill-emerald-50" /> : <Circle size={22} />}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`font-medium ${task.status === TaskStatus.COMPLETED ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                                                    {task.title}
                                                </span>
                                                {task.critical && (
                                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-600 tracking-wide uppercase">
                                                        Critical
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-slate-500">
                                                <div className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                                                    <CheckSquare size={12} />
                                                    Owner: {task.assignedTo}
                                                </div>
                                                {task.status === TaskStatus.COMPLETED && (
                                                    <div className="flex items-center gap-1 text-emerald-600">
                                                        <Clock size={12} />
                                                        Completed {new Date(task.completedAt!).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State for Filter */}
            {(Object.values(groupedTasks) as OffboardingTask[][]).every(g => g.length === 0) && (
                <div className="text-center py-12 text-slate-400">
                    <p>No tasks found matching your filter.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ChecklistView;