import { Role, TaskCategory, TaskStatus, OffboardingTask } from './types';

// Fallback templates in case AI is unavailable or for instant loading
export const BASE_TEMPLATES: Record<Role, Partial<OffboardingTask>[]> = {
  [Role.ENGINEER]: [
    { title: 'Revoke AWS/Cloud Console Access', category: TaskCategory.ACCESS, assignedTo: 'DevOps', critical: true },
    { title: 'Remove from GitHub Organization', category: TaskCategory.ACCESS, assignedTo: 'Eng Manager', critical: true },
    { title: 'Rotate API Keys for Personal Accounts', category: TaskCategory.ACCESS, assignedTo: 'Security', critical: true },
    { title: 'Collect Laptop and YubiKey', category: TaskCategory.HARDWARE, assignedTo: 'IT', critical: false },
    { title: 'Transfer Jira Tickets', category: TaskCategory.KNOWLEDGE, assignedTo: 'Manager', critical: false },
  ],
  [Role.SALES]: [
    { title: 'Revoke Salesforce/CRM Access', category: TaskCategory.ACCESS, assignedTo: 'Sales Ops', critical: true },
    { title: 'Disable Email Account', category: TaskCategory.ACCESS, assignedTo: 'IT', critical: true },
    { title: 'Process Final Commission Payout', category: TaskCategory.FINANCE, assignedTo: 'Finance', critical: false },
    { title: 'Collect Company Phone', category: TaskCategory.HARDWARE, assignedTo: 'IT', critical: false },
    { title: 'Transfer Client Accounts', category: TaskCategory.KNOWLEDGE, assignedTo: 'Manager', critical: true },
  ],
  [Role.MARKETING]: [
    { title: 'Revoke Social Media Admin Access', category: TaskCategory.ACCESS, assignedTo: 'Marketing Lead', critical: true },
    { title: 'Remove from CMS/Website Admin', category: TaskCategory.ACCESS, assignedTo: 'IT', critical: true },
    { title: 'Collect Laptop', category: TaskCategory.HARDWARE, assignedTo: 'IT', critical: false },
  ],
  [Role.EXECUTIVE]: [
    { title: 'Revoke Bank/Financial Access', category: TaskCategory.FINANCE, assignedTo: 'CFO', critical: true },
    { title: 'Board Seat Resignation Signed', category: TaskCategory.COMPLIANCE, assignedTo: 'Legal', critical: true },
    { title: 'Revoke All System Admin Access', category: TaskCategory.ACCESS, assignedTo: 'CTO', critical: true },
  ],
  [Role.OPERATIONS]: [
    { title: 'Revoke Office Admin Access', category: TaskCategory.ACCESS, assignedTo: 'IT', critical: true },
    { title: 'Return Corporate Credit Card', category: TaskCategory.FINANCE, assignedTo: 'Finance', critical: true },
  ]
};

export const MOCK_OFFBOARDINGS: any[] = [
  {
    id: '1',
    employeeName: 'Sarah Jenkins',
    role: Role.ENGINEER,
    department: 'Engineering',
    exitDate: '2023-11-15',
    status: 'Active',
    progress: 45,
    createdAt: '2023-11-01',
    tasks: [] // Populated in App init
  },
  {
    id: '2',
    employeeName: 'Michael Ross',
    role: Role.SALES,
    department: 'Sales',
    exitDate: '2023-10-30',
    status: 'Completed',
    progress: 100,
    createdAt: '2023-10-15',
    tasks: []
  }
];