// Scheduler harian untuk sub-proses C (Penandaan Kadaluarsa otomatis)
import cron from 'node-cron';
import { config } from '../config.js';
import { publikasiLowongan } from '../services/task/publikasi-lowongan/publikasi-lowongan.service.js';

export async function runExpire() {
  const hasil = await publikasiLowongan.expire();
  console.log(`[ExpireJob] ${new Date().toISOString()} diperiksa=${hasil.diperiksa} kadaluarsa=[${hasil.ditandaiKadaluarsa}]`);
  return hasil;
}

export function scheduleExpireJob() {
  cron.schedule(
    config.expireCron,
    () => runExpire().catch((err) => console.error('[ExpireJob] gagal:', err)),
    { timezone: config.timezone },
  );
  console.log(`[ExpireJob] dijadwalkan "${config.expireCron}" (${config.timezone})`);
}
