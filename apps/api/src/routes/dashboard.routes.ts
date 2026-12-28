import { Router } from 'express';
import { Role, TicketStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middlewares/auth.js';
import { getSlaState } from '../services/sla.service.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const where = req.user!.role === Role.REQUESTER ? { requesterId: req.user!.id } : {};
  const tickets = await prisma.ticket.findMany({ where, include: { category: true, requester: { select: { id: true, name: true } }, assignee: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } });
  const activeStatuses = [TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.WAITING_USER];
  const counts = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === TicketStatus.OPEN).length,
    inProgress: tickets.filter((t) => t.status === TicketStatus.IN_PROGRESS).length,
    waitingUser: tickets.filter((t) => t.status === TicketStatus.WAITING_USER).length,
    resolved: tickets.filter((t) => t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED).length,
    overdue: tickets.filter((t) => getSlaState(t) === 'OVERDUE').length,
    active: tickets.filter((t) => activeStatuses.includes(t.status)).length
  };
  const priorityOrder = ['URGENT', 'HIGH', 'NORMAL', 'LOW'] as const;
  const byPriority = priorityOrder.map((priority) => ({ name: priority, value: tickets.filter((t) => t.priority === priority).length }));
  const statusNames: Record<string, string> = { OPEN: 'Aberto', IN_PROGRESS: 'Em andamento', WAITING_USER: 'Aguardando', RESOLVED: 'Resolvido', CLOSED: 'Fechado' };
  const byStatus = Object.entries(statusNames).map(([key, name]) => ({ name, value: tickets.filter((t) => t.status === key).length }));
  const byCategory = await Promise.all((await prisma.category.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } })).map(async (category) => ({ name: category.name, value: tickets.filter((t) => t.categoryId === category.id).length })));
  const technicianPerformance = req.user!.role === Role.REQUESTER ? [] : await prisma.user.findMany({ where: { role: Role.TECHNICIAN, isActive: true }, select: { id: true, name: true } }).then((users) => users.map((user) => ({ name: user.name, open: tickets.filter((t) => t.assigneeId === user.id && activeStatuses.includes(t.status)).length, resolved: tickets.filter((t) => t.assigneeId === user.id && [TicketStatus.RESOLVED, TicketStatus.CLOSED].includes(t.status)).length })));

  res.json({
    counts,
    byPriority,
    byStatus,
    byCategory,
    technicianPerformance,
    recentTickets: tickets.slice(0, 6).map((ticket) => ({ ...ticket, slaState: getSlaState(ticket) }))
  });
});

export default router;
