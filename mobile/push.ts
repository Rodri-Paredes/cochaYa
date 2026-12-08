import Constants from 'expo-constants';
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {getNotifications} from './notifications';
import {request} from './api';
const {reconcilePushPermission} = require('./pushPermission.cjs') as {
 reconcilePushPermission: (options: {permissionGranted: boolean; token: string | null; deactivate: (token: string) => Promise<unknown>; clearToken: () => Promise<unknown>}) => Promise<boolean>;
};

getNotifications()?.setNotificationHandler({
 handleNotification: async () => ({shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false}),
});

export async function enablePush(){
 if(Constants.executionEnvironment==='storeClient')throw Error('Push requiere la compilación de desarrollo de cochaYa!. En Expo Go puedes consultar los avisos internos.');
 const Notifications=getNotifications();
 if(!Notifications)throw Error('Push requiere la compilación de desarrollo de cochaYa!. En Expo Go puedes consultar los avisos internos.');
 const projectId=Constants.expoConfig?.extra?.eas?.projectId||Constants.easConfig?.projectId;
 if(!projectId)throw Error('Falta EXPO_PUBLIC_EAS_PROJECT_ID en la configuración de la compilación.');
 if(Platform.OS==='android')await Notifications.setNotificationChannelAsync('incidencias',{name:'Seguimiento de incidencias',importance:Notifications.AndroidImportance.HIGH});
 let permission=await Notifications.getPermissionsAsync();if(permission.status!=='granted')permission=await Notifications.requestPermissionsAsync();if(permission.status!=='granted')throw Error('Permiso de notificaciones denegado. Los avisos siguen disponibles dentro de la aplicación.');
 const token=(await Notifications.getExpoPushTokenAsync({projectId})).data;await request('/notifications/devices',{token});await SecureStore.setItemAsync('pushToken',token);
 return 'Dispositivo registrado para notificaciones';
}
export async function disablePush(){const token=await SecureStore.getItemAsync('pushToken');if(token){await request('/notifications/devices',{token},'DELETE');await SecureStore.deleteItemAsync('pushToken');}}

export async function reconcilePushRegistration(){
 const Notifications=getNotifications();
 if(!Notifications)return false;
 const permission=await Notifications.getPermissionsAsync();
 const token=await SecureStore.getItemAsync('pushToken');
 return reconcilePushPermission({
  permissionGranted:permission.granted||permission.status==='granted',
  token,
  deactivate:token=>request('/notifications/devices',{token},'DELETE'),
  clearToken:()=>SecureStore.deleteItemAsync('pushToken'),
 });
}
