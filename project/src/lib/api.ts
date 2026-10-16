import {markOutcomeUnknown, timeoutFailureMessage} from './requestFailure.cjs';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export type SessionUser = { _id: string; name: string; email: string; role: 'citizen' | 'technician' | 'admin'; token: string; refreshToken: string };
export const getToken = () => localStorage.getItem('cochacity_token');
export const clearSession = () => { localStorage.removeItem('cochacity_token'); localStorage.removeItem('cochacity_user'); };
function isSessionUser(value: unknown): value is SessionUser {
 const user=value as Partial<SessionUser>|null;
 return !!user && typeof user._id==='string' && !!user._id.trim() && typeof user.name==='string' && !!user.name.trim() && typeof user.email==='string' && !!user.email.trim() && typeof user.role==='string' && ['citizen','technician','admin'].includes(user.role) && typeof user.token==='string' && !!user.token.trim() && typeof user.refreshToken==='string' && /^[a-f0-9]{64}$/.test(user.refreshToken);
}
export const getSession = (): SessionUser | null => {
 try {
  const raw=localStorage.getItem('cochacity_user');if(!raw){if(localStorage.getItem('cochacity_token'))clearSession();return null;}
  const value:unknown=JSON.parse(raw);
  if(!isSessionUser(value)||localStorage.getItem('cochacity_token')!==value.token){clearSession();return null;}
  return value;
 } catch {
  try { clearSession(); }
  catch { /* El almacenamiento puede no estar disponible; la sesión igual se rechaza. */ }
  return null;
 }
};
export function saveSession(user: SessionUser) {
 if (!isSessionUser(user)) {
  throw new Error('El servidor no devolvió una sesión válida. No se inició sesión; inténtalo otra vez.');
 }
 localStorage.setItem('cochacity_token', user.token); localStorage.setItem('cochacity_user', JSON.stringify(user));
}
let refreshing: Promise<boolean> | undefined;
async function responseData(response: Response): Promise<{message?: string}> {
 try {
  const data: unknown = await response.json();
  if (data && typeof data === 'object') return data as {message?: string};
 }
 catch {
  if (!response.ok) return {};
 }
 if (response.ok) throw new Error('El servidor devolvió una respuesta ilegible. No podemos confirmar la operación; revisa su estado antes de volver a intentarlo.');
 return {};
}
async function renew() {
 const user=getSession();if(!user?.refreshToken)return false;
 const r=await fetch(API_URL+'/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:user.refreshToken}),signal:AbortSignal.timeout(15000)});
 if(r.status===401)return false;
 if(!r.ok)throw Error('No se pudo renovar la sesión. Reintenta');
 let data:{token?:unknown};try{data=await responseData(r) as {token?:unknown};}catch{return false;}
 if(typeof data.token!=='string'||!data.token.trim()||getSession()?.refreshToken!==user.refreshToken)return false;
 saveSession({...user,token:data.token});return true;
}
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
 const isIncidentSubmission=path==='/incidents'&&(options.method||'GET').toUpperCase()==='POST';
 const request=()=>fetch(`${API_URL}${path}`, { ...options, signal: options.signal || AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json', ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}), ...(options.headers || {}) } });
 let response:Response;
 try {
  response=await request();
  if(response.status===401&&getToken()&&!path.startsWith('/auth/login')&&!path.startsWith('/auth/register')){
   if(!refreshing)refreshing=renew().finally(()=>{refreshing=undefined;});
   if(await refreshing)response=await request();
   else{clearSession();window.location.assign('/login');}
  }
 } catch (error) {
  const method=(options.method||'GET').toUpperCase();
  const timeoutMessage=timeoutFailureMessage(error,!['GET','HEAD','OPTIONS'].includes(method));
  const failure=new Error(timeoutMessage||'No se pudo conectar al servidor. Reintenta cuando vuelva la conexión');
  if(isIncidentSubmission&&!(error instanceof Error&&error.message.toLowerCase().includes('sesión')))throw markOutcomeUnknown(failure);
  throw failure;
 }
 let data:{message?:string};
 try { data=await responseData(response); }
 catch(error) { if(isIncidentSubmission&&response.ok)throw markOutcomeUnknown(error); throw error; }
 if(!response.ok){const failure=new Error(data.message||'No se pudo completar la solicitud');if(isIncidentSubmission&&response.status>=500)throw markOutcomeUnknown(failure);throw failure;}
 return data as T;
}
export async function login(email:string,password:string){const user=await api<SessionUser>('/auth/login',{method:'POST',body:JSON.stringify({email,password})});saveSession(user);return user;}
export async function logout(){const refreshToken=getSession()?.refreshToken;try{await api('/auth/logout',{method:'POST',body:JSON.stringify({refreshToken})});}finally{clearSession();window.location.assign('/login');}}
