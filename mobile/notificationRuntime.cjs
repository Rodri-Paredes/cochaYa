function loadNotificationsModule({executionEnvironment, load}) {
  if (executionEnvironment === 'storeClient') return null;
  return load();
}

module.exports = {loadNotificationsModule};
