import { Router } from 'express';
import { Priority, Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { HttpError } from '../lib/http-error.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();
router.use(authenticate);
const schema = z.object({ firstResponseMinutes: z.number().int().min(1).max(100000), resolutionMinutes: z.number().int().min(1).max(100000) });
router.get('/', authorize(Role.ADMIN), async (_req, res) => {
  const items = await prisma.slaPolicy.findMany({ orderBy: { priority: 'asc' } });
  res.json({ items });
});
router.put('/:priority', authorize(Role.ADMIN), validateBody(schema), async (req, res) => {
  if (!Object.values(Priority).includes(req.params.priority as Priority)) throw new HttpError(400, 'Prioridade inválida.');
  const priority = req.params.priority as Priority;
  const item = await prisma.slaPolicy.upsert({ where: { priority }, update: req.body, create: { priority, ...req.body } });
  res.json({ policy: item });
});
export default router;
