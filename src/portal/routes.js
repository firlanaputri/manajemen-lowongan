// Portal: lapisan API yang dipakai frontend (Merchant, Super Admin, Job Seeker).
// User aktif langsung diambil dari database (tanpa autentikasi), lalu diteruskan ke
// task service Publikasi Lowongan atau langsung ke entity service untuk operasi baca.
import { Router } from 'express';
import { currentUser } from '../middleware/current-user.js';
import { badRequest, notFound } from '../lib/errors.js';
import { findUserById, listMerchants } from '../lib/users.js';
import { publikasiLowongan } from '../services/task/publikasi-lowongan/publikasi-lowongan.service.js';
import { lowonganClient } from '../services/entity/lowongan/client.js';
import { approvalLowonganClient } from '../services/entity/approval-lowongan/client.js';
import { notificationClient } from '../services/utility/notification/client.js';
import { runExpire } from '../jobs/expire.job.js';

export const portalRouter = Router();

// ---------- Umum ----------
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

// Daftar Merchant untuk pilihan "Masuk sebagai" di Portal Merchant (tanpa autentikasi)
portalRouter.get('/merchants', async (_req, res) => {
  res.json(await listMerchants());
});

// ---------- Merchant ----------
const merchant = Router();
merchant.use(currentUser('MERCHANT'));
merchant.get('/me', (req, res) => res.json(req.user));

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
admin.use(currentUser('SUPER_ADMIN'));
admin.get('/me', (req, res) => res.json(req.user));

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
// ---------- Super Admin: Manajemen Lowongan ----------
// Alurnya sama dengan Merchant (lowongan tetap masuk Approval Lowongan), hanya saja
// Super Admin memilih Merchant pemilik lowongan lewat field "Nama Perusahaan".
admin.get('/merchants', async (_req, res) => {
  res.json(await listMerchants());
});
admin.get('/lowongan', async (req, res) => {
  res.json(await lowonganClient.getList({ status: req.query.status }));
});
admin.get('/lowongan/:id', async (req, res) => {
  res.json(await lowonganClient.getDetails(req.params.id));
});
admin.post('/lowongan', async (req, res) => {
  const { merchantId, ...fields } = req.body ?? {};
  const merchantUser = Number.isInteger(Number(merchantId)) && merchantId ? await findUserById(merchantId) : null;
  if (!merchantUser || merchantUser.role !== 'MERCHANT') {
    throw badRequest('Nama Perusahaan wajib dipilih', { merchant_id: 'Nama Perusahaan wajib dipilih' });
  }
  res.status(201).json(await publikasiLowongan.submit(merchantUser, fields, req.user));
});
// Edit oleh Super Admin: diajukan ulang untuk approval, pemilik (Merchant) tidak berubah
admin.put('/lowongan/:id', async (req, res) => {
  const { merchantId: _ignored, ...fields } = req.body ?? {};
  res.json(await publikasiLowongan.resubmit(req.user, req.params.id, fields));
});
// Delete Lowongan oleh Super Admin (Merchant pemilik diberi notifikasi)
admin.delete('/lowongan/:id', async (req, res) => {
  res.json(await publikasiLowongan.remove(req.user, req.params.id));
});
// Jalankan cek Kadaluarsa sekarang (untuk demo, tanpa menunggu cron)
admin.post('/jobs/expire', async (_req, res) => res.json(await runExpire()));

portalRouter.use('/merchant', merchant);
portalRouter.use('/admin', admin);
