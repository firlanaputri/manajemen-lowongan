// Auth dummy: pilih user lewat header "x-user-id" (lihat GET /portal/users).
// Tidak ada password; ini hanya untuk demo pergantian peran Merchant / Super Admin.
import { findUserById } from '../lib/users.js';
import { AppError } from '../lib/errors.js';

export async function dummyAuth(req, _res, next) {
  const id = req.header('x-user-id');
  if (!id) return next(new AppError(401, 'Header x-user-id wajib diisi (lihat GET /portal/users)'));
  const user = await findUserById(id);
  if (!user) return next(new AppError(401, `User dengan id ${id} tidak ditemukan`));
  req.user = user;
  next();
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user?.role)) {
    return next(new AppError(403, `Akses hanya untuk ${roles.join(' / ')}`));
  }
  next();
};
