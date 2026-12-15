# Manajemen Lowongan (Job Vacancy System)

Kerangka backend Node.js untuk modul **Manajemen Lowongan** saja: Add, Edit, Delete, View, dan Approval Lowongan, plus penandaan Kadaluarsa otomatis setiap hari. Login, lamaran, dan profil di luar scope; user diambil langsung dari database tanpa autentikasi.

Stack: Express 5, PostgreSQL, Prisma 6, Zod 4, node-cron, nodemailer.

## Cara menjalankan

Kebutuhan: Node.js 20+ dan PostgreSQL yang terinstal di komputer.

### 1. Siapkan database

Buat database kosong, misalnya `createdb -U postgres manajemen_lowongan` atau lewat pgAdmin, lalu sesuaikan
user, password, dan port di `DATABASE_URL` serta `DIRECT_URL` pada `.env`.

### 2. Buat tabel, isi data dummy, dan jalankan backend

```bash
npm install
cp .env.example .env        # sesuaikan DATABASE_URL dan DIRECT_URL
npm run db:migrate          # buat tabel dari prisma/migrations
npm run db:seed             # isi user dummy + contoh lowongan
npm run dev                 # http://localhost:3000
```

Perintah lain: `npm run db:reset` (hapus semua tabel, migrate ulang, lalu seed), `npm run db:studio` (lihat isi tabel di browser).

### Isi database

| Tabel | Isi |
|---|---|
| `users` | User dummy (Merchant dan Super Admin) |
| `lowongan` | Data lowongan, status `PENDING_APPROVAL` / `AKTIF` / `DITOLAK` / `KADALUARSA` |
| `approval_lowongan` | Riwayat approval per lowongan (1..*), status `NEED_APPROVAL` / `DISETUJUI` / `DITOLAK` / `KADALUARSA` |
| `notifikasi` | Log notifikasi yang dikirim ke Merchant |

Seed berisi 2 lowongan: "Backend Developer" (deadline 30 hari lagi, siap di-approve) dan "UI/UX Designer" (deadline sudah lewat, untuk mencoba job Kadaluarsa).

### 3. Jalankan frontend React

Buka terminal kedua (backend tetap berjalan di terminal pertama):

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Dari folder induk bisa juga: `npm run web:install` sekali, lalu `npm run web`.

Buka http://localhost:5173 (langsung masuk ke portal Merchant; Panel Admin di `/admin`), lalu coba alurnya. Frontend memanggil backend lewat proxy Vite (`/portal` diteruskan ke `http://localhost:3000`), jadi backend tidak perlu CORS. Detail ada di [`frontend/README.md`](frontend/README.md).

### Uji API dengan Postman

Koleksi Postman ada di folder `postman/`:
- `Manajemen-Lowongan.postman_collection.json`: untuk server lokal (`http://localhost:3000`).
- `Manajemen-Lowongan.production.postman_collection.json`: untuk https://manajemen-lowongan.vercel.app.
  Isi variabel koleksi `sitePassword` dengan `SITE_PASSWORD` sebelum mengirim request. Hati-hati,
  request Add/Edit/Delete/Approve/Reject mengubah data production.

## User dummy

Tidak ada autentikasi maupun session. User aktif langsung diambil dari database sesuai portal:
`/portal/admin/*` memakai user `SUPER_ADMIN` pertama. `/portal/merchant/*` memakai Merchant yang dipilih lewat
header `x-merchant-id` (dropdown **Masuk sebagai** di header Portal Merchant, disimpan di localStorage);
tanpa header atau jika id-nya bukan Merchant, dipakai user `MERCHANT` pertama (id terkecil).

| id | Peran | Perusahaan |
|----|-------|------------|
| 1 | Merchant | PT Maju Jaya |
| 2 | Merchant | CV Sinar Teknologi |
| 3 | Super Admin | - |

`GET /portal/merchant/me` dan `GET /portal/admin/me` menampilkan user yang sedang dipakai.

## Struktur dan pemetaan ke desain SOA

```
src/
  services/
    task/publikasi-lowongan/     Task service: Submit, Decide, Expire (+ resubmit untuk Edit, remove)
    entity/lowongan/             Entity service Lowongan          -> /api/v1/lowongan
    entity/approval-lowongan/    Entity service ApprovalLowongan  -> /api/v1/approval-lowongan, /api/v1/lowongan/:id/approval
    microservice/verify-lowongan Verify Fields, Verify Deadline   -> /api/v1/lowongan-verifications
    utility/notification/        Notification (email)             -> /api/v1/notifications
  portal/                        API untuk frontend (Merchant, Super Admin, Job Seeker)
  jobs/                          Scheduler harian Kadaluarsa (node-cron)
  middleware/                    User aktif (dari database) dan error handler
prisma/                          schema.prisma, migrations, dan seed.js
frontend/                        Aplikasi React (Vite) untuk Merchant dan Super Admin
api/index.js, middleware.js      Entry serverless dan proteksi password untuk Vercel
postman/                         Koleksi Postman (lokal dan production)
```

Setiap service punya `routes.js` (endpoint REST) dan `client.js` (pemanggil HTTP). Task service Publikasi Lowongan hanya memakai `client.js` sehingga semua komposisi terjadi lewat REST. Saat ini semua service jalan dalam satu proses; untuk memisah deploy cukup jalankan service di proses lain dan ganti `SERVICE_BASE_URL`.

Task service tidak diekspos sebagai endpoint sendiri. Frontend memanggil `/portal/...`, yang mengambil user aktif dari database lalu memanggil task service.

## Endpoint

### Service layer (`/api/v1`)

| Method | Path | Service | Keterangan |
|---|---|---|---|
| GET | /lowongan?merchantId=&status=&deadlineBefore= | Lowongan | Get List |
| GET | /lowongan/:lowonganId | Lowongan | Get Details (beserta riwayat approval) |
| POST | /lowongan | Lowongan | Add (merchantId, companyName dari task service) |
| PUT | /lowongan/:lowonganId | Lowongan | Update field (Edit) |
| PUT | /lowongan/:lowonganId/status | Lowongan | Update Status |
| DELETE | /lowongan/:lowonganId | Lowongan | Delete |
| GET | /approval-lowongan?status=need_approval,kadaluarsa | ApprovalLowongan | Get List |
| GET | /approval-lowongan/:approvalId | ApprovalLowongan | Get Details |
| POST | /lowongan/:lowonganId/approval | ApprovalLowongan | Add |
| PUT | /approval-lowongan/:approvalId/status | ApprovalLowongan | Update Status (alasanPenolakan wajib jika ditolak) |
| POST | /lowongan-verifications | Verify Lowongan | Verify Fields |
| GET | /lowongan-verifications?batasWaktu= | Verify Lowongan | Verify Deadline |
| POST | /notifications | Notification | Send |

### Portal (`/portal`, tanpa autentikasi)

| Method | Path | Peran | Use case |
|---|---|---|---|
| GET | /lowongan, /lowongan/:id | Publik | View Lowongan (hanya status Aktif) |
| GET | /merchants | Publik | Daftar Merchant untuk dropdown "Masuk sebagai" |
| GET | /merchant/me, /admin/me | Merchant / Super Admin | User aktif (diambil dari database; Merchant dari header `x-merchant-id`) |
| GET | /merchant/lowongan | Merchant | Daftar Lowongan milik sendiri |
| POST | /merchant/lowongan | Merchant | Add Lowongan (Submit) |
| PUT | /merchant/lowongan/:id | Merchant | Edit Lowongan, otomatis diajukan ulang |
| DELETE | /merchant/lowongan/:id | Merchant | Delete Lowongan |
| GET | /merchant/notifikasi | Merchant | Notifikasi yang diterima |
| GET | /admin/approval-lowongan | Super Admin | Daftar Need Approval dan Kadaluarsa |
| GET | /admin/approval-lowongan/:id | Super Admin | Lihat Detail |
| POST | /admin/approval-lowongan/:id/approve | Super Admin | Approve (cek deadline) |
| POST | /admin/approval-lowongan/:id/reject | Super Admin | Reject, body `{ "alasanPenolakan": "..." }` |
| GET | /admin/merchants | Super Admin | Daftar Merchant (pilihan Nama Perusahaan) |
| GET | /admin/lowongan, /admin/lowongan/:id | Super Admin | Manajemen Lowongan: semua lowongan / detail |
| POST | /admin/lowongan | Super Admin | Tambah lowongan atas nama Merchant, body `{ "merchantId": 2, ...field form }` |
| PUT | /admin/lowongan/:id | Super Admin | Edit lowongan (diajukan ulang; pemilik tidak berubah) |
| DELETE | /admin/lowongan/:id | Super Admin | Delete Lowongan |
| POST | /admin/jobs/expire | Super Admin | Jalankan cek Kadaluarsa sekarang (demo) |

## Aturan bisnis yang sudah diterapkan

- Field wajib: Nama Lowongan, Batas Waktu, Jenis Pekerjaan, Sistem Kerja, Deskripsi Lowongan. Jika kosong: 400 dengan pesan "Lowongan Tidak Berhasil Disimpan" dan `errors` per field ("<field> wajib diisi").
- Add Lowongan menyimpan lowongan berstatus `PENDING_APPROVAL` dan approval `NEED_APPROVAL`. Nama perusahaan diambil dari akun Merchant.
- Approve memeriksa deadline. Jika sudah lewat, lowongan dan approval jadi `KADALUARSA`, Merchant dinotifikasi, dan API membalas 422. Jika belum, approval `DISETUJUI` dan lowongan `AKTIF`.
- Reject wajib alasan; lowongan dan approval jadi `DITOLAK`, Merchant dinotifikasi.
- Lowongan yang ditambah, diubah, atau dihapus Super Admin memicu notifikasi ke Merchant pemiliknya.
- Edit Lowongan mengubah status kembali ke `PENDING_APPROVAL` dan membuat baris approval baru (kecuali masih ada yang menunggu).
- Job harian (default 00:05 WIB, atur lewat `EXPIRE_CRON`) menandai lowongan Pending/Aktif yang lewat batas waktu sebagai `KADALUARSA` dan mengirim notifikasi.
- Notifikasi disimpan di tabel `notifikasi`. Tanpa `SMTP_HOST`, email hanya dicetak ke console.

## Hal yang masih bisa dikembangkan

- Pilihan nilai `jenis_pekerjaan` dan `sistem_kerja` masih teks bebas; bisa dijadikan enum sesuai pilihan di Figma.
- Komposisi lewat HTTP belum transaksional; bila satu langkah gagal, data bisa setengah tersimpan.
- Belum ada test otomatis.
- Status "sudah dibaca" notifikasi baru disimpan di browser (localStorage), belum di database.

## Deploy ke Vercel + Supabase

Frontend (statis) dan backend (Express sebagai serverless function di `api/index.js`)
dideploy dalam **satu project Vercel**. Database memakai PostgreSQL di Supabase.

1. **Vercel**: import repo ini dari GitHub (*Add New → Project*). Pengaturan build sudah ada di
   `vercel.json`. Push ke `main` otomatis men-deploy production.
2. **Supabase**: pasang lewat **Vercel Marketplace** (tab *Storage* di project Vercel, region Singapore).
   Integrasi ini otomatis membuat variabel `POSTGRES_*` dan `SUPABASE_*`.
3. **Environment Variables** (khusus **Production**):
   | Nama | Nilai |
   |---|---|
   | `DATABASE_URL` | nilai `POSTGRES_PRISMA_URL` + `&connection_limit=1` |
   | `DIRECT_URL` | nilai `POSTGRES_URL_NON_POOLING` (untuk migrasi) |
   | `CRON_SECRET` | string acak bebas |
   | `TZ_APP` | `Asia/Jakarta` |
   | `SITE_PASSWORD` | password situs (lihat catatan) |
   | `SITE_USER` | username situs (opsional, default `admin`) |

   Deploy **Preview** sengaja tidak diberi `DATABASE_URL`, supaya branch yang belum di-merge tidak
   bisa mengubah data production; build preview melewati migrasi dan hanya menampilkan frontend.
4. Setiap build production menjalankan `prisma migrate deploy` lebih dulu, jadi migrasi baru
   otomatis diterapkan ke database Supabase.

Catatan:
- Cek kadaluarsa harian dijalankan **Vercel Cron** (`vercel.json`, 17:05 UTC = 00:05 WIB)
  lewat `GET /api/cron/expire`; `node-cron` hanya dipakai saat jalan lokal.
- Antar-service memanggil lewat domain production Vercel (`VERCEL_PROJECT_PRODUCTION_URL`).
  Isi `SERVICE_BASE_URL` bila memakai domain lain.
- Aplikasi **tidak punya login per user**. Jika `SITE_PASSWORD` diisi, `middleware.js`
  (Vercel Routing Middleware) mengunci seluruh situs dengan HTTP Basic Auth: browser meminta
  username dan password sekali. `/api/cron/*` dikecualikan (sudah dilindungi `CRON_SECRET`),
  dan panggilan antar-service otomatis membawa kredensial yang sama. Tanpa `SITE_PASSWORD`
  (misalnya saat lokal) situs terbuka. Siapa pun yang tahu password tetap bisa bertindak
  sebagai Merchant mana pun maupun Super Admin.
- Semua tabel memakai **Row Level Security** tanpa policy (migrasi `aktifkan_rls`), sehingga
  Data API Supabase (kunci `anon`) tidak bisa membaca/menulis data. Backend tetap bisa karena
  Prisma terhubung sebagai pemilik tabel.

## Alur kerja Git

| Branch | Fungsi |
|---|---|
| `development` | Semua perubahan di-push ke sini lebih dulu dan diuji di lokal |
| `main` | Versi rilis. Merge dari `development` (pilih *Create a merge commit*) memicu deploy production |

Fitur besar boleh memakai satu branch fitur dari `development`; setelah di-merge kembali ke
`development`, branch fitur dihapus.
