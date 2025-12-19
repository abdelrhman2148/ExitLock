import React, { useState } from 'react';
import { Role, OffboardingRecord, TaskStatus, TaskCategory, OffboardingTask } from '../types';
import { generateSmartChecklist } from '../services/geminiService';
import { BASE_TEMPLATES } from '../constants';
import { Sparkles, Loader2, Calendar, User, Briefcase, Building } from 'lucide-react';

interface NewOffboardingProps {
  onSave: (record: OffboardingRecord) => void;
  onCancel: () => void;
}

const NewOffboarding: React.FC<NewOffboardingProps> = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    role: Role.ENGINEER,
    department: '',
    exitDate: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsGenerating(true);

    // 1. Generate tasks (Try AI, fall back to template)
    let tasks: OffboardingTask[] = [];
    
    // Attempt AI generation
    try {
        const generatedTasks = await generateSmartChecklist(formData.role, formData.department, formData.exitDate);
        if (generatedTasks.length > 0) {
            tasks = generatedTasks;
        }
    } catch (err) {
        console.warn("AI generation failed, using fallback");
    }

    // Use Fallback if AI returned nothing (or if failed)
    if (tasks.length === 0) {
        const template = BASE_TEMPLATES[formData.role] || BASE_TEMPLATES[Role.ENGINEER];
        tasks = template.map((t, i) => ({
            id: `static-${Date.now()}-${i}`,
            title: t.title || 'Unknown Task',
            category: t.category || TaskCategory.ACCESS,
            assignedTo: t.assignedTo || 'HR',
            status: TaskStatus.PENDING,
            critical: t.critical || false,
            dueDate: formData.exitDate
        }));
    }

    // 2. Create Record
    const newRecord: OffboardingRecord = {
      id: Date.now().toString(),
      employeeName: formData.name,
      role: formData.role,
      department: formData.department || 'General',
      exitDate: formData.exitDate,
      status: 'Active',
      progress: 0,
      createdAt: new Date().toISOString().split('T')[0],
      tasks: tasks
    };

    setIsGenerating(false);
    onSave(newRecord);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 px-8 py-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <User size={24} />
            New Offboarding Request
          </h2>
          <p className="text-slate-400 mt-2">Initialize a secure shutdown process for a departing employee.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Employee Name</label>
              <div className="relative">
                 <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                 <input
                    required
                    type="text"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    placeholder="e.g. Alex Johnson"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                 />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role Type</label>
                <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                        value={formData.role}
                        onChange={e => setFormData({ ...formData, role: e.target.value as Role })}
                    >
                        {Object.values(Role).map(r => (
                        <option key={r} value={r}>{r}</option>
                        ))}
                    </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        required
                        placeholder="e.g. Frontend Infrastructure"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={formData.department}
                        onChange={e => setFormData({ ...formData, department: e.target.value })}
                    />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Last Day (Exit Date)</label>
              <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type="date"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.exitDate}
                    onChange={e => setFormData({ ...formData, exitDate: e.target.value })}
                  />
              </div>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 flex gap-3">
             <Sparkles className="text-indigo-600 flex-shrink-0" size={20} />
             <p className="text-sm text-indigo-900">
               <strong>AI-Powered Security:</strong> Based on the selected Role and Department, we will generate a custom checklist targeting potential security leaks specific to this position.
             </p>
          </div>

          {error && <div className="text-red-500 text-sm">{error}</div>}

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-all shadow-lg flex justify-center items-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Generating Compliance List...
                </>
              ) : (
                'Create Offboarding Plan'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewOffboarding;