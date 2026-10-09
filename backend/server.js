require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const app = express();
app.use(cors());
app.use(express.json({ limit: '22mb' }));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/incidents', require('./routes/incidents'));
app.use('/api/catalogs', require('./routes/catalogs').router);
app.use('/api/admin', require('./routes/admin'));
app.get('/', (req, res) => res.json({ message: 'cochaYa! API disponible', version: '1.1.0' }));
app.use((req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.type === 'entity.too.large' ? 'Las fotografías exceden el límite permitido' : 'No se pudo completar la solicitud' }));
async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) throw new Error('Configura JWT_SECRET con al menos 16 caracteres');
  const memory = await connectDB();
  await require('./models/Incident').init();
  if (process.env.SEED_DEMO === 'true') await require('./config/seed')();
  await Promise.all(['Notification','PushDevice','PushDelivery','Session'].map(m=>require('./models/'+m).init()));
  await require('./models/Incident').updateMany({notificationsPending:{$exists:false}},{$set:{notificationsPending:true}});
  const stopWorker=require('./lib/notifications').startWorker();
  const server = app.listen(process.env.PORT || 5000, () => console.log('API lista'));
  process.on('SIGTERM', async () => { stopWorker(); server.close(); await require('mongoose').disconnect(); if (memory) await memory.stop(); process.exit(0); });
}
if (require.main === module) start().catch(() => { console.error('No se pudo iniciar: verifica MongoDB y las variables de entorno. No se usará una base temporal automáticamente.'); process.exit(1); });
module.exports = app;
