// Tanpa autentikasi: user aktif langsung diambil dari database sesuai peran portal.
// Super Admin = user SUPER_ADMIN pertama (urut id).
// Merchant = Merchant yang dipilih lewat header x-merchant-id (dropdown "Masuk sebagai"),
// atau Merchant pertama jika header kosong/tidak valid.
import { findFirstUserByRole, findUserById } from '../lib/users.js';
import { AppError } from '../lib/errors.js';

async function pilihUser(req, role) {
  const dipilih = Number(req.get('x-merchant-id'));
  if (role === 'MERCHANT' && Number.isInteger(dipilih) && dipilih > 0) {
    const user = await findUserById(dipilih);
    if (user?.role === 'MERCHANT') return user;
  }
  return findFirstUserByRole(role);
}

export const currentUser = (role) => async (req, _res, next) => {
  try {
    const user = await pilihUser(req, role);
    if (!user) return next(new AppError(500, `Belum ada user ${role} di database. Jalankan npm run db:seed`));
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
