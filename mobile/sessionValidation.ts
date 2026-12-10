export type Session={_id:string;token:string;refreshToken:string;name:string;email:string;role:'citizen'|'technician'|'admin'};

export function validateSession(value:unknown): asserts value is Session {
 const session=value as Partial<Session>|null;
 if(!session||typeof session._id!=='string'||!session._id.trim()||typeof session.token!=='string'||!session.token.trim()||typeof session.refreshToken!=='string'||! /^[a-f0-9]{64}$/.test(session.refreshToken)||typeof session.name!=='string'||!session.name.trim()||typeof session.email!=='string'||!session.email.trim()||!['citizen','technician','admin'].includes(session.role||'')) throw Error('El servidor no devolvió una sesión válida. No se inició sesión; inténtalo otra vez.');
}

export function parseStoredSession(raw: string): Session {
 let value: unknown;
 try {value = JSON.parse(raw);} catch {throw Error('La sesión guardada no es válida. Inicia sesión de nuevo.');}
 validateSession(value);
 return value;
}
