const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
module.exports = async () => {
  if (process.env.TEST_MEMORY_DB === 'true') {
    const memory = await MongoMemoryServer.create();
    await mongoose.connect(memory.getUri());
    return memory;
  }
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cochacity', { serverSelectionTimeoutMS: 5000 });
  console.log('MongoDB conectado');
};
