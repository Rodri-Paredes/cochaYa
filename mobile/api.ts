import * as SecureStore from 'expo-secure-store';
export const apiUrl=process.env.EXPO_PUBLIC_API_URL||'http://10.0.2.2:5000/api';
export type Session={token:string;refreshToken?:string;name:string;role:string};
let refresh:Promise<string|null>|undefined;
async function renew(){const raw=await SecureStore.getItemAsync('session');if(!raw)return null;const session=JSON.parse(raw) as Session;if(!session.refreshToken)return null;const r=await fetch(apiUrl+'/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:session.refreshToken}),signal:AbortSignal.timeout(15000)});if(r.status===401)return null;if(!r.ok)throw Error('No se pudo renovar la sesión');const data=await r.json();await SecureStore.setItemAsync('session',JSON.stringify({...session,token:data.token}));return data.token as string;}
export async function request<T>(path:string,body?:unknown,method=body?'POST':'GET'):Promise<T>{
 const raw=await SecureStore.getItemAsync('session');let token=raw?(JSON.parse(raw) as Session).token:undefined;
 const send=()=>fetch(apiUrl+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
 let r:Response;try{r=await send();if(r.status===401&&token&&!path.startsWith('/auth/login')){if(!refresh)refresh=renew().finally(()=>{refresh=undefined;});token=(await refresh)||undefined;if(token)r=await send();else{await SecureStore.deleteItemAsync('session');throw Error('Tu sesión venció. Vuelve a ingresar.');}}}catch(e){if(e instanceof Error&&e.message.includes('sesión'))throw e;throw Error('Sin conexión. Conservamos los campos para que puedas reintentar.');}
 const data=await r.json();if(!r.ok)throw Error(data.message||'Solicitud rechazada');return data;
}
