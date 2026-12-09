import { config } from '../config.js';

// Tanggal hari ini (YYYY-MM-DD) menurut zona waktu aplikasi
export function todayString() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: config.timezone }).format(new Date());
}

// Ubah Date/string ke YYYY-MM-DD
export function toDateString(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}
