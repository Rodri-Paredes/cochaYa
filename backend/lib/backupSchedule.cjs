const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

function createBackupSchedule({runBackup, intervalMs = DAY_MS, retryMs = HOUR_MS, now = Date.now, setTimer = setTimeout, clearTimer = clearTimeout, onError = () => {}}) {
  let stopped = true;
  let timer;
  let activeRun;
  const state = {running: false, lastAttemptAt: null, lastSuccessAt: null, lastRunStatus: 'never', nextRunAt: null};

  function schedule(delay) {
    if (stopped) return;
    const safeDelay = Math.max(0, delay);
    state.nextRunAt = new Date(now() + safeDelay).toISOString();
    timer = setTimer(() => {
      timer = undefined;
      return tick();
    }, safeDelay);
    timer?.unref?.();
  }

  async function tick() {
    if (stopped || activeRun) return;
    state.nextRunAt = null;
    state.running = true;
    state.lastAttemptAt = new Date(now()).toISOString();
    state.lastRunStatus = 'running';
    const current = (async () => {
      try {
        await runBackup();
        state.lastSuccessAt = new Date(now()).toISOString();
        state.lastRunStatus = 'succeeded';
        schedule(intervalMs);
      } catch (error) {
        state.lastRunStatus = 'failed';
        try {onError(error);} catch {}
        schedule(retryMs);
      }
    })();
    activeRun = current;
    try {await current;}
    finally {
      state.running = false;
      if (activeRun === current) activeRun = undefined;
    }
  }

  function start(lastSuccessAt = null) {
    if (!stopped) throw new Error('El programador de respaldos ya está iniciado');
    stopped = false;
    const last = lastSuccessAt instanceof Date ? lastSuccessAt.getTime() : Number(lastSuccessAt);
    state.lastSuccessAt = Number.isFinite(last) && last > 0 ? new Date(last).toISOString() : null;
    state.lastAttemptAt = null;
    state.lastRunStatus = 'never';
    schedule(Number.isFinite(last) && last > 0 ? Math.max(0, intervalMs - (now() - last)) : 0);
  }

  async function stop() {
    stopped = true;
    if (timer !== undefined) clearTimer(timer);
    timer = undefined;
    state.nextRunAt = null;
    if (activeRun) await activeRun;
  }

  return {start, stop, getStatus: () => ({...state})};
}

function parseBackupTimestamp(filename) {
  const match = /^cochaya-backup-(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(\d{3})Z\.ejson$/.exec(filename);
  if (!match) return null;
  const [, year, month, day, hour, minute, second, millisecond] = match;
  const timestamp = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second), Number(millisecond));
  const date = new Date(timestamp);
  if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() !== Number(month) - 1 || date.getUTCDate() !== Number(day)
      || date.getUTCHours() !== Number(hour) || date.getUTCMinutes() !== Number(minute) || date.getUTCSeconds() !== Number(second)) return null;
  return timestamp;
}

module.exports = {createBackupSchedule, parseBackupTimestamp, DAY_MS, HOUR_MS};
