const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

function createBackupSchedule({runBackup, intervalMs = DAY_MS, retryMs = HOUR_MS, now = Date.now, setTimer = setTimeout, clearTimer = clearTimeout, onError = () => {}}) {
  let stopped = true;
  let timer;
  let activeRun;

  function schedule(delay) {
    if (stopped) return;
    timer = setTimer(() => {
      timer = undefined;
      return tick();
    }, Math.max(0, delay));
    timer?.unref?.();
  }

  async function tick() {
    if (stopped || activeRun) return;
    const current = (async () => {
      try {
        await runBackup();
        schedule(intervalMs);
      } catch (error) {
        try {onError(error);} catch {}
        schedule(retryMs);
      }
    })();
    activeRun = current;
    try {await current;}
    finally {if (activeRun === current) activeRun = undefined;}
  }

  function start(lastSuccessAt = null) {
    if (!stopped) throw new Error('El programador de respaldos ya está iniciado');
    stopped = false;
    const last = lastSuccessAt instanceof Date ? lastSuccessAt.getTime() : Number(lastSuccessAt);
    schedule(Number.isFinite(last) && last > 0 ? Math.max(0, intervalMs - (now() - last)) : 0);
  }

  async function stop() {
    stopped = true;
    if (timer !== undefined) clearTimer(timer);
    timer = undefined;
    if (activeRun) await activeRun;
  }

  return {start, stop};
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
