const test = require('node:test');
const assert = require('node:assert/strict');
const {loadNotificationsModule} = require('../notificationRuntime.cjs');

test('Expo Go no carga el módulo nativo de push remoto', () => {
  let loaded = false;
  const result = loadNotificationsModule({
    executionEnvironment: 'storeClient',
    load: () => {loaded = true; return {};},
  });

  assert.equal(result, null);
  assert.equal(loaded, false);
});

test('una compilación de desarrollo conserva las funciones de notificaciones', () => {
  const notifications = {addNotificationReceivedListener() {}};
  const result = loadNotificationsModule({
    executionEnvironment: 'bare',
    load: () => notifications,
  });

  assert.equal(result, notifications);
});
