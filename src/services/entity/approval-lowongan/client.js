import { callService } from '../../../lib/http-client.js';

export const approvalLowonganClient = {
  getList: (query) => callService('GET', '/approval-lowongan', { query }),
  getDetails: (id) => callService('GET', `/approval-lowongan/${id}`),
  add: (lowonganId) => callService('POST', `/lowongan/${lowonganId}/approval`),
  updateStatus: (id, { status, adminId, alasanPenolakan }) =>
    callService('PUT', `/approval-lowongan/${id}/status`, { body: { status, adminId, alasanPenolakan } }),
};
