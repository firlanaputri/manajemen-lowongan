import { app } from './app.js';
import { config } from './config.js';
import { scheduleExpireJob } from './jobs/expire.job.js';

app.listen(config.port, () => {
  console.log(`Manajemen Lowongan berjalan di http://localhost:${config.port}`);
  scheduleExpireJob();
});
