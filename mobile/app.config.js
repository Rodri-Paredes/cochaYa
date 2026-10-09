module.exports = {
  expo: {
    name: 'cochaYa!',
    slug: 'cochacity-demo',
    version: '1.0.0',
    platforms: ['android', 'ios'],
    plugins: [
      ['expo-image-picker', {
        photosPermission: 'Seleccionar evidencia de una incidencia',
        cameraPermission: 'Fotografiar una incidencia',
      }],
      ['expo-location', {locationWhenInUsePermission: 'Ubicar la incidencia reportada'}],
      'expo-secure-store',
      'expo-notifications',
    ],
    android: {package: 'bo.cochacity.demo'},
    ios: {bundleIdentifier: 'bo.cochacity.demo'},
    extra: {eas: {projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID || undefined}},
  },
};
