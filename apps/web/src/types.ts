export type Role = 'ADMIN' | 'TECHNICIAN' | 'REQUESTER';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_USER' | 'RESOLVED' | 'CLOSED';
export type Priority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type SlaState = 'OVERDUE' | 'AT_RISK' | 'ON_TRACK' | 'ON_TIME' | 'COMPLETED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive?: boolean;
}

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  isActive?: boolean;
}

export interface Ticket {
  id: string;
  code: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: Priority;
  categoryId: string;
  category: Category;
  requesterId?: string;
  requester: Pick<User, 'id' | 'name' | 'email'>;
  assigneeId?: string | null;
  assignee?: Pick<User, 'id' | 'name' | 'email'> | null;
  firstResponseDueAt: string;
  resolutionDueAt: string;
  firstResponseAt?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  slaState: SlaState;
  _count?: { comments: number; attachments: number };
}

export interface TicketComment {
  id: string;
  body: string;
  isInternal: boolean;
  createdAt: string;
  author: Pick<User, 'id' | 'name' | 'role'>;
}

export interface TicketEvent {
  id: string;
  action: string;
  oldValue?: string | null;
  newValue?: string | null;
  createdAt: string;
  user: Pick<User, 'id' | 'name'>;
}

export interface TicketAttachment {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  uploadedBy: Pick<User, 'id' | 'name'>;
}

export const roleLabels: Record<Role, string> = {
  ADMIN: 'Administrador',
  TECHNICIAN: 'Técnico',
  REQUESTER: 'Solicitante'
};
export const statusLabels: Record<TicketStatus, string> = {
  OPEN: 'Aberto',
  IN_PROGRESS: 'Em andamento',
  WAITING_USER: 'Aguardando usuário',
  RESOLVED: 'Resolvido',
  CLOSED: 'Fechado'
};
export const priorityLabels: Record<Priority, string> = {
  LOW: 'Baixa',
  NORMAL: 'Normal',
  HIGH: 'Alta',
  URGENT: 'Urgente'
};
