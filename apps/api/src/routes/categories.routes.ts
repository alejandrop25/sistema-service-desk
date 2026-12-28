import { Router } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();
router.use(authenticate);
const createSchema = z.object({ name: z.string().trim().min(2).max(60), description: z.string().trim().max(255).optional().nullable() });
const updateSchema = z.object({ name: z.string().trim().min(2).max(60).optional(), description: z.string().trim().max(255).optional().nullable(), isActive: z.boolean().optional() }).refine((value) => Object.keys(value).length > 0, 'Informe ao menos um campo.');

router.get('/', async (_req, res) => {
  const items = await prisma.category.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
  res.json({ items });
});
router.get('/admin/all', authorize(Role.ADMIN), async (_req, res) => {
  const items = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  res.json({ items });
});
router.post('/', authorize(Role.ADMIN), validateBody(createSchema), async (req, res) => {
  const item = await prisma.category.create({ data: req.body });
  res.status(201).json({ category: item });
});
router.patch('/:id', authorize(Role.ADMIN), validateBody(updateSchema), async (req, res) => {
  const item = await prisma.category.update({ where: { id: req.params.id }, data: req.body });
  res.json({ category: item });
});

export default router;
