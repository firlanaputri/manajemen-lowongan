// Task service: Publikasi Lowongan (composition controller)
// Tidak diekspos sebagai endpoint sendiri. Dipanggil oleh portal (lapisan UI/API gateway)
// dan oleh scheduler. Semua akses data lewat entity/micro/utility service.
//
//   submit  -> Verify Fields, Add Lowongan, Add Approval
//   resubmit-> (Edit Lowongan) Verify Fields, Update Lowongan, status Pending Approval, Add Approval baru
//   decide  -> Verify Deadline, Update Status ApprovalLowongan + Lowongan, Send Notification
//   expire  -> Get List, Verify Deadline, Update Status kedua entity, Send Notification
import { lowonganClient } from '../../entity/lowongan/client.js';
import { approvalLowonganClient } from '../../entity/approval-lowongan/client.js';
import { verifyLowonganClient } from '../../microservice/verify-lowongan/client.js';
import { notificationClient } from '../../utility/notification/client.js';
import { findUserById } from '../../../lib/users.js';
import { todayString, toDateString } from '../../../lib/dates.js';
import { AppError, badRequest } from '../../../lib/errors.js';

async function notifyMerchant(lowongan, judul, isi) {
  const merchant = await findUserById(lowongan.merchant_id);
  if (!merchant) return;
  try {
    await notificationClient.send({ email: merchant.email, judul, isi, lowonganId: lowongan.id });
  } catch (err) {
    // Gagal kirim notifikasi tidak membatalkan proses utama
    console.error('[PublikasiLowongan] Gagal kirim notifikasi:', err.message);
  }
}

// "2026-10-25" -> "25-10-2026", format tanggal di notifikasi
const tanggal = (value) => toDateString(value).split('-').reverse().join('-');

// Penandaan Kadaluarsa: lowongan + approval yang masih menunggu
async function markKadaluarsa(lowongan) {
  await lowonganClient.updateStatus(lowongan.id, 'kadaluarsa');
  const pending = await approvalLowonganClient.getList({ lowonganId: lowongan.id, status: 'need_approval' });
  for (const a of pending) {
    await approvalLowonganClient.updateStatus(a.id, { status: 'kadaluarsa' });
  }
  await notifyMerchant(
    lowongan,
    `Lowongan ${lowongan.nama_lowongan} kadaluarsa`,
    `Batas waktu ${tanggal(lowongan.batas_waktu)} sudah lewat. Perbarui batas waktu lewat Edit Lowongan.`,
  );
}

function assertOwner(user, lowongan) {
  if (user.role === 'MERCHANT' && lowongan.merchant_id !== user.id) {
    throw new AppError(403, 'Lowongan ini bukan milik Anda');
  }
}

export const publikasiLowongan = {
  // Sub-proses A: Add Lowongan. actor = user yang melakukan (Merchant sendiri atau Super Admin)
  async submit(merchant, fields, actor = merchant) {
    const { data } = await verifyLowonganClient.verifyFields(fields);
    const lowongan = await lowonganClient.add({
      ...data,
      merchantId: merchant.id, // dari user aktif, bukan input Merchant
      companyName: merchant.nama_perusahaan,
    });
    const approval = await approvalLowonganClient.add(lowongan.id);
    // Ditambahkan Super Admin atas nama Merchant: Merchant diberi tahu
    if (actor.role === 'SUPER_ADMIN') {
      await notifyMerchant(
        lowongan,
        `Lowongan ${lowongan.nama_lowongan} ditambahkan oleh Super Admin`,
        'Super Admin menambahkan lowongan atas nama perusahaan Anda. Status: Pending Approval.',
      );
    }
    return { message: 'Data Lowongan Berhasil Disimpan', lowongan, approval };
  },

  // Edit Lowongan: setiap perubahan diajukan ulang untuk approval
  async resubmit(merchant, lowonganId, fields) {
    const current = await lowonganClient.getDetails(lowonganId);
    assertOwner(merchant, current);

    const merged = { ...current, batas_waktu: toDateString(current.batas_waktu), ...fields };
    const { data } = await verifyLowonganClient.verifyFields(merged);
    await lowonganClient.update(lowonganId, data);
    const lowongan = await lowonganClient.updateStatus(lowonganId, 'pending_approval');

    // Buat approval baru, kecuali masih ada yang menunggu keputusan
    const pending = current.approvals.find((a) => a.status === 'NEED_APPROVAL');
    const approval = pending ?? (await approvalLowonganClient.add(lowonganId));
    // Diubah Super Admin: Merchant pemilik diberi tahu
    if (merchant.role === 'SUPER_ADMIN') {
      await notifyMerchant(
        lowongan,
        `Lowongan ${lowongan.nama_lowongan} diubah oleh Super Admin`,
        'Super Admin mengubah data lowongan ini. Lowongan diajukan ulang dan berstatus Pending Approval.',
      );
    }
    return { message: 'Lowongan berhasil diperbarui dan diajukan ulang', lowongan, approval };
  },

  async remove(user, lowonganId) {
    const lowongan = await lowonganClient.getDetails(lowonganId);
    assertOwner(user, lowongan);
    await lowonganClient.remove(lowonganId);
    // Dihapus Super Admin: Merchant diberi tahu
    if (user.role === 'SUPER_ADMIN') {
      await notifyMerchant(
        lowongan,
        `Lowongan ${lowongan.nama_lowongan} dihapus`,
        'Lowongan dihapus dari sistem oleh Super Admin.',
      );
    }
    return { message: 'Lowongan berhasil dihapus' };
  },

  // Sub-proses B: Approval Lowongan. keputusan = 'approve' | 'reject'
  async decide(admin, approvalId, { keputusan, alasanPenolakan }) {
    const approval = await approvalLowonganClient.getDetails(approvalId);
    if (approval.status === 'KADALUARSA') {
      throw new AppError(422, 'Lowongan Kadaluarsa. Merchant perlu memperbarui deadline lewat Edit Lowongan.');
    }
    if (approval.status !== 'NEED_APPROVAL') {
      throw new AppError(409, `Approval sudah diputuskan (${approval.status})`);
    }
    const { lowongan } = approval;

    if (keputusan === 'reject') {
      if (!alasanPenolakan?.trim()) throw badRequest('Alasan penolakan wajib diisi');
      const updated = await approvalLowonganClient.updateStatus(approvalId, {
        status: 'ditolak',
        adminId: admin.id,
        alasanPenolakan,
      });
      await lowonganClient.updateStatus(lowongan.id, 'ditolak');
      await notifyMerchant(
        lowongan,
        `Lowongan ${lowongan.nama_lowongan} ditolak`,
        `Alasan: ${alasanPenolakan.trim()}`,
      );
      return { message: 'Lowongan ditolak', approval: updated };
    }

    if (keputusan !== 'approve') throw badRequest('keputusan harus "approve" atau "reject"');

    // [Validasi] cek deadline sebelum menayangkan
    const { expired } = await verifyLowonganClient.verifyDeadline(toDateString(lowongan.batas_waktu));
    if (expired) {
      await markKadaluarsa(lowongan);
      throw new AppError(
        422,
        'Lowongan sudah melewati batas waktu dan ditandai Kadaluarsa. Merchant perlu memperbarui deadline.',
      );
    }

    const updated = await approvalLowonganClient.updateStatus(approvalId, { status: 'disetujui', adminId: admin.id });
    await lowonganClient.updateStatus(lowongan.id, 'aktif');
    await notifyMerchant(
      lowongan,
      `Lowongan ${lowongan.nama_lowongan} disetujui`,
      'Lowongan kini berstatus Aktif dan tayang di job portal.',
    );
    return { message: 'Lowongan disetujui dan tayang', approval: updated };
  },

  // Sub-proses C: Penandaan Kadaluarsa otomatis (dipanggil scheduler setiap hari)
  async expire() {
    const kandidat = await lowonganClient.getList({
      status: 'pending_approval,aktif',
      deadlineBefore: todayString(),
    });
    const ditandai = [];
    for (const lowongan of kandidat) {
      const { expired } = await verifyLowonganClient.verifyDeadline(toDateString(lowongan.batas_waktu));
      if (!expired) continue;
      await markKadaluarsa(lowongan);
      ditandai.push(lowongan.id);
    }
    return { diperiksa: kandidat.length, ditandaiKadaluarsa: ditandai };
  },
};
