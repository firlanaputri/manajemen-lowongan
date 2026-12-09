import { z } from 'zod';
import { todayString } from '../../../lib/dates.js';

const wajib = (label) =>
  z.string({ error: `${label} wajib diisi` }).trim().min(1, `${label} wajib diisi`);

const angkaOpsional = (label) =>
  z.coerce
    .number({ error: `${label} harus berupa angka` })
    .int(`${label} harus bilangan bulat`)
    .nonnegative(`${label} tidak boleh negatif`)
    .optional()
    .nullable();

// Field form "Tambah Lowongan". Field wajib: Nama Lowongan, Batas Waktu,
// Jenis Pekerjaan, Sistem Kerja, Deskripsi Lowongan.
export const lowonganFieldsSchema = z
  .object({
    nama_lowongan: wajib('Nama Lowongan'),
    batas_waktu: wajib('Batas Waktu')
      .regex(/^\d{4}-\d{2}-\d{2}/, 'Batas Waktu harus berformat YYYY-MM-DD')
      .refine((v) => v.slice(0, 10) >= todayString(), 'Batas Waktu tidak boleh sebelum hari ini'),
    jenis_pekerjaan: wajib('Jenis Pekerjaan'),
    sistem_kerja: wajib('Sistem Kerja'),
    deskripsi_lowongan: wajib('Deskripsi Lowongan'),
    jumlah_lowongan: angkaOpsional('Jumlah Lowongan'),
    gaji_minimum: angkaOpsional('Minimum Gaji'),
    gaji_maksimum: angkaOpsional('Maksimum Gaji'),
    industri_lowongan: z.string().trim().optional().nullable(),
    lokasi: z.string().trim().optional().nullable(),
  })
  .refine(
    (d) => d.gaji_minimum == null || d.gaji_maksimum == null || d.gaji_minimum <= d.gaji_maksimum,
    { message: 'Maksimum Gaji harus lebih besar atau sama dengan Minimum Gaji', path: ['gaji_maksimum'] },
  );
