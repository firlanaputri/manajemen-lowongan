// Klien API ke backend (/portal/...). User dummy dikirim lewat header x-user-id.
let currentUserId = null;
export const setApiUser = (id) => {
  currentUserId = id;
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
  if (currentUserId) headers['x-user-id'] = String(currentUserId);
  if (body !== undefined) headers['Content-Type'] = 'application/json';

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
  users: () => request('GET', '/users'),

  merchant: {
    list: () => request('GET', '/merchant/lowongan'),
    get: (id) => request('GET', `/merchant/lowongan/${id}`),
    create: (data) => request('POST', '/merchant/lowongan', data),
    update: (id, data) => request('PUT', `/merchant/lowongan/${id}`, data),
    remove: (id) => request('DELETE', `/merchant/lowongan/${id}`),
    notifikasi: () => request('GET', '/merchant/notifikasi'),
  },

  admin: {
    approvals: (status) =>
      request('GET', `/admin/approval-lowongan${status ? `?status=${encodeURIComponent(status)}` : ''}`),
    approval: (id) => request('GET', `/admin/approval-lowongan/${id}`),
    approve: (id) => request('POST', `/admin/approval-lowongan/${id}/approve`),
    reject: (id, alasanPenolakan) =>
      request('POST', `/admin/approval-lowongan/${id}/reject`, { alasanPenolakan }),
    removeLowongan: (lowonganId) => request('DELETE', `/admin/lowongan/${lowonganId}`),
    runExpire: () => request('POST', '/admin/jobs/expire'),
  },
};
