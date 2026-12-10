const assert = require('node:assert/strict');
const test = require('node:test');
const {startNoticePolling} = require('../noticePolling.cjs');

function harness(initialState = 'active') {
  let appState = initialState;
  let tick;
  let stateListener;
  let cleared = false;
  let unsubscribed = false;
  let calls = 0;
  const cleanup = startNoticePolling({
    enabled: true,
    getAppState: () => appState,
    subscribe: listener => {stateListener = listener; return {remove: () => {unsubscribed = true;}};},
    onRefresh: async () => {calls += 1;},
    intervalMs: 30000,
    setIntervalFn: (callback, delay) => {assert.equal(delay, 30000); tick = callback; return 'timer';},
    clearIntervalFn: timer => {assert.equal(timer, 'timer'); cleared = true;},
  });
  return {
    get calls() {return calls;},
    get cleared() {return cleared;},
    get unsubscribed() {return unsubscribed;},
    tick: () => tick(),
    changeState: state => {appState = state; stateListener(state);},
    cleanup,
  };
}

test('no programa el sondeo si Avisos no es la pantalla activa', () => {
  let timers = 0;
  let subscriptions = 0;
  const cleanup = startNoticePolling({
    enabled: false,
    getAppState: () => 'active',
    subscribe: () => {subscriptions += 1; return {remove() {}};},
    onRefresh: async () => {},
    setIntervalFn: () => {timers += 1; return 1;},
    clearIntervalFn: () => {},
  });
  cleanup();
  assert.equal(timers, 0);
  assert.equal(subscriptions, 0);
});

test('refresca periódicamente solo en primer plano y al regresar actualiza de inmediato', async () => {
  const polling = harness('active');
  polling.tick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(polling.calls, 1);

  polling.changeState('background');
  polling.tick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(polling.calls, 1);

  polling.changeState('active');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(polling.calls, 2);
  polling.cleanup();
});

test('al desmontar elimina el temporizador y no acepta respuestas de estado tardías', async () => {
  const polling = harness('background');
  polling.cleanup();
  assert.equal(polling.cleared, true);
  assert.equal(polling.unsubscribed, true);
  polling.changeState('active');
  polling.tick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(polling.calls, 0);
});
