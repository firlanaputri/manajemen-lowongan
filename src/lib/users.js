// Akses data user dummy. Modul login/profile di luar scope, jadi cukup baca tabel users.
import { prisma } from './prisma.js';

export const findUserById = (id) => prisma.user.findUnique({ where: { id: Number(id) } });
export const listUsers = () => prisma.user.findMany({ orderBy: { id: 'asc' } });
