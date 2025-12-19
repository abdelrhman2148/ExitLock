import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import NewOffboarding from './components/NewOffboarding';
import ChecklistView from './components/ChecklistView';
import { OffboardingRecord } from './types';
import { MOCK_OFFBOARDINGS, BASE_TEMPLATES, MOCK_OFFBOARDINGS as INITIAL_DATA } from './constants';
import { Role, TaskStatus, TaskCategory } from './types';

// Hydrate Mock Data with Tasks for the Demo
const hydrateMockData = () => {
  return INITIAL_DATA.map(record => {
    // If tasks empty, fill from base template
    if (record.tasks.length === 0) {
      const template = BASE_TEMPLATES[record.role as Role] || BASE_TEMPLATES[Role.ENGINEER];
      const tasks = template.map((t, i) => ({
        id: `mock-${record.id}-${i}`,
        title: t.title || 'Task',
        category: t.category || TaskCategory.ACCESS,
        assignedTo: t.assignedTo || 'Admin',
        status: record.status === 'Completed' ? TaskStatus.COMPLETED : (Math.random() > 0.5 ? TaskStatus.COMPLETED : TaskStatus.PENDING),
        critical: t.critical || false,
        dueDate: record.exitDate,
        completedAt: record.status === 'Completed' ? record.exitDate : undefined
      }));
      
      // Calculate progress
      const completed = tasks.filter((t: any) => t.status === TaskStatus.COMPLETED).length;
      const progress = Math.round((completed / tasks.length) * 100);
      
      return { ...record, tasks, progress };
    }
    return record;
  });
};

type ViewState = 'dashboard' | 'create' | 'checklist';

function App() {
  const [offboardings, setOffboardings] = useState<OffboardingRecord[]>([]);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  useEffect(() => {
    // Initialize with dummy data suitable for demo
    setOffboardings(hydrateMockData());
  }, []);

  const handleCreateRecord = (newRecord: OffboardingRecord) => {
    setOffboardings(prev => [newRecord, ...prev]);
    setSelectedRecordId(newRecord.id);
    setCurrentView('checklist');
  };

  const handleUpdateRecord = (updatedRecord: OffboardingRecord) => {
    setOffboardings(prev => prev.map(rec => rec.id === updatedRecord.id ? updatedRecord : rec));
  };

  const handleSelectOffboarding = (id: string) => {
    setSelectedRecordId(id);
    setCurrentView('checklist');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'create':
        return (
          <NewOffboarding 
            onSave={handleCreateRecord} 
            onCancel={() => setCurrentView('dashboard')} 
          />
        );
      case 'checklist':
        const record = offboardings.find(o => o.id === selectedRecordId);
        if (!record) return <div>Record not found</div>;
        return (
          <ChecklistView 
            record={record} 
            onUpdateRecord={handleUpdateRecord} 
            onBack={() => setCurrentView('dashboard')} 
          />
        );
      case 'dashboard':
      default:
        return (
          <Dashboard 
            offboardings={offboardings} 
            onCreateNew={() => setCurrentView('create')}
            onSelectOffboarding={handleSelectOffboarding}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900">
      <Sidebar onNavigate={(view) => setCurrentView(view)} />
      <main className="flex-1 overflow-auto relative">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;