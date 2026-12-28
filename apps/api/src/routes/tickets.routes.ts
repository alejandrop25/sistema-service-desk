import { Router } from 'express';
import { Priority, Role, TicketStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';
import { authenticate, staffOnly } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';
import { addComment, canReadTicket, createTicket, getTicketOrThrow, serializeTicket, updateTicket } from '../services/ticket.service.js';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(10).max(5000),
  categoryId: z.string().min(1),
  priority: z.nativeEnum(Priority).default(Priority.NORMAL)
});
const updateSchema = z.object({
  title: z.string().trim().min(5).max(120).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  categoryId: z.string().min(1).optional(),
  priority: z.nativeEnum(Priority).optional(),
  status: z.nativeEnum(TicketStatus).optional(),
  assigneeId: z.string().nullable().optional()
}).refine((value) => Object.keys(value).length > 0, 'Informe ao menos um campo para atualizar.');
const commentSchema = z.object({ body: z.string().trim().min(1).max(3000), isInternal: z.boolean().default(false) });

router.get('/', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 10));
  const status = typeof req.query.status === 'string' && Object.values(TicketStatus).includes(req.query.status as TicketStatus) ? req.query.status as TicketStatus : undefined;
  const priority = typeof req.query.priority === 'string' && Object.values(Priority).includes(req.query.priority as Priority) ? req.query.priority as Priority : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined;
  const where = {
    ...(req.user!.role === Role.REQUESTER ? { requesterId: req.user!.id } : {}),
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(search ? { OR: [{ code: { contains: search, mode: 'insensitive' as const } }, { title: { contains: search, mode: 'insensitive' as const } }] } : {})
  };
  const [items, total] = await Promise.all([
    prisma.ticket.findMany({ where, include: { category: true, requester: { select: { id: true, name: true } }, assignee: { select: { id: true, name: true } }, _count: { select: { comments: true, attachments: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
    prisma.ticket.count({ where })
  ]);
  res.json({ items: items.map(serializeTicket), pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } });
});

router.post('/', validateBody(createSchema), async (req, res) => {
  const ticket = await createTicket(req.body as z.infer<typeof createSchema>, req.user!.id);
  res.status(201).json({ ticket });
});

router.get('/assignees', staffOnly, async (_req, res) => {
  const items = await prisma.user.findMany({ where: { role: { in: [Role.ADMIN, Role.TECHNICIAN] }, isActive: true }, select: { id: true, name: true, email: true, role: true, isActive: true }, orderBy: { name: 'asc' } });
  res.json({ items });
});

router.get('/:id', async (req, res) => {
  const ticket = await getTicketOrThrow(req.params.id);
  if (!canReadTicket(req.user!, ticket)) throw new HttpError(403, 'Você não pode visualizar este chamado.');
  const [comments, events, attachments] = await Promise.all([
    prisma.ticketComment.findMany({ where: { ticketId: ticket.id, ...(req.user!.role === Role.REQUESTER ? { isInternal: false } : {}) }, include: { author: { select: { id: true, name: true, role: true } } }, orderBy: { createdAt: 'asc' } }),
    prisma.ticketEvent.findMany({ where: { ticketId: ticket.id, ...(req.user!.role === Role.REQUESTER ? { action: { not: 'NOTA_INTERNA_ADICIONADA' } } : {}) }, include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } }),
    prisma.ticketAttachment.findMany({ where: { ticketId: ticket.id }, include: { uploadedBy: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } })
  ]);
  res.json({ ticket: serializeTicket(ticket), comments, events, attachments: attachments.map(({ storedName, ...item }) => item) });
});

router.patch('/:id', staffOnly, validateBody(updateSchema), async (req, res) => {
  const ticket = await updateTicket(req.params.id, req.body as z.infer<typeof updateSchema>, req.user!.id);
  res.json({ ticket });
});

router.post('/:id/comments', validateBody(commentSchema), async (req, res) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id } });
  if (!ticket) throw new HttpError(404, 'Chamado não encontrado.');
  if (!canReadTicket(req.user!, ticket)) throw new HttpError(403, 'Você não pode comentar neste chamado.');
  const input = req.body as z.infer<typeof commentSchema>;
  const comment = await addComment(ticket.id, req.user!.id, input.body, input.isInternal, req.user!.role);
  res.status(201).json({ comment });
});

export default router;
