import { callService } from '../../../lib/http-client.js';

export const verifyLowonganClient = {
  verifyFields: (fields) => callService('POST', '/lowongan-verifications', { body: fields }),
  verifyDeadline: (batasWaktu) =>
    callService('GET', '/lowongan-verifications', { query: { batasWaktu } }),
};
