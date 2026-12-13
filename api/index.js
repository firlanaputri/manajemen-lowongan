// Entry Vercel: seluruh backend Express dijalankan sebagai satu serverless function.
// vercel.json mengarahkan /portal/*, /api/v1/*, /api/cron/* dan /health ke sini.
// Untuk lokal tetap pakai src/server.js (npm run dev).
import { app } from '../src/app.js';

export default app;
