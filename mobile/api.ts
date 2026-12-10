import * as SecureStore from 'expo-secure-store';
import {parseStoredSession} from './sessionValidation';
import type {Session} from './sessionValidation';
import {markOutcomeUnknown, timeoutFailureMessage} from './requestFailure.cjs';

export {parseStoredSession, validateSession} from './sessionValidation';
export type {Session} from './sessionValidation';
export const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000/api';

type SessionLifecycle = {
  generation: number;
  canRefresh: boolean;
  invalidate: () => number;
  beginLogout: () => number;
  save: (session: Session) => Promise<boolean>;
  saveRefreshedToken: (input: {expectedGeneration: number; userId: string; refreshToken: string; token: string}) => Promise<Session | null>;
  mergeProfile: (input: {userId: string; profile: Partial<Session>}) => Promise<Session | null>;
  clearAtGeneration: (input: {expectedGeneration: number; userId: string; refreshToken?: string}) => Promise<boolean>;
  clearRawIfCurrent: (raw: string) => Promise<boolean>;
};

const {createSessionLifecycle} = require('./sessionLifecycle.cjs') as {
  createSessionLifecycle: (store: {
    read: () => Promise<Session | null>;
    readRaw: () => Promise<string | null>;
    write: (session: Session) => Promise<void>;
    remove: () => Promise<void>;
  }) => SessionLifecycle;
};

async function readStoredSession(): Promise<Session | null> {
  const raw = await SecureStore.getItemAsync('session');
  if (!raw) return null;
  try {
    return parseStoredSession(raw);
  } catch {
    return null;
  }
}

const sessionLifecycle = createSessionLifecycle({
  read: readStoredSession,
  readRaw: () => SecureStore.getItemAsync('session'),
  write: async session => { await SecureStore.setItemAsync('session', JSON.stringify(session)); },
  remove: async () => { await SecureStore.deleteItemAsync('session'); },
});

type RefreshJob = {userId: string; refreshToken: string; generation: number; promise: Promise<string | null>};
let refresh: RefreshJob | undefined;

export function beginSessionLogout(): number {
  refresh = undefined;
  return sessionLifecycle.beginLogout();
}

export async function persistSession(session: Session): Promise<boolean> {
  return sessionLifecycle.save(session);
}

export async function persistProfileSession(userId: string, profile: Partial<Session>): Promise<Session | null> {
  return sessionLifecycle.mergeProfile({userId, profile});
}

export async function clearSessionAtGeneration(input: {expectedGeneration: number; userId: string; refreshToken?: string}): Promise<boolean> {
  return sessionLifecycle.clearAtGeneration(input);
}

export async function clearInvalidSession(raw: string): Promise<boolean> {
  return sessionLifecycle.clearRawIfCurrent(raw);
}

async function renew(sessionAtRequest: Session, expectedGeneration: number): Promise<string | null> {
  const current = await readStoredSession();
  if (sessionLifecycle.generation !== expectedGeneration || current?._id !== sessionAtRequest._id || current.refreshToken !== sessionAtRequest.refreshToken) return null;

  const response = await fetch(apiUrl + '/auth/refresh', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({refreshToken: sessionAtRequest.refreshToken}),
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw Error('No se pudo renovar la sesión');

  let data: {token?: unknown};
  try {
    data = await responseData(response) as {token?: unknown};
  } catch {
    return null;
  }
  if (typeof data.token !== 'string' || !data.token.trim()) return null;

  const saved = await sessionLifecycle.saveRefreshedToken({
    expectedGeneration,
    userId: sessionAtRequest._id,
    refreshToken: sessionAtRequest.refreshToken,
    token: data.token,
  });
  return saved?.token || null;
}

function refreshAccessToken(sessionAtRequest: Session, expectedGeneration: number): Promise<string | null> {
  if (!sessionLifecycle.canRefresh) return Promise.resolve(null);
  if (refresh?.userId === sessionAtRequest._id && refresh.refreshToken === sessionAtRequest.refreshToken && refresh.generation === expectedGeneration) {
    return refresh.promise;
  }

  let job: RefreshJob;
  const promise = renew(sessionAtRequest, expectedGeneration).finally(() => {
    if (refresh === job) refresh = undefined;
  });
  job = {userId: sessionAtRequest._id, refreshToken: sessionAtRequest.refreshToken, generation: expectedGeneration, promise};
  refresh = job;
  return promise;
}

async function responseData(response: Response): Promise<{message?: string}> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === 'object') return data as {message?: string};
  } catch {
    if (!response.ok) return {};
  }
  if (response.ok) throw Error('El servidor devolvió una respuesta ilegible. No podemos confirmar la operación; revisa su estado antes de volver a intentarlo.');
  return {};
}

export async function request<T>(path: string, body?: unknown, method = body ? 'POST' : 'GET'): Promise<T> {
  const isIncidentSubmission = path === '/incidents' && method.toUpperCase() === 'POST';
  const sessionGeneration = sessionLifecycle.generation;
  const raw = await SecureStore.getItemAsync('session');
  let session: Session | null = null;
  if (raw) {
    try {
      session = parseStoredSession(raw);
    } catch {
      await sessionLifecycle.clearRawIfCurrent(raw);
    }
  }
  let token = session?.token;

  const send = () => fetch(apiUrl + path, {
    method,
    headers: {'Content-Type': 'application/json', ...(token ? {Authorization: 'Bearer ' + token} : {})},
    ...(body ? {body: JSON.stringify(body)} : {}),
    signal: AbortSignal.timeout(20000),
  });

  let response: Response;
  try {
    response = await send();
    if (response.status === 401 && session && !path.startsWith('/auth/login') && !path.startsWith('/auth/register') && !path.startsWith('/auth/logout')) {
      token = await refreshAccessToken(session, sessionGeneration) || undefined;
      if (token) response = await send();
      else {
        await sessionLifecycle.clearAtGeneration({
          expectedGeneration: sessionGeneration,
          userId: session._id,
          refreshToken: session.refreshToken,
        });
        throw Error('Tu sesión venció. Vuelve a ingresar.');
      }
    }
  } catch (error) {
    const timeoutMessage = timeoutFailureMessage(error, !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase()));
    const failure = Error(timeoutMessage || 'Sin conexión. Conservamos los campos para que puedas reintentar.');
    if (isIncidentSubmission && !(error instanceof Error && error.message.includes('sesión'))) throw markOutcomeUnknown(failure);
    throw error instanceof Error && error.message.includes('sesión') ? error : failure;
  }

  let data: {message?: string};
  try {
    data = await responseData(response);
  } catch (error) {
    if (isIncidentSubmission && response.ok) throw markOutcomeUnknown(error);
    throw error;
  }
  if (!response.ok) {
    const failure = Error(data.message || 'Solicitud rechazada');
    if (isIncidentSubmission && response.status >= 500) throw markOutcomeUnknown(failure);
    throw failure;
  }
  return data as T;
}
