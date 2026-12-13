// Entity service: Lowongan
// Hanya menyimpan dan mengembalikan data, tanpa logika approval (loose coupling).
//   GET    /lowongan?merchantId=&status=aktif,kadaluarsa&deadlineBefore=YYYY-MM-DD  Get List
//   GET    /lowongan/:lowonganId                                                   Get Details
//   POST   /lowongan                                                               Add
//   PUT    /lowongan/:lowonganId                                                   Update (Edit Lowongan)
//   PUT    /lowongan/:lowonganId/status                                            Update Status
//   DELETE /lowongan/:lowonganId                                                   Delete
import { Router } from 'express';
import { prisma } from '../../../lib/prisma.js';
import { selectPerusahaan } from '../../../lib/users.js';
import { badRequest, notFound } from '../../../lib/errors.js';
import { STATUS_LOWONGAN, normalizeStatus, parseStatusList } from '../../../lib/status.js';

export const lowonganRouter = Router();

const FIELDS = [
  'nama_lowongan', 'jumlah_lowongan', 'industri_lowongan', 'batas_waktu', 'gaji_minimum',
  'gaji_maksimum', 'jenis_pekerjaan', 'sistem_kerja', 'lokasi', 'deskripsi_lowongan',
];

// Ambil hanya field form dari body, ubah batas_waktu ke Date
function pickFields(body) {
  const data = {};
  for (const f of FIELDS) if (body[f] !== undefined) data[f] = body[f];
  if (data.batas_waktu) data.batas_waktu = new Date(String(data.batas_waktu).slice(0, 10));
  return data;
}

const parseId = (raw) => {
  const id = Number(raw);
  if (!Number.isInteger(id)) throw badRequest('lowonganId harus berupa angka');
  return id;
};

lowonganRouter.get('/', async (req, res) => {
  const { merchantId, status, deadlineBefore } = req.query;
  const statuses = parseStatusList(status, STATUS_LOWONGAN);
  if (statuses?.invalid.length) throw badRequest(`Status tidak dikenal: ${statuses.invalid.join(', ')}`);

  const list = await prisma.lowongan.findMany({
    where: {
      merchant_id: merchantId ? Number(merchantId) : undefined,
      status: statuses ? { in: statuses.list } : undefined,
      batas_waktu: deadlineBefore ? { lt: new Date(String(deadlineBefore)) } : undefined,
    },
    orderBy: { created_at: 'desc' },
  });
  res.json(list);
});

lowonganRouter.get('/:lowonganId', async (req, res) => {
  const lowongan = await prisma.lowongan.findUnique({
    where: { id: parseId(req.params.lowonganId) },
    include: {
      approvals: { orderBy: { created_at: 'desc' } },
      merchant: { select: selectPerusahaan },
    },
  });
  if (!lowongan) throw notFound('Lowongan');
  res.json(lowongan);
});

lowonganRouter.post('/', async (req, res) => {
  const { merchantId, companyName } = req.body ?? {};
  if (!merchantId || !companyName) throw badRequest('merchantId dan companyName wajib diisi');
  const lowongan = await prisma.lowongan.create({
    data: {
      ...pickFields(req.body),
      merchant_id: Number(merchantId),
      nama_perusahaan: companyName,
      status: 'PENDING_APPROVAL',
    },
  });
  res.status(201).json(lowongan);
});

lowonganRouter.put('/:lowonganId', async (req, res) => {
  const lowongan = await prisma.lowongan.update({
    where: { id: parseId(req.params.lowonganId) },
    data: pickFields(req.body ?? {}),
  });
  res.json(lowongan);
});

lowonganRouter.put('/:lowonganId/status', async (req, res) => {
  const status = normalizeStatus(req.body?.status);
  if (!STATUS_LOWONGAN.includes(status)) {
    throw badRequest(`status harus salah satu dari: ${STATUS_LOWONGAN.join(', ').toLowerCase()}`);
  }
  const lowongan = await prisma.lowongan.update({
    where: { id: parseId(req.params.lowonganId) },
    data: { status },
  });
  res.json(lowongan);
});

lowonganRouter.delete('/:lowonganId', async (req, res) => {
  await prisma.lowongan.delete({ where: { id: parseId(req.params.lowonganId) } });
  res.status(204).end();
});
