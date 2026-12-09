import express from 'express';
import { lowonganRouter } from './services/entity/lowongan/routes.js';
import { approvalLowonganRouter, lowonganApprovalRouter } from './services/entity/approval-lowongan/routes.js';
import { verifyLowonganRouter } from './services/microservice/verify-lowongan/routes.js';
import { notificationRouter } from './services/utility/notification/routes.js';
import { portalRouter } from './portal/routes.js';
import { errorHandler } from './middleware/error-handler.js';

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

app.use((_req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));
app.use(errorHandler);
