// Klien HTTP sederhana untuk komunikasi antar service (service composition).
// Task service memanggil entity/micro/utility service lewat REST, sehingga
// tiap service bisa dipisah deploy-nya cukup dengan mengganti SERVICE_BASE_URL.
import { config } from '../config.js';
import { AppError } from './errors.js';

export async function callService(method, path, { body, query } = {}) {
  const url = new URL(`/api/v1${path}`, config.serviceBaseUrl);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }

  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new AppError(res.status, data?.message ?? `Gagal memanggil ${method} ${path}`, data?.errors);
  }
  return data;
}
