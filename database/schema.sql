-- Schema database Manajemen Lowongan (PostgreSQL)
-- Sama dengan prisma/migrations. Pakai file ini hanya jika TIDAK menjalankan 'npm run db:migrate'.

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('MERCHANT', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "StatusLowongan" AS ENUM ('PENDING_APPROVAL', 'AKTIF', 'DITOLAK', 'KADALUARSA');

-- CreateEnum
CREATE TYPE "StatusApproval" AS ENUM ('NEED_APPROVAL', 'DISETUJUI', 'DITOLAK', 'KADALUARSA');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "nama_perusahaan" TEXT,
    "industri_perusahaan" TEXT,
    "email_perusahaan" TEXT,
    "telp_perusahaan" TEXT,
    "alamat_perusahaan" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lowongan" (
    "id" SERIAL NOT NULL,
    "merchant_id" INTEGER NOT NULL,
    "nama_perusahaan" TEXT NOT NULL,
    "nama_lowongan" TEXT NOT NULL,
    "jumlah_lowongan" INTEGER,
    "industri_lowongan" TEXT,
    "batas_waktu" DATE NOT NULL,
    "gaji_minimum" INTEGER,
    "gaji_maksimum" INTEGER,
    "jenis_pekerjaan" TEXT NOT NULL,
    "sistem_kerja" TEXT NOT NULL,
    "lokasi" TEXT,
    "deskripsi_lowongan" TEXT NOT NULL,
    "status" "StatusLowongan" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lowongan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval_lowongan" (
    "id" SERIAL NOT NULL,
    "lowongan_id" INTEGER NOT NULL,
    "status" "StatusApproval" NOT NULL DEFAULT 'NEED_APPROVAL',
    "admin_id" INTEGER,
    "alasan_penolakan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diputuskan_at" TIMESTAMP(3),

    CONSTRAINT "approval_lowongan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifikasi" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "lowongan_id" INTEGER,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifikasi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "lowongan_merchant_id_idx" ON "lowongan"("merchant_id");

-- CreateIndex
CREATE INDEX "lowongan_status_batas_waktu_idx" ON "lowongan"("status", "batas_waktu");

-- CreateIndex
CREATE INDEX "approval_lowongan_status_idx" ON "approval_lowongan"("status");

-- CreateIndex
CREATE INDEX "approval_lowongan_lowongan_id_idx" ON "approval_lowongan"("lowongan_id");

-- CreateIndex
CREATE INDEX "notifikasi_email_idx" ON "notifikasi"("email");

-- AddForeignKey
ALTER TABLE "lowongan" ADD CONSTRAINT "lowongan_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_lowongan" ADD CONSTRAINT "approval_lowongan_lowongan_id_fkey" FOREIGN KEY ("lowongan_id") REFERENCES "lowongan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_lowongan" ADD CONSTRAINT "approval_lowongan_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
