// Vercel Routing Middleware: proteksi seluruh situs dengan password sederhana (HTTP Basic Auth).
// Aktif hanya jika env SITE_PASSWORD di-set (di Vercel). Lokal tanpa SITE_PASSWORD tetap terbuka.
// /api/cron/* dikecualikan karena dipanggil Vercel Cron dan sudah dilindungi CRON_SECRET.
import { next } from '@vercel/functions';

export const config = {
  matcher: '/((?!api/cron/).*)',
};

// Perbandingan waktu-konstan agar password tidak bisa ditebak lewat waktu respons
function samaPersis(a, b) {
  if (a.length !== b.length) return false;
  let beda = 0;
  for (let i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

export default function middleware(request) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return next();

  const user = process.env.SITE_USER || 'admin';
  const header = request.headers.get('authorization') ?? '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      if (samaPersis(decoded, `${user}:${password}`)) return next();
    } catch {
      // header rusak: lanjut ke 401
    }
  }

  return new Response('Perlu login untuk membuka Manajemen Lowongan.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Manajemen Lowongan", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
