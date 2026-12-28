import { Prisma, Priority, Role, TicketStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';
import { getDeadlines, getSlaState } from './sla.service.js';

export const ticketInclude = {
  category: true,
  requester: { select: { id: true, name: true, email: true } },
  assignee: { select: { id: true, name: true, email: true } },
  _count: { select: { comments: true, attachments: true } }
};

export function canReadTicket(user: { id: string; role: Role }, ticket: { requesterId: string }) {
  return user.role !== Role.REQUESTER || ticket.requesterId === user.id;
}

export async function getTicketOrThrow(id: string) {
  const ticket = await prisma.ticket.findUnique({ where: { id }, include: ticketInclude });
  if (!ticket) throw new HttpError(404, 'Chamado não encontrado.');
  return ticket;
}

export function serializeTicket<T extends { resolutionDueAt: Date; status: string; resolvedAt: Date | null; firstResponseDueAt?: Date; firstResponseAt?: Date | null }>(ticket: T) {
  return { ...ticket, slaState: getSlaState(ticket) };
}

export async function createTicket(input: {
  title: string; description: string; categoryId: string; priority: Priority;
}, userId: string) {
  const category = await prisma.category.findFirst({ where: { id: input.categoryId, isActive: true } });
  if (!category) throw new HttpError(400, 'Categoria inválida ou inativa.');
  const deadlines = await getDeadlines(input.priority);
  const code = `RD-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 90 + 10)}`;
  const ticket = await prisma.ticket.create({
    data: { ...input, code, requesterId: userId, ...deadlines },
    include: ticketInclude
  });
  await prisma.ticketEvent.create({ data: { action: 'CHAMADO_CRIADO', newValue: ticket.status, ticketId: ticket.id, userId } });
  return serializeTicket(ticket);
}

export async function updateTicket(id: string, input: {
  title?: string; description?: string; categoryId?: string; priority?: Priority; status?: TicketStatus; assigneeId?: string | null;
}, userId: string) {
  const current = await prisma.ticket.findUnique({ where: { id } });
  if (!current) throw new HttpError(404, 'Chamado não encontrado.');

  if (input.categoryId) {
    const category = await prisma.category.findFirst({ where: { id: input.categoryId, isActive: true } });
    if (!category) throw new HttpError(400, 'Categoria inválida ou inativa.');
  }
  if (input.assigneeId) {
    const assignee = await prisma.user.findFirst({ where: { id: input.assigneeId, role: { in: [Role.ADMIN, Role.TECHNICIAN] }, isActive: true } });
    if (!assignee) throw new HttpError(400, 'Técnico inválido ou inativo.');
  }

  const data: Prisma.TicketUncheckedUpdateInput = { ...input };
  if (input.status === TicketStatus.RESOLVED || input.status === TicketStatus.CLOSED) {
    data.resolvedAt = new Date();
    if (!current.firstResponseAt) data.firstResponseAt = new Date();
  }
  else if (input.status && input.status !== current.status) data.resolvedAt = null;
  if (input.status === TicketStatus.IN_PROGRESS && !current.firstResponseAt) data.firstResponseAt = new Date();

  if (input.priority && input.priority !== current.priority) {
    Object.assign(data, await getDeadlines(input.priority, current.createdAt));
  }

  const fields = ['title', 'description', 'categoryId', 'priority', 'status', 'assigneeId'] as const;
  const events = fields
    .filter((field) => input[field] !== undefined && input[field] !== current[field])
    .map((field) => ({
      action: `CAMPO_ATUALIZADO:${field}`,
      oldValue: String(current[field] ?? ''),
      newValue: String(input[field] ?? ''),
      ticketId: id,
      userId
    }));

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.ticket.update({ where: { id }, data, include: ticketInclude });
    if (events.length) await tx.ticketEvent.createMany({ data: events });
    return result;
  });
  return serializeTicket(updated);
}

export async function addComment(id: string, userId: string, body: string, isInternal: boolean, role: Role) {
  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) throw new HttpError(404, 'Chamado não encontrado.');
  if (isInternal && role === Role.REQUESTER) throw new HttpError(403, 'Solicitantes não podem criar notas internas.');
  if (role !== Role.REQUESTER && !ticket.firstResponseAt) {
    await prisma.ticket.update({ where: { id }, data: { firstResponseAt: new Date() } });
  }
  const comment = await prisma.ticketComment.create({
    data: { ticketId: id, authorId: userId, body, isInternal },
    include: { author: { select: { id: true, name: true, role: true } } }
  });
  await prisma.ticketEvent.create({
    data: { action: isInternal ? 'NOTA_INTERNA_ADICIONADA' : 'COMENTARIO_ADICIONADO', ticketId: id, userId }
  });
  return comment;
}
