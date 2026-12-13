// Utility service: Notification
//   POST /notifications  { email, judul, isi, lowonganId? } -> Send
//   GET  /notifications?email=...              -> riwayat (untuk demo)
// Menerima alamat email (bukan merchantId) agar bisa dipakai ulang proses lain.
import { Router } from 'express';
import nodemailer from 'nodemailer';
import { prisma } from '../../../lib/prisma.js';
import { config } from '../../../config.js';
import { badRequest } from '../../../lib/errors.js';

export const notificationRouter = Router();

// Tanpa SMTP_HOST, nodemailer memakai jsonTransport (email tidak benar-benar terkirim)
const transporter = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : nodemailer.createTransport({ jsonTransport: true });

notificationRouter.post('/', async (req, res) => {
  const { email, judul, isi, lowonganId } = req.body ?? {};
  if (!email || !judul || !isi) throw badRequest('email, judul, dan isi wajib diisi');

  await transporter.sendMail({ from: config.smtp.from, to: email, subject: judul, text: isi });
  if (!config.smtp.host) console.log(`[Notification] -> ${email}: ${judul} | ${isi}`);

  const notifikasi = await prisma.notifikasi.create({
    data: { email, judul, isi, lowongan_id: lowonganId ? Number(lowonganId) : null },
  });
  res.status(201).json(notifikasi);
});

notificationRouter.get('/', async (req, res) => {
  const { email } = req.query;
  const list = await prisma.notifikasi.findMany({
    where: email ? { email: String(email) } : undefined,
    orderBy: { created_at: 'desc' },
  });
  res.json(list);
});
