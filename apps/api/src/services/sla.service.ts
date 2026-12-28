import { Priority } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export async function getDeadlines(priority: Priority, from = new Date()) {
  const policy = await prisma.slaPolicy.findUnique({ where: { priority } });
  const fallback: Record<Priority, { firstResponseMinutes: number; resolutionMinutes: number }> = {
    LOW: { firstResponseMinutes: 480, resolutionMinutes: 2880 },
    NORMAL: { firstResponseMinutes: 240, resolutionMinutes: 1440 },
    HIGH: { firstResponseMinutes: 60, resolutionMinutes: 480 },
    URGENT: { firstResponseMinutes: 15, resolutionMinutes: 120 }
  };
  const values = policy ?? fallback[priority];
  return {
    firstResponseDueAt: new Date(from.getTime() + values.firstResponseMinutes * 60_000),
    resolutionDueAt: new Date(from.getTime() + values.resolutionMinutes * 60_000)
  };
}

export function getSlaState(ticket: { resolutionDueAt: Date; status: string; resolvedAt: Date | null; firstResponseDueAt?: Date; firstResponseAt?: Date | null }) {
  if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
    const resolutionOnTime = Boolean(ticket.resolvedAt && ticket.resolvedAt <= ticket.resolutionDueAt);
    const responseOnTime = !ticket.firstResponseAt || !ticket.firstResponseDueAt || ticket.firstResponseAt <= ticket.firstResponseDueAt;
    return resolutionOnTime && responseOnTime ? 'ON_TIME' : 'COMPLETED';
  }
  if (ticket.firstResponseDueAt && !ticket.firstResponseAt && ticket.firstResponseDueAt.getTime() < Date.now()) return 'OVERDUE';
  const remainingMs = ticket.resolutionDueAt.getTime() - Date.now();
  if (remainingMs < 0) return 'OVERDUE';
  if (remainingMs <= 60 * 60 * 1000) return 'AT_RISK';
  return 'ON_TRACK';
}
