import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { HttpError } from '../lib/http-error.js';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({ message: error.message, details: error.details });
    return;
  }
  if (error instanceof ZodError) {
    res.status(400).json({ message: 'Dados inválidos.', details: error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })) });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    res.status(409).json({ message: 'Já existe um registro com esses dados.' });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    res.status(404).json({ message: 'Registro não encontrado.' });
    return;
  }
  if (error instanceof Error && error.message === 'File too large') {
    res.status(413).json({ message: 'O arquivo excede o limite permitido.' });
    return;
  }
  if (error instanceof Error && error.message.startsWith('Tipo de arquivo')) {
    res.status(400).json({ message: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ message: 'Erro interno do servidor.' });
};
