# Frontend Manajemen Lowongan (React)

Aplikasi React terpisah untuk modul Manajemen Lowongan. Memakai API `/portal/...` dari backend Express di folder induk. Tampilan mengikuti desain canvas (Plus Jakarta Sans, header navy, tabel, form, dan dialog konfirmasi).

Stack: React 19, React Router 7, Vite. JavaScript biasa (tanpa TypeScript) dan CSS biasa (`src/styles.css`), tanpa library UI.

## Menjalankan

Kebutuhan: Node.js 20.19+ dan backend sudah berjalan di `http://localhost:3000` (lihat README di folder induk).

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Vite meneruskan request `/portal` ke backend (lihat `vite.config.js`). Kalau backend jalan di alamat lain:

```bash
BACKEND_URL=http://localhost:4000 npm run dev
```

Build produksi: `npm run build` lalu `npm run preview` (http://localhost:4173, proxy yang sama).

## Login dummy

Halaman awal menampilkan user dari `GET /portal/users`. Pilih salah satu:

| id | Peran | Halaman |
|----|-------|---------|
| 1 | Merchant (PT Maju Jaya) | `/merchant` |
| 2 | Merchant (CV Sinar Teknologi) | `/merchant` |
| 3 | Super Admin | `/admin` |

Id user disimpan di `localStorage` dan dikirim sebagai header `x-user-id`. Ganti user kapan saja lewat menu di pojok kanan atas.

## Halaman dan alur

**Merchant**

| Halaman | Isi |
|---|---|
| `/merchant` | Daftar Lowongan dengan filter status (Semua, Pending Approval, Aktif, Ditolak, Kadaluarsa), aksi Lihat, Edit, Hapus |
| `/merchant/tambah` | Form Tambah Lowongan: validasi field wajib, konfirmasi simpan, konfirmasi batal bila form sudah diisi |
| `/merchant/lowongan/:id` | Detail lowongan, banner sesuai status (alasan penolakan untuk Ditolak, peringatan untuk Kadaluarsa), riwayat approval |
| `/merchant/lowongan/:id/edit` | Edit Lowongan. Untuk Ditolak/Kadaluarsa tombolnya "Ajukan Ulang". Setiap edit diajukan ulang (Pending Approval) |
| Lonceng notifikasi | Notifikasi approve, reject, dan kadaluarsa dari `GET /portal/merchant/notifikasi`, diperbarui tiap 15 detik |

**Super Admin**

| Halaman | Isi |
|---|---|
| `/admin` | Approval Lowongan dengan filter (Perlu Ditinjau, Need Approval, Kadaluarsa, Disetujui, Ditolak, Semua) dan tombol "Jalankan Cek Kadaluarsa" |
| `/admin/approval/:id` | Detail pengajuan: Approve (dengan konfirmasi), Reject (alasan wajib), Hapus Lowongan |

Approve pada lowongan yang batas waktunya sudah lewat dibalas 422 oleh backend; halaman menampilkan "Lowongan tidak berhasil di-approve", status berubah menjadi Kadaluarsa, dan tombol Approve dinonaktifkan.

Label status: Merchant melihat status lowongan ("Pending Approval", "Aktif", "Ditolak", "Kadaluarsa"), Super Admin melihat status approval ("Need Approval", "Disetujui", "Ditolak", "Kadaluarsa").

## Struktur

```
src/
  main.jsx, App.jsx        Router dan layout per peran
  styles.css               Token warna dan semua style
  lib/
    api.js                 Klien /portal (header x-user-id, error per field)
    session.jsx            User dummy aktif
    format.js              Format tanggal, rupiah, label status
    flash.js               Pesan berhasil/gagal antar halaman
  components/              Header, NotificationBell, UserSwitcher, JobTable, JobForm, JobDetail, Modal, Alert, StatusBadge
  pages/
    LoginPage.jsx
    merchant/              MerchantListPage, MerchantDetailPage, LowonganFormPage
    admin/                 AdminListPage, AdminDetailPage
```

## Catatan

- Status "sudah dibaca" notifikasi disimpan di browser, karena tabel `notifikasi` belum punya kolom itu.
- Pilihan Industri, Jenis Pekerjaan, Sistem Kerja, dan Lokasi ada di `src/components/JobForm.jsx`. Backend menerima teks bebas, jadi nilai lama yang tidak ada di daftar tetap ditampilkan saat edit.
