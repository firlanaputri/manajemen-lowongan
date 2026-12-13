import { callService } from '../../../lib/http-client.js';

export const notificationClient = {
  send: ({ email, judul, isi, lowonganId }) =>
    callService('POST', '/notifications', { body: { email, judul, isi, lowonganId } }),
  list: (email) => callService('GET', '/notifications', { query: { email } }),
};
