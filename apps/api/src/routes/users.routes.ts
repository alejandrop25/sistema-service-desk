import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Prisma, Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();
router.use(authenticate, authorize(Role.ADMIN));
const createSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.email(), password: z.string().min(8), role: z.nativeEnum(Role) });
const updateSchema = z.object({ name: z.string().trim().min(2).max(100).optional(), role: z.nativeEnum(Role).optional(), isActive: z.boolean().optional(), password: z.string().min(8).optional() }).refine((v) => Object.keys(v).length > 0, 'Informe ao menos um campo.');

router.get('/', async (_req, res) => {
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true }, orderBy: { name: 'asc' } });
  res.json({ items: users });
});

router.post('/', validateBody(createSchema), async (req, res) => {
  const input = req.body as z.infer<typeof createSchema>;
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({ data: { name: input.name, email: input.email.toLowerCase(), passwordHash, role: input.role }, select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true } });
  res.status(201).json({ user });
});

router.patch('/:id', validateBody(updateSchema), async (req, res) => {
  if (req.params.id === req.user!.id && req.body.isActive === false) throw new HttpError(400, 'Você não pode desativar seu próprio usuário.');
  const input = req.body as z.infer<typeof updateSchema>;
  const data: Prisma.UserUncheckedUpdateInput = { name: input.name, role: input.role, isActive: input.isActive };
  if (input.password) data.passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.update({ where: { id: req.params.id }, data, select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true } });
  res.json({ user });
});

export default router;
