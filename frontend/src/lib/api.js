// Klien API ke backend (/portal/...). Tanpa autentikasi: backend menentukan user dari database.
// Merchant aktif dipilih lewat dropdown "Masuk sebagai" dan dikirim sebagai header x-merchant-id.

const KUNCI_MERCHANT = 'ml.merchantId';
const merchantAktif = () => {
  try {
    return localStorage.getItem(KUNCI_MERCHANT);
  } catch {
    return null;
  }
};
export const setMerchantAktif = (id) => {
  try {
    localStorage.setItem(KUNCI_MERCHANT, String(id));
  } catch {
    // localStorage tidak tersedia: backend memakai Merchant pertama
  }
};

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors ?? null; // { nama_lowongan: 'pesan', ... } dari Verify Fields
  }
}

async function request(method, path, body) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const merchantId = path.startsWith('/merchant/') ? merchantAktif() : null;
  if (merchantId) headers['x-merchant-id'] = merchantId;

  let res;
  try {
    res = await fetch(`/portal${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend berjalan di port 3000.');
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const fallback =
      res.status >= 500 && !data
        ? 'Server tidak merespons. Pastikan backend (npm run dev) sudah berjalan.'
        : `Permintaan gagal (${res.status})`;
    throw new ApiError(res.status, data?.message ?? fallback, data?.errors);
  }
  return data;
}

export const api = {
  // Pilihan "Masuk sebagai" di Portal Merchant
  merchants: () => request('GET', '/merchants'),

  merchant: {
    me: () => request('GET', '/merchant/me'),
    list: () => request('GET', '/merchant/lowongan'),
    get: (id) => request('GET', `/merchant/lowongan/${id}`),
    create: (data) => request('POST', '/merchant/lowongan', data),
    update: (id, data) => request('PUT', `/merchant/lowongan/${id}`, data),
    remove: (id) => request('DELETE', `/merchant/lowongan/${id}`),
    notifikasi: () => request('GET', '/merchant/notifikasi'),
  },

  admin: {
    me: () => request('GET', '/admin/me'),
    approvals: (status) =>
      request('GET', `/admin/approval-lowongan${status ? `?status=${encodeURIComponent(status)}` : ''}`),
    approval: (id) => request('GET', `/admin/approval-lowongan/${id}`),
    approve: (id) => request('POST', `/admin/approval-lowongan/${id}/approve`),
    reject: (id, alasanPenolakan) =>
      request('POST', `/admin/approval-lowongan/${id}/reject`, { alasanPenolakan }),
    removeLowongan: (lowonganId) => request('DELETE', `/admin/lowongan/${lowonganId}`),
    runExpire: () => request('POST', '/admin/jobs/expire'),
    merchants: () => request('GET', '/admin/merchants'),
  },

  // Manajemen Lowongan oleh Super Admin (bentuknya sama dengan api.merchant)
  adminLowongan: {
    list: () => request('GET', '/admin/lowongan'),
    get: (id) => request('GET', `/admin/lowongan/${id}`),
    create: (data) => request('POST', '/admin/lowongan', data),
    update: (id, data) => request('PUT', `/admin/lowongan/${id}`, data),
    remove: (id) => request('DELETE', `/admin/lowongan/${id}`),
  },
};
