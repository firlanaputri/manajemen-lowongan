import { callService } from '../../../lib/http-client.js';

export const lowonganClient = {
  getList: (query) => callService('GET', '/lowongan', { query }),
  getDetails: (id) => callService('GET', `/lowongan/${id}`),
  add: (data) => callService('POST', '/lowongan', { body: data }),
  update: (id, data) => callService('PUT', `/lowongan/${id}`, { body: data }),
  updateStatus: (id, status) => callService('PUT', `/lowongan/${id}/status`, { body: { status } }),
  remove: (id) => callService('DELETE', `/lowongan/${id}`),
};
