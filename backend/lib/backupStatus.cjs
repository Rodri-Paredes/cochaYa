const DAY_MS = 24 * 60 * 60 * 1000;
const RUN_STATES = new Set(['disabled', 'never', 'running', 'succeeded', 'failed']);

function safeTimestamp(value) {
  if (typeof value !== 'string') return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

function summarizeBackupStatus(state = {}, now = Date.now()) {
  const enabled = state.enabled === true;
  const lastSuccessAt = safeTimestamp(state.lastSuccessAt);
  const lastAttemptAt = safeTimestamp(state.lastAttemptAt);
  const nextRunAt = safeTimestamp(state.nextRunAt);
  const lastSuccess = lastSuccessAt ? Date.parse(lastSuccessAt) : NaN;
  const stale = enabled && (!Number.isFinite(lastSuccess) || now - lastSuccess >= DAY_MS);
  const health = !enabled ? 'disabled'
    : state.running === true ? 'running'
      : state.lastRunStatus === 'failed' ? 'failed'
        : stale ? 'stale' : 'recent';
  const retentionDays = Number.isSafeInteger(state.retentionDays) && state.retentionDays >= 1 && state.retentionDays <= 3650
    ? state.retentionDays : null;

  return {
    enabled,
    health,
    running: enabled && state.running === true,
    lastAttemptAt,
    lastSuccessAt,
    lastRunStatus: RUN_STATES.has(state.lastRunStatus) ? state.lastRunStatus : 'never',
    nextRunAt,
    retentionDays: enabled ? retentionDays : null,
  };
}

module.exports = {summarizeBackupStatus, DAY_MS};
