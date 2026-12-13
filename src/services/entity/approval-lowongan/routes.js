// Entity service: ApprovalLowongan
//   GET  /approval-lowongan?status=need_approval,kadaluarsa&lowonganId=   Get List
//   GET  /approval-lowongan/:approvalId                                   Get Details
//   PUT  /approval-lowongan/:approvalId/status                            Update Status
//   POST /lowongan/:lowonganId/approval                                   Add (lihat lowonganApprovalRouter)
import { Router } from 'express';
import { prisma } from '../../../lib/prisma.js';
import { selectPerusahaan } from '../../../lib/users.js';
import { badRequest, notFound } from '../../../lib/errors.js';
import { STATUS_APPROVAL, normalizeStatus, parseStatusList } from '../../../lib/status.js';

export const approvalLowonganRouter = Router();
// Di-mount di /lowongan/:lowonganId/approval karena relasi Lowongan (1) - ApprovalLowongan (1..*)
export const lowonganApprovalRouter = Router({ mergeParams: true });

const parseId = (raw, name) => {
  const id = Number(raw);
  if (!Number.isInteger(id)) throw badRequest(`${name} harus berupa angka`);
  return id;
};

// Data lowongan beserta data perusahaan pengaju
const includeLowongan = { lowongan: { include: { merchant: { select: selectPerusahaan } } } };

approvalLowonganRouter.get('/', async (req, res) => {
  const { status, lowonganId } = req.query;
  const statuses = parseStatusList(status, STATUS_APPROVAL);
  if (statuses?.invalid.length) throw badRequest(`Status tidak dikenal: ${statuses.invalid.join(', ')}`);

  const list = await prisma.approvalLowongan.findMany({
    where: {
      status: statuses ? { in: statuses.list } : undefined,
      lowongan_id: lowonganId ? Number(lowonganId) : undefined,
    },
    include: includeLowongan,
    orderBy: { created_at: 'desc' },
  });
  res.json(list);
});

approvalLowonganRouter.get('/:approvalId', async (req, res) => {
  const approval = await prisma.approvalLowongan.findUnique({
    where: { id: parseId(req.params.approvalId, 'approvalId') },
    include: includeLowongan,
  });
  if (!approval) throw notFound('Approval lowongan');
  res.json(approval);
});

approvalLowonganRouter.put('/:approvalId/status', async (req, res) => {
  const { adminId, alasanPenolakan } = req.body ?? {};
  const status = normalizeStatus(req.body?.status);
  const allowed = ['DISETUJUI', 'DITOLAK', 'KADALUARSA'];
  if (!allowed.includes(status)) {
    throw badRequest(`status harus salah satu dari: ${allowed.join(', ').toLowerCase()}`);
  }
  if (status === 'DITOLAK' && !alasanPenolakan?.trim()) {
    throw badRequest('Alasan penolakan wajib diisi');
  }

  const approval = await prisma.approvalLowongan.update({
    where: { id: parseId(req.params.approvalId, 'approvalId') },
    data: {
      status,
      admin_id: adminId ? Number(adminId) : undefined,
      alasan_penolakan: status === 'DITOLAK' ? alasanPenolakan.trim() : undefined,
      diputuskan_at: new Date(),
    },
    include: includeLowongan,
  });
  res.json(approval);
});

lowonganApprovalRouter.post('/', async (req, res) => {
  const lowonganId = parseId(req.params.lowonganId, 'lowonganId');
  const lowongan = await prisma.lowongan.findUnique({ where: { id: lowonganId } });
  if (!lowongan) throw notFound('Lowongan');

  const approval = await prisma.approvalLowongan.create({
    data: { lowongan_id: lowonganId, status: 'NEED_APPROVAL' },
  });
  res.status(201).json(approval);
});
