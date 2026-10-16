const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function createBackupWriteGate() {
  let paused = false;
  let activeWrites = 0;
  let drain;

  function middleware(req, res, next) {
    if (!WRITE_METHODS.has(String(req.method).toUpperCase())) return next();
    if (paused) {
      res.set('Retry-After', '60');
      return res.status(503).json({message: 'Se está generando un respaldo. Espera un momento y vuelve a intentar.'});
    }

    activeWrites += 1;
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      activeWrites -= 1;
      if (activeWrites === 0 && drain) {
        const waiting = drain;
        drain = undefined;
        clearTimeout(waiting.timeout);
        waiting.resolve();
      }
    };
    res.once('finish', release);
    res.once('close', release);
    next();
  }

  async function withWritesPaused(operation, {drainTimeoutMs = 30000} = {}) {
    if (paused) throw new Error('Ya hay un respaldo en curso');
    paused = true;
    try {
      if (activeWrites > 0) {
        await new Promise((resolve, reject) => {
          const waiting = {resolve, timeout: undefined};
          waiting.timeout = setTimeout(() => {
            if (drain === waiting) drain = undefined;
            reject(new Error('Las escrituras activas no terminaron antes del límite de espera'));
          }, drainTimeoutMs);
          drain = waiting;
          if (activeWrites === 0) {
            drain = undefined;
            clearTimeout(waiting.timeout);
            resolve();
          }
        });
      }
      return await operation();
    } finally {
      if (drain) {
        clearTimeout(drain.timeout);
        drain = undefined;
      }
      paused = false;
    }
  }

  return {middleware, withWritesPaused};
}

module.exports = {createBackupWriteGate};
