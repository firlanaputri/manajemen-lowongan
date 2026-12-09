-- Data dummy Manajemen Lowongan. Jalankan setelah schema.sql (atau setelah migrate).
-- Sama dengan prisma/seed.js: kosongkan tabel lalu isi ulang.
TRUNCATE TABLE notifikasi, approval_lowongan, lowongan, users RESTART IDENTITY CASCADE;

INSERT INTO users (nama, email, role, nama_perusahaan) VALUES
  ('Budi (HR)',   'hr@majujaya.co.id',      'MERCHANT',    'PT Maju Jaya'),        -- id 1
  ('Sari (HR)',   'hr@sinarteknologi.id',   'MERCHANT',    'CV Sinar Teknologi'),  -- id 2
  ('Super Admin', 'admin@jobvacancy.local', 'SUPER_ADMIN', NULL);                  -- id 3

-- Lowongan 1: menunggu approval, deadline 30 hari lagi
INSERT INTO lowongan (merchant_id, nama_perusahaan, nama_lowongan, jumlah_lowongan, industri_lowongan,
  batas_waktu, gaji_minimum, gaji_maksimum, jenis_pekerjaan, sistem_kerja, lokasi, deskripsi_lowongan,
  status, updated_at)
VALUES (1, 'PT Maju Jaya', 'Backend Developer (Node.js)', 2, 'Teknologi Informasi',
  CURRENT_DATE + 30, 8000000, 12000000, 'Full Time', 'Hybrid', 'Surabaya',
  'Membangun REST API dengan Express dan PostgreSQL.', 'PENDING_APPROVAL', NOW());

-- Lowongan 2: deadline sudah lewat 2 hari (untuk demo job Kadaluarsa)
INSERT INTO lowongan (merchant_id, nama_perusahaan, nama_lowongan, batas_waktu, jenis_pekerjaan,
  sistem_kerja, deskripsi_lowongan, status, updated_at)
VALUES (2, 'CV Sinar Teknologi', 'UI/UX Designer', CURRENT_DATE - 2, 'Kontrak', 'WFH',
  'Merancang tampilan aplikasi web dan mobile.', 'PENDING_APPROVAL', NOW());

INSERT INTO approval_lowongan (lowongan_id, status) VALUES (1, 'NEED_APPROVAL'), (2, 'NEED_APPROVAL');
