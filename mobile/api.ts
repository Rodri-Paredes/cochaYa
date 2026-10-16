import * as SecureStore from 'expo-secure-store';
import {parseStoredSession} from './sessionValidation';
import type {Session} from './sessionValidation';
import {timeoutFailureMessage} from './requestFailure.cjs';
export {parseStoredSession, validateSession} from './sessionValidation';
export type {Session} from './sessionValidation';
export const apiUrl=process.env.EXPO_PUBLIC_API_URL||'http://10.0.2.2:5000/api';
let refresh:Promise<string|null>|undefined;
async function responseData(r:Response):Promise<{message?:string}> {try{const data:unknown=await r.json();if(data&&typeof data==='object')return data as {message?:string};}catch{if(!r.ok)return {};}if(r.ok)throw Error('El servidor devolvió una respuesta ilegible. No podemos confirmar la operación; revisa su estado antes de volver a intentarlo.');return {};}
async function renew(){const raw=await SecureStore.getItemAsync('session');if(!raw)return null;let session:Session;try{session=parseStoredSession(raw);}catch{await SecureStore.deleteItemAsync('session').catch(()=>{});return null;}const r=await fetch(apiUrl+'/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:session.refreshToken}),signal:AbortSignal.timeout(15000)});if(r.status===401)return null;if(!r.ok)throw Error('No se pudo renovar la sesión');let data:{token?:unknown};try{data=await responseData(r) as {token?:unknown};}catch{return null;}if(typeof data.token!=='string'||!data.token.trim())return null;await SecureStore.setItemAsync('session',JSON.stringify({...session,token:data.token}));return data.token;}
export async function request<T>(path:string,body?:unknown,method=body?'POST':'GET'):Promise<T>{
 const raw=await SecureStore.getItemAsync('session');let token:string|undefined;
 if(raw){try{token=parseStoredSession(raw).token;}catch{await SecureStore.deleteItemAsync('session').catch(()=>{});}}
 const send=()=>fetch(apiUrl+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
 let r:Response;try{r=await send();if(r.status===401&&token&&!path.startsWith('/auth/login')){if(!refresh)refresh=renew().finally(()=>{refresh=undefined;});token=(await refresh)||undefined;if(token)r=await send();else{await SecureStore.deleteItemAsync('session');throw Error('Tu sesión venció. Vuelve a ingresar.');}}}catch(e){const timeoutMessage=timeoutFailureMessage(e,!['GET','HEAD','OPTIONS'].includes(method.toUpperCase()));if(timeoutMessage)throw Error(timeoutMessage);if(e instanceof Error&&e.message.includes('sesión'))throw e;throw Error('Sin conexión. Conservamos los campos para que puedas reintentar.');}
 const data=await responseData(r);if(!r.ok)throw Error(data.message||'Solicitud rechazada');return data as T;
}
