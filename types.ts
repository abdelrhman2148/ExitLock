export enum Role {
  ENGINEER = 'Engineer',
  SALES = 'Sales',
  MARKETING = 'Marketing',
  EXECUTIVE = 'Executive',
  OPERATIONS = 'Operations'
}

export enum TaskCategory {
  ACCESS = 'Access & Security',
  HARDWARE = 'Hardware & Assets',
  FINANCE = 'Finance & Payroll',
  KNOWLEDGE = 'Knowledge Transfer',
  COMPLIANCE = 'Legal & Compliance'
}

export enum TaskStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  SKIPPED = 'SKIPPED'
}

export interface OffboardingTask {
  id: string;
  title: string;
  category: TaskCategory;
  assignedTo: string; // e.g., "IT", "HR", "Manager"
  dueDate?: string;
  status: TaskStatus;
  completedAt?: string;
  completedBy?: string;
  critical: boolean; // Highlights high-risk items
}

export interface OffboardingRecord {
  id: string;
  employeeName: string;
  role: Role;
  department: string;
  exitDate: string;
  tasks: OffboardingTask[];
  status: 'Active' | 'Completed' | 'Draft';
  progress: number; // 0-100
  createdAt: string;
}

export interface DashboardStats {
  activeCount: number;
  completedCount: number;
  riskScore: number; // 0-100 based on overdue critical tasks
}