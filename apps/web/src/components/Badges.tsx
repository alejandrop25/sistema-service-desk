import type { Priority, SlaState, TicketStatus } from '../types';
import { priorityLabels, statusLabels } from '../types';

const statusStyles: Record<TicketStatus, string> = {
  OPEN: 'bg-sky-50 text-sky-700 ring-sky-200',
  IN_PROGRESS: 'bg-violet-50 text-violet-700 ring-violet-200',
  WAITING_USER: 'bg-amber-50 text-amber-700 ring-amber-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-600 ring-slate-200'
};
const priorityStyles: Record<Priority, string> = {
  LOW: 'bg-slate-100 text-slate-600 ring-slate-200',
  NORMAL: 'bg-blue-50 text-blue-700 ring-blue-200',
  HIGH: 'bg-orange-50 text-orange-700 ring-orange-200',
  URGENT: 'bg-rose-50 text-rose-700 ring-rose-200'
};
const slaLabels: Record<SlaState, string> = { OVERDUE: 'Atrasado', AT_RISK: 'Em risco', ON_TRACK: 'No prazo', ON_TIME: 'Concluído no prazo', COMPLETED: 'Concluído' };
const slaStyles: Record<SlaState, string> = { OVERDUE: 'bg-rose-50 text-rose-700 ring-rose-200', AT_RISK: 'bg-amber-50 text-amber-700 ring-amber-200', ON_TRACK: 'bg-emerald-50 text-emerald-700 ring-emerald-200', ON_TIME: 'bg-emerald-50 text-emerald-700 ring-emerald-200', COMPLETED: 'bg-slate-100 text-slate-600 ring-slate-200' };

export function StatusBadge({ status }: { status: TicketStatus }) { return <span className={`badge ${statusStyles[status]}`}>{statusLabels[status]}</span>; }
export function PriorityBadge({ priority }: { priority: Priority }) { return <span className={`badge ${priorityStyles[priority]}`}>{priorityLabels[priority]}</span>; }
export function SlaBadge({ state }: { state: SlaState }) { return <span className={`badge ${slaStyles[state]}`}>{slaLabels[state]}</span>; }
