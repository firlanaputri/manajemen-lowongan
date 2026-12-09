// Microservice: Verify Lowongan
//   POST /lowongan-verifications  -> Verify Fields
//   GET  /lowongan-verifications?batasWaktu=YYYY-MM-DD -> Verify Deadline
import { Router } from 'express';
import { lowonganFieldsSchema } from './schema.js';
import { todayString, toDateString } from '../../../lib/dates.js';
import { badRequest } from '../../../lib/errors.js';

export const verifyLowonganRouter = Router();

verifyLowonganRouter.post('/', (req, res) => {
  const result = lowonganFieldsSchema.safeParse(req.body ?? {});
  if (result.success) return res.json({ valid: true, data: result.data });

  // Satu pesan per field, ditampilkan di bawah field yang bermasalah
  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] ?? '_';
    errors[field] ??= issue.message;
  }
  res.status(400).json({ valid: false, message: 'Lowongan Tidak Berhasil Disimpan', errors });
});

verifyLowonganRouter.get('/', (req, res) => {
  const { batasWaktu } = req.query;
  if (!batasWaktu) throw badRequest('Query batasWaktu wajib diisi');
  const today = todayString();
  const deadline = toDateString(batasWaktu);
  // Lewat deadline = tanggal batas waktu sudah sebelum hari ini
  res.json({ batasWaktu: deadline, hariIni: today, expired: deadline < today });
});
