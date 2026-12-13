// Tanpa autentikasi: user aktif langsung diambil dari database sesuai peran portal.
// Merchant = user MERCHANT pertama, Super Admin = user SUPER_ADMIN pertama (urut id).
import { findFirstUserByRole } from '../lib/users.js';
import { AppError } from '../lib/errors.js';

export const currentUser = (role) => async (req, _res, next) => {
  try {
    const user = await findFirstUserByRole(role);
    if (!user) return next(new AppError(500, `Belum ada user ${role} di database. Jalankan npm run db:seed`));
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
