require('dotenv').config();
const mongoose = require('mongoose');
(async () => {
  if (process.env.TEST_MEMORY_DB === 'true') throw new Error('El seed necesita una base persistente');
  await require('./db')();
  await require('./seed')();
  await mongoose.disconnect();
})().catch(() => { console.error('Seed falló: comprueba MongoDB local y MONGODB_URI'); process.exit(1); });
