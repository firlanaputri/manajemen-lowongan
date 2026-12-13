// Klien HTTP sederhana untuk komunikasi antar service (service composition).
// Task service memanggil entity/micro/utility service lewat REST, sehingga
// tiap service bisa dipisah deploy-nya cukup dengan mengganti SERVICE_BASE_URL.
import { config } from '../config.js';
import { AppError } from './errors.js';

// Jika situs diproteksi password (SITE_PASSWORD, lihat middleware.js), panggilan antar
// service ke URL publik juga harus membawa kredensial Basic Auth yang sama.
function authHeader() {
  const pass = process.env.SITE_PASSWORD;
  if (!pass) return {};
  const user = process.env.SITE_USER || 'admin';
  return { Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}` };
}

export async function callService(method, path, { body, query } = {}) {
  const url = new URL(`/api/v1${path}`, config.serviceBaseUrl);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }

  const res = await fetch(url, {
    method,
    headers: { ...authHeader(), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new AppError(res.status, data?.message ?? `Gagal memanggil ${method} ${path}`, data?.errors);
  }
  return data;
}
