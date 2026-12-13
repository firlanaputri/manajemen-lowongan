import express from 'express';
import { lowonganRouter } from './services/entity/lowongan/routes.js';
import { approvalLowonganRouter, lowonganApprovalRouter } from './services/entity/approval-lowongan/routes.js';
import { verifyLowonganRouter } from './services/microservice/verify-lowongan/routes.js';
import { notificationRouter } from './services/utility/notification/routes.js';
import { portalRouter } from './portal/routes.js';
import { errorHandler } from './middleware/error-handler.js';
import { runExpire } from './jobs/expire.job.js';

export const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Service layer (REST, /api/v1). Bisa dipisah jadi proses sendiri-sendiri.
const v1 = express.Router();
v1.use('/lowongan/:lowonganId/approval', lowonganApprovalRouter); // ApprovalLowongan: Add
v1.use('/lowongan', lowonganRouter); //                              Entity service
v1.use('/approval-lowongan', approvalLowonganRouter); //            Entity service
v1.use('/lowongan-verifications', verifyLowonganRouter); //         Microservice
v1.use('/notifications', notificationRouter); //                    Utility service
app.use('/api/v1', v1);

// Portal untuk frontend (memakai task service Publikasi Lowongan)
app.use('/portal', portalRouter);

// Vercel Cron (lihat vercel.json): pengganti node-cron saat berjalan serverless.
// Vercel mengirim header "Authorization: Bearer <CRON_SECRET>".
app.get('/api/cron/expire', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.get('authorization') !== `Bearer ${secret}`) {
    return res.status(401).json({ message: 'Tidak diizinkan' });
  }
  res.json(await runExpire());
});

app.use((_req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));
app.use(errorHandler);
