-- AlterTable
ALTER TABLE "notifikasi" ADD COLUMN "lowongan_id" INTEGER;

-- Isi notifikasi lama: cocokkan nama lowongan di judul dengan lowongan milik
-- Merchant penerima. Lowongan yang sudah dihapus tetap NULL.
UPDATE "notifikasi" n
SET "lowongan_id" = l."id"
FROM "lowongan" l
JOIN "users" u ON u."id" = l."merchant_id"
WHERE n."lowongan_id" IS NULL
  AND u."email" = n."email"
  AND n."judul" LIKE '%' || l."nama_lowongan" || '%'
  AND l."id" = (
    SELECT l2."id" FROM "lowongan" l2
    WHERE l2."merchant_id" = l."merchant_id"
      AND n."judul" LIKE '%' || l2."nama_lowongan" || '%'
    ORDER BY length(l2."nama_lowongan") DESC, l2."id" DESC
    LIMIT 1
  );
