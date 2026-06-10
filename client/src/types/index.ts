export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'SUPER_ADMIN' | 'COACH';
  status: 'ACTIVE' | 'DISABLED';
}

export interface StudentAccount {
  academyUsername?: string;
  academyPasswordEncrypted?: string;
  hubUsername?: string;
  hubPasswordEncrypted?: string;
  brokerUsername?: string;
  brokerPasswordEncrypted?: string;
}

export interface Student {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  residence: string;
  track: 'TRADING' | 'AI' | 'CYBERSECURITY';
  registrationDate: string;
  paymentCompleted: boolean;
  coachId: string;
  coach: {
    id: string;
    fullName: string;
  };
  accounts?: StudentAccount;
  createdAt: string;
}

export interface Coach extends User {
  studentCount: number;
}

export interface DashboardStats {
  totalStudents: number;
  newThisMonth: number;
  tradingCount: number;
  aiCount: number;
  cybersecurityCount: number;
}

export interface ChartData {
  name: string;
  value: number;
  color: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  user: { fullName: string };
  action: string;
  entityType: string;
  entityId?: string;
  oldData?: any;
  newData?: any;
  ipAddress?: string;
  createdAt: string;
}

export interface SystemSettings {
  academyUrl: string;
  mentorsHubUrl: string;
  brokerUrl: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: PaginationMeta;
}
