// Akses data user. Modul login/profile di luar scope, jadi cukup baca tabel users.
import { prisma } from './prisma.js';

export const findUserById = (id) => prisma.user.findUnique({ where: { id: Number(id) } });
export const findFirstUserByRole = (role) => prisma.user.findFirst({ where: { role }, orderBy: { id: 'asc' } });

// Data perusahaan Merchant untuk bagian "Detail Perusahaan" (tanpa nama/email pribadi user)
export const selectPerusahaan = {
  nama_perusahaan: true,
  industri_perusahaan: true,
  email_perusahaan: true,
  telp_perusahaan: true,
  alamat_perusahaan: true,
};

// Daftar Merchant (untuk pilihan "Nama Perusahaan" saat Super Admin menambah lowongan)
export const listMerchants = () =>
  prisma.user.findMany({
    where: { role: 'MERCHANT' },
    select: { id: true, ...selectPerusahaan },
    orderBy: { nama_perusahaan: 'asc' },
  });
