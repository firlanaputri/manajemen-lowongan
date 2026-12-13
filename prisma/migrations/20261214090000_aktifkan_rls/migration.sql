-- Aktifkan Row Level Security di semua tabel aplikasi.
-- Supabase membuka skema "public" lewat Data API (PostgREST) dengan role anon/authenticated.
-- Tanpa policy, RLS menolak semua akses dari role tersebut, sehingga data hanya bisa
-- diakses lewat backend. Backend (Prisma) terhubung sebagai pemilik tabel, jadi tidak
-- terpengaruh RLS.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "lowongan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "approval_lowongan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notifikasi" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
