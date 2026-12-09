// Error dengan HTTP status, dipakai semua service
export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFound = (what = 'Data') => new AppError(404, `${what} tidak ditemukan`);
export const badRequest = (message, details) => new AppError(400, message, details);
