function startNoticePolling({
  enabled,
  getAppState,
  subscribe,
  onRefresh,
  intervalMs = 30000,
  setIntervalFn = setInterval,
  clearIntervalFn = clearInterval,
}) {
  if (!enabled) return () => {};

  let active = true;
  const refreshIfForeground = () => {
    if (!active || getAppState() !== 'active') return;
    Promise.resolve().then(onRefresh).catch(() => {});
  };
  const timer = setIntervalFn(refreshIfForeground, intervalMs);
  const subscription = subscribe(state => {
    if (state === 'active') refreshIfForeground();
  });

  return () => {
    active = false;
    clearIntervalFn(timer);
    subscription?.remove?.();
  };
}

module.exports = {startNoticePolling};
