import { Router } from 'express';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import multer from 'multer';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';
import { authenticate } from '../middlewares/auth.js';
import { canReadTicket } from '../services/ticket.service.js';

const router = Router();
router.use(authenticate);
const uploadPath = path.resolve(process.cwd(), env.UPLOAD_DIR);
fs.mkdirSync(uploadPath, { recursive: true });
const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain']);
const upload = multer({
  storage: multer.diskStorage({ destination: uploadPath, filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`) }),
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => allowed.has(file.mimetype) ? cb(null, true) : cb(new Error('Tipo de arquivo não permitido. Envie imagem, PDF ou TXT.'))
});

router.post('/tickets/:ticketId/attachments', upload.single('file'), async (req, res) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.ticketId } });
  if (!ticket) throw new HttpError(404, 'Chamado não encontrado.');
  if (!canReadTicket(req.user!, ticket)) throw new HttpError(403, 'Você não pode anexar arquivos a este chamado.');
  if (!req.file) throw new HttpError(400, 'Selecione um arquivo.');
  const attachment = await prisma.ticketAttachment.create({
    data: { originalName: req.file.originalname, storedName: req.file.filename, mimeType: req.file.mimetype, size: req.file.size, ticketId: ticket.id, uploadedById: req.user!.id },
    select: { id: true, originalName: true, mimeType: true, size: true, ticketId: true, createdAt: true, uploadedBy: { select: { id: true, name: true } } }
  });
  await prisma.ticketEvent.create({ data: { action: 'ANEXO_ADICIONADO', newValue: attachment.originalName, ticketId: ticket.id, userId: req.user!.id } });
  res.status(201).json({ attachment });
});

router.get('/:id/download', async (req, res) => {
  const attachment = await prisma.ticketAttachment.findUnique({ where: { id: req.params.id }, include: { ticket: true } });
  if (!attachment) throw new HttpError(404, 'Anexo não encontrado.');
  if (!canReadTicket(req.user!, attachment.ticket)) throw new HttpError(403, 'Você não pode baixar este arquivo.');
  const filePath = path.join(uploadPath, path.basename(attachment.storedName));
  if (!fs.existsSync(filePath)) throw new HttpError(404, 'Arquivo não encontrado no armazenamento.');
  res.download(filePath, attachment.originalName);
});

export default router;
