import Constants from 'expo-constants';

const {loadNotificationsModule} = require('./notificationRuntime.cjs') as {
  loadNotificationsModule: (options: {
    executionEnvironment: string | null;
    load: () => typeof import('expo-notifications');
  }) => typeof import('expo-notifications') | null;
};

export function getNotifications() {
  return loadNotificationsModule({
    executionEnvironment: Constants.executionEnvironment,
    load: () => require('expo-notifications') as typeof import('expo-notifications'),
  });
}
