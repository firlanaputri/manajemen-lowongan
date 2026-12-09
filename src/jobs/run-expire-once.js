// Jalankan job Kadaluarsa sekali (npm run expire). Server harus sedang berjalan
// karena task service memanggil service lain lewat HTTP.
import { runExpire } from './expire.job.js';
import { prisma } from '../lib/prisma.js';

runExpire()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
