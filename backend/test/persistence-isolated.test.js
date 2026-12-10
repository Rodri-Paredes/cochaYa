const { spawn } = require('node:child_process');
const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
  const mongo = await MongoMemoryServer.create();
  try {
    const uri = `${mongo.getUri()}cochacity_test_persistence`;
    const child = spawn(process.execPath, ['test/persistence.test.js'], {
      cwd: `${__dirname}/..`,
      env: { ...process.env, PERSISTENCE_TEST_URI: uri },
      stdio: 'inherit',
    });
    process.exitCode = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', code => resolve(code ?? 1));
    });
  } finally {
    await mongo.stop();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
