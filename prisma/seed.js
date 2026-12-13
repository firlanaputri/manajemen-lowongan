// Seed data dummy: 2 Merchant, 1 Super Admin, dan beberapa contoh lowongan
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function hariDariSekarang(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
}

async function main() {
  // Kosongkan tabel dan reset id agar id user selalu 1, 2, 3
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE notifikasi, approval_lowongan, lowongan, users RESTART IDENTITY CASCADE',
  );

  const merchantA = await prisma.user.create({
    data: {
      nama: 'Budi (HR)',
      email: 'hr@majujaya.co.id',
      role: 'MERCHANT',
      nama_perusahaan: 'PT Maju Jaya',
      industri_perusahaan: 'Teknologi Informasi',
      email_perusahaan: 'info@majujaya.co.id',
      telp_perusahaan: '021-5551234',
      alamat_perusahaan: 'Jl. Jend. Sudirman No. 45, Jakarta Selatan',
    },
  });
  const merchantB = await prisma.user.create({
    data: {
      nama: 'Sari (HR)',
      email: 'hr@sinarteknologi.id',
      role: 'MERCHANT',
      nama_perusahaan: 'CV Sinar Teknologi',
      industri_perusahaan: 'Manufaktur',
      email_perusahaan: 'kontak@sinarteknologi.id',
      telp_perusahaan: '031-7778899',
      alamat_perusahaan: 'Jl. Raya Darmo No. 12, Surabaya',
    },
  });
  await prisma.user.create({
    data: { nama: 'Super Admin', email: 'admin@jobvacancy.local', role: 'SUPER_ADMIN' },
  });

  // Lowongan menunggu approval
  await prisma.lowongan.create({
    data: {
      merchant_id: merchantA.id,
      nama_perusahaan: merchantA.nama_perusahaan,
      nama_lowongan: 'Backend Developer (Node.js)',
      jumlah_lowongan: 2,
      industri_lowongan: 'Teknologi Informasi',
      batas_waktu: hariDariSekarang(30),
      gaji_minimum: 8000000,
      gaji_maksimum: 12000000,
      jenis_pekerjaan: 'Full Time',
      sistem_kerja: 'Hybrid',
      lokasi: 'Surabaya',
      deskripsi_lowongan: 'Membangun REST API dengan Express dan PostgreSQL.',
      approvals: { create: { status: 'NEED_APPROVAL' } },
    },
  });

  // Lowongan yang deadline-nya sudah lewat tapi belum ditandai (untuk demo job Kadaluarsa)
  await prisma.lowongan.create({
    data: {
      merchant_id: merchantB.id,
      nama_perusahaan: merchantB.nama_perusahaan,
      nama_lowongan: 'UI/UX Designer',
      batas_waktu: hariDariSekarang(-2),
      jenis_pekerjaan: 'Kontrak',
      sistem_kerja: 'WFH',
      deskripsi_lowongan: 'Merancang tampilan aplikasi web dan mobile.',
      approvals: { create: { status: 'NEED_APPROVAL' } },
    },
  });

  console.log('Seed selesai: 3 user dummy (id 1-2 Merchant, id 3 Super Admin) dan 2 lowongan.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
