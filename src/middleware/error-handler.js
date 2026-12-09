import { AppError } from '../lib/errors.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, errors: err.details });
  }
  // Prisma: record tidak ditemukan
  if (err?.code === 'P2025') {
    return res.status(404).json({ message: 'Data tidak ditemukan' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Body JSON tidak valid' });
  }
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan server' });
}
