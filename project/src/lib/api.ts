const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export type SessionUser = { _id: string; name: string; email: string; role: 'citizen' | 'technician' | 'admin'; token: string; refreshToken?: string };
export const getToken = () => localStorage.getItem('cochacity_token');
export const getSession = (): SessionUser | null => { try { return JSON.parse(localStorage.getItem('cochacity_user') || 'null'); } catch { return null; } };
export const clearSession = () => { localStorage.removeItem('cochacity_token'); localStorage.removeItem('cochacity_user'); };
export function saveSession(user: SessionUser) { localStorage.setItem('cochacity_token', user.token); localStorage.setItem('cochacity_user', JSON.stringify(user)); }
let refreshing: Promise<boolean> | undefined;
async function renew() {
 const user=getSession();if(!user?.refreshToken)return false;
 const r=await fetch(API_URL+'/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:user.refreshToken}),signal:AbortSignal.timeout(15000)});
 if(r.status===401)return false;
 if(!r.ok)throw Error('No se pudo renovar la sesión. Reintenta');
 const data=await r.json();if(getSession()?.refreshToken!==user.refreshToken)return false;
 saveSession({...user,token:data.token});return true;
}
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
 const request=()=>fetch(`${API_URL}${path}`, { ...options, signal: options.signal || AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json', ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}), ...(options.headers || {}) } });
 let response:Response;
 try {
  response=await request();
  if(response.status===401&&getToken()&&!path.startsWith('/auth/login')&&!path.startsWith('/auth/register')){
   if(!refreshing)refreshing=renew().finally(()=>{refreshing=undefined;});
   if(await refreshing)response=await request();
   else{clearSession();window.location.assign('/login');}
  }
 } catch {throw new Error('No se pudo conectar al servidor. Reintenta cuando vuelva la conexión');}
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.message||'No se pudo completar la solicitud');
 return data as T;
}
export async function login(email:string,password:string){const user=await api<SessionUser>('/auth/login',{method:'POST',body:JSON.stringify({email,password})});saveSession(user);return user;}
export async function logout(){const refreshToken=getSession()?.refreshToken;await api('/auth/logout',{method:'POST',body:JSON.stringify({refreshToken})});clearSession();window.location.assign('/login');}
