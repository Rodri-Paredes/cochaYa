import Constants from 'expo-constants';
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import {request} from './api';

Notifications.setNotificationHandler({
 handleNotification: async () => ({shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false}),
});

export async function enablePush(){
 if(Constants.executionEnvironment==='storeClient')throw Error('Push requiere la compilación de desarrollo de cochaYa!. En Expo Go puedes consultar los avisos internos.');
 const projectId=Constants.expoConfig?.extra?.eas?.projectId||Constants.easConfig?.projectId;
 if(!projectId)throw Error('Falta EXPO_PUBLIC_EAS_PROJECT_ID en la configuración de la compilación.');
 if(Platform.OS==='android')await Notifications.setNotificationChannelAsync('incidencias',{name:'Seguimiento de incidencias',importance:Notifications.AndroidImportance.HIGH});
 let permission=await Notifications.getPermissionsAsync();if(permission.status!=='granted')permission=await Notifications.requestPermissionsAsync();if(permission.status!=='granted')throw Error('Permiso de notificaciones denegado. Los avisos siguen disponibles dentro de la aplicación.');
 const token=(await Notifications.getExpoPushTokenAsync({projectId})).data;await request('/notifications/devices',{token});await SecureStore.setItemAsync('pushToken',token);
 return 'Dispositivo registrado para notificaciones';
}
export async function disablePush(){const token=await SecureStore.getItemAsync('pushToken');if(token){await request('/notifications/devices',{token},'DELETE');await SecureStore.deleteItemAsync('pushToken');}}
