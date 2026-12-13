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

## User aktif

Tidak ada halaman login maupun session. `/` langsung diarahkan ke `/merchant`. Setiap portal mengambil user aktif dari database lewat `GET /portal/merchant/me` atau `GET /portal/admin/me` (backend memakai user pertama dengan peran tersebut). Pindah portal lewat tautan di pojok kanan atas.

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
    api.js                 Klien /portal (error per field)
    format.js              Format tanggal, rupiah, label status
    flash.js               Pesan berhasil/gagal antar halaman
    scope.jsx              Pengaturan per peran untuk halaman lowongan (API, alamat, label)
  components/              Header, Sidebar, MerchantPicker, NotificationBell, UserSwitcher, JobTable, JobForm, JobDetail, Modal, Alert, StatusBadge
  pages/
    lowongan/              LowonganListPage, LowonganDetailPage, LowonganFormPage
                           (dipakai "Lowongan Saya" Merchant dan "Manajemen Lowongan" Super Admin)
    admin/                 AdminListPage, AdminDetailPage (Approval Lowongan)
```

## Catatan

- Status "sudah dibaca" notifikasi disimpan di browser, karena tabel `notifikasi` belum punya kolom itu.
- Pilihan Industri, Jenis Pekerjaan, Sistem Kerja, dan Lokasi ada di `src/components/JobForm.jsx`. Backend menerima teks bebas, jadi nilai lama yang tidak ada di daftar tetap ditampilkan saat edit.
