// Portal: lapisan API yang dipakai frontend (Merchant, Super Admin, Job Seeker).
// Di sini session (user dummy) dibaca, lalu diteruskan ke task service Publikasi Lowongan
// atau langsung ke entity service untuk operasi baca.
import { Router } from 'express';
import { dummyAuth, requireRole } from '../middleware/auth.js';
import { listUsers } from '../lib/users.js';
import { notFound } from '../lib/errors.js';
import { publikasiLowongan } from '../services/task/publikasi-lowongan/publikasi-lowongan.service.js';
import { lowonganClient } from '../services/entity/lowongan/client.js';
import { approvalLowonganClient } from '../services/entity/approval-lowongan/client.js';
import { notificationClient } from '../services/utility/notification/client.js';
import { runExpire } from '../jobs/expire.job.js';

export const portalRouter = Router();

// ---------- Umum ----------
// Daftar user dummy, untuk memilih nilai header x-user-id
portalRouter.get('/users', async (_req, res) => res.json(await listUsers()));
portalRouter.get('/me', dummyAuth, (req, res) => res.json(req.user));

// View Lowongan (Job Seeker): hanya lowongan Aktif
portalRouter.get('/lowongan', async (_req, res) => {
  res.json(await lowonganClient.getList({ status: 'aktif' }));
});
portalRouter.get('/lowongan/:id', async (req, res) => {
  const lowongan = await lowonganClient.getDetails(req.params.id);
  if (lowongan.status !== 'AKTIF') throw notFound('Lowongan');
  const { approvals: _approvals, ...publik } = lowongan;
  res.json(publik);
});

// ---------- Merchant ----------
const merchant = Router();
merchant.use(dummyAuth, requireRole('MERCHANT'));

// Daftar Lowongan milik Merchant (termasuk yang Kadaluarsa)
merchant.get('/lowongan', async (req, res) => {
  res.json(await lowonganClient.getList({ merchantId: req.user.id, status: req.query.status }));
});
merchant.get('/lowongan/:id', async (req, res) => {
  const lowongan = await lowonganClient.getDetails(req.params.id);
  if (lowongan.merchant_id !== req.user.id) throw notFound('Lowongan');
  res.json(lowongan);
});
// Add Lowongan
merchant.post('/lowongan', async (req, res) => {
  res.status(201).json(await publikasiLowongan.submit(req.user, req.body ?? {}));
});
// Edit Lowongan (diajukan ulang untuk approval)
merchant.put('/lowongan/:id', async (req, res) => {
  res.json(await publikasiLowongan.resubmit(req.user, req.params.id, req.body ?? {}));
});
// Delete Lowongan
merchant.delete('/lowongan/:id', async (req, res) => {
  res.json(await publikasiLowongan.remove(req.user, req.params.id));
});
merchant.get('/notifikasi', async (req, res) => {
  res.json(await notificationClient.list(req.user.email));
});

// ---------- Super Admin ----------
const admin = Router();
admin.use(dummyAuth, requireRole('SUPER_ADMIN'));

// Daftar Approval Lowongan (default: Need Approval dan Kadaluarsa)
admin.get('/approval-lowongan', async (req, res) => {
  const status = req.query.status ?? 'need_approval,kadaluarsa';
  res.json(await approvalLowonganClient.getList({ status }));
});
admin.get('/approval-lowongan/:id', async (req, res) => {
  res.json(await approvalLowonganClient.getDetails(req.params.id));
});
admin.post('/approval-lowongan/:id/approve', async (req, res) => {
  res.json(await publikasiLowongan.decide(req.user, req.params.id, { keputusan: 'approve' }));
});
admin.post('/approval-lowongan/:id/reject', async (req, res) => {
  res.json(
    await publikasiLowongan.decide(req.user, req.params.id, {
      keputusan: 'reject',
      alasanPenolakan: req.body?.alasanPenolakan,
    }),
  );
});
// Delete Lowongan oleh Super Admin
admin.delete('/lowongan/:id', async (req, res) => {
  res.json(await publikasiLowongan.remove(req.user, req.params.id));
});
// Jalankan cek Kadaluarsa sekarang (untuk demo, tanpa menunggu cron)
admin.post('/jobs/expire', async (_req, res) => res.json(await runExpire()));

portalRouter.use('/merchant', merchant);
portalRouter.use('/admin', admin);
