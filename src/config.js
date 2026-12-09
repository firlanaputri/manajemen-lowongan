import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT ?? 3000),
  serviceBaseUrl: process.env.SERVICE_BASE_URL ?? `http://localhost:${process.env.PORT ?? 3000}`,
  timezone: process.env.TZ_APP ?? 'Asia/Jakarta',
  expireCron: process.env.EXPIRE_CRON ?? '5 0 * * *',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM ?? 'Job Vacancy System <no-reply@jobvacancy.local>',
  },
};
