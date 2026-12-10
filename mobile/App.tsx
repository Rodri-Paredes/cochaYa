import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {ActivityIndicator, AppState, Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type ImageStyle, type ScrollViewInstance, type TextInputInstance} from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import {getNotifications} from './notifications';
import type {NotificationResponse} from 'expo-notifications';
import {isOutcomeUnknown} from './requestFailure.cjs';
import {encodePhotosForApi, validateSelectedPhotoSize} from './imageUploads';
import Constants from 'expo-constants';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {
  ArrowLeft, ArrowRight, Bell, Building2, CalendarDays, Camera, Check, ChevronRight, CircleAlert, Clock3,
  ClipboardCheck, Crosshair, Droplets, FileText, ImagePlus, Layers3, Lightbulb, LogOut, MapPin,
  Plus, RefreshCw, Search, ShieldCheck, Sparkles, Trash2, Trees, UserRound, Wrench, CircleCheck,
} from 'lucide-react-native';
import {beginSessionLogout, clearInvalidSession, clearSessionAtGeneration, parseStoredSession, persistProfileSession, persistSession, request, validateSession, type Session} from './api';
import {SvgXml} from 'react-native-svg';
import {configureCategoryVisuals,getCategoryVisual,iconSvg,subscribeCategoryVisuals,getCategoryVisualVersion} from './incidentMapVisuals';
import IncidentMap, {type MapIncident} from './IncidentMap';
import AdminDuplicatePicker from './AdminDuplicatePicker';
import {enablePush, disablePush, reconcilePushRegistration} from './push';
import LocationMap from './LocationMap';
import NearbyReports, {type NearbyItem} from './NearbyReports';
import {isInCochabamba} from './cochabambaBounds';
import {Action, Brand, C, Eyebrow, StatusPill, Surface} from './ui';
const {submitConfirmedReport, summarizeConfirmedReport} = require('./reportSubmission.cjs') as {
  summarizeConfirmedReport: (report: Report) => Report;
  submitConfirmedReport: (options: {
    payload: {title: string; description: string; category: string; latitude: number; longitude: number; images: string[]; operationKey: string};
    create: (payload: {title: string; description: string; category: string; latitude: number; longitude: number; images: string[]; operationKey: string}) => Promise<Report>;
    onConfirmed: (report: Report) => void;
    refresh?: (report: Report) => Promise<unknown>;
  }) => Promise<Report>;
};
const {checkSubmissionStatus} = require('./submissionStatus.cjs') as {
  checkSubmissionStatus: (options: {operationKey: string; lookup: (key: string) => Promise<unknown>; onConfirmed: (receipt: { _id: string; title: string; status: string; createdAt: string }) => void}) => Promise<{ _id: string; title: string; status: string; createdAt: string }>;
};

type HistoryEntry = {note: string; status: string; changedAt: string; evidence?: string[]; changedBy?: {name: string}};
type Report = {_id: string; title: string; description: string; status: string; priority?: string; category?: string; categoryName?: string; createdAt?: string; assignedTeam?: {name: string; _id?: string}; assignedTo?: {name: string; _id?: string}; reportedBy?: {name: string}; latitude: number; longitude: number; images?: string[]; __v: number; history?: HistoryEntry[]};
type Technician = {_id: string; name: string; email?: string};
type AdminTeam = {_id: string; name: string; active: boolean; members: Technician[]};
type AdminMetrics = {total: number; pending: number; inProgress: number; resolved: number; closed: number; rejected: number; duplicate: number; technicians: number};
type AdminPeriod = {from: string; to: string};
type Notice = {_id: string; title: string; body: string; incident: string; readAt: string | null; createdAt: string};
type PushResponseData = {notificationId?: string; incidentId?: string};
type Category = {code: string; name: string; active: boolean; icon?: string; color?: string};
type NearbyCriteria = {category: string; latitude: string; longitude: string};
type NearbySearchState = {items: NearbyItem[]; loading: boolean; searched: boolean; error: string};
type NearbySearchController = {
  invalidate: () => void;
  search: (criteria: NearbyCriteria, load: (criteria: NearbyCriteria) => Promise<unknown>) => Promise<boolean>;
};
type Screen = 'home' | 'report' | 'notices' | 'detail' | 'profile';
type AuthMode = 'landing' | 'login' | 'register';
type ListFilter = 'all' | 'pending' | 'in_progress' | 'done' | 'resolved' | 'closed' | 'rejected' | 'duplicate';
const {buildAdminPeriodBounds, buildAdminQueries, formatAdminPeriodLabel} = require('./adminPeriod.cjs') as {
  buildAdminPeriodBounds: (from: string, to: string) => {from?: string; to?: string};
  buildAdminQueries: (value: {page: number; filter: ListFilter; search: string; from: string; to: string}) => {list: string; metrics: string};
  formatAdminPeriodLabel: (from: string, to: string) => string;
};
const {adminActionNote, buildAdminChanges, reconcileAdminDraft, snapshotAdminBaseline} = require('./adminChangeSet.cjs') as {
  adminActionNote: (changes: {status?: string; assignedTo?: string; assignedTeam?: string | null; priority?: string}, reason: string) => string;
  snapshotAdminBaseline: (report: Report) => {assignee: string; team: string; priority: string};
  buildAdminChanges: (baseline: {assignee: string; team: string; priority: string}, draft: {assignee: string; team: string; priority: string}) => {assignmentChanged: boolean; priorityChanged: boolean; hasChanges: boolean; changes: {assignedTo?: string; assignedTeam?: string | null; priority?: string}};
  reconcileAdminDraft: (baseline: {assignee: string; team: string; priority: string}, draft: {assignee: string; team: string; priority: string; reason: string}, report: Report) => {baseline: {assignee: string; team: string; priority: string}; draft: {assignee: string; team: string; priority: string; reason: string}};
};
const {completeNotificationOpen, openNotificationIncident} = require('./notificationOpen.cjs') as {
  completeNotificationOpen: (options: {
    incidentId: string; notificationId?: string; openIncident: (id: string) => Promise<Report | undefined>;
    markRead: (id: string) => Promise<unknown>; refresh: () => Promise<void>;
  }) => Promise<boolean>;
  openNotificationIncident: (options: {
    responseId: string; incidentId: string; notificationId?: string; handledResponses: Set<string>;
    openIncident: (id: string) => Promise<Report | undefined>; markRead: (id: string) => Promise<unknown>; refresh: () => Promise<void>;
  }) => Promise<boolean>;
};
const {clampNoticePage, parseNoticeFeed} = require('./noticeFeed.cjs') as {
  clampNoticePage: (page: number, total: number, pageSize?: number) => number;
  parseNoticeFeed: (value: unknown) => {items: Notice[]; total: number; unread: number; page: number; limit: number};
};
const {startNoticePolling} = require('./noticePolling.cjs') as {
  startNoticePolling: (options: {
    enabled: boolean;
    getAppState: () => string | null;
    subscribe: (listener: (state: string) => void) => {remove: () => void};
    onRefresh: () => Promise<unknown>;
    intervalMs?: number;
  }) => () => void;
};
const {createPhotoPickerGate, withPhotoPickerTimeout} = require('./photoPickerGate.cjs') as {
  createPhotoPickerGate: () => (operation: () => Promise<void>) => Promise<boolean>;
  withPhotoPickerTimeout: <T>(operation: Promise<T>, timeoutMs: number, timeoutMessage: string) => Promise<T>;
};
const {createPhotoPickerOptions} = require('./photoPickerOptions.cjs') as {createPhotoPickerOptions: (mode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode) => ImagePicker.ImagePickerOptions};
const PHOTO_PICKER_TIMEOUT_MS = 60_000;
const {createNearbySearchController} = require('./nearbySearch.cjs') as {
  createNearbySearchController: (onChange: (state: NearbySearchState) => void) => NearbySearchController;
};
const statusLabel: Record<string, string> = {pending: 'Recibido', in_progress: 'En proceso', resolved: 'Finalizado por técnico', closed: 'Cierre validado', rejected: 'Rechazado', duplicate: 'Duplicado'};
const priorityLabel: Record<string, string> = {low: 'Baja', medium: 'Media', high: 'Alta', critical: 'Crítica'};
const localDate = (value?: string) => value ? new Date(value).toLocaleDateString('es-BO', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/La_Paz'}) : '';
const localDateTime = (value: string) => new Date(value).toLocaleString('es-BO', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/La_Paz'});
const landingCategories = [
  {label: 'Baches y calzadas', Icon: Wrench},
  {label: 'Alumbrado público', Icon: Lightbulb},
  {label: 'Áreas verdes', Icon: Trees},
  {label: 'Basura y limpieza', Icon: Trash2},
  {label: 'Agua', Icon: Droplets},
  {label: 'Infraestructura', Icon: Building2},
];
const landingSteps = [
  {number: '01', title: 'Ubica el problema', description: 'Elige el punto en el mapa y cuenta qué ocurre.'},
  {number: '02', title: 'Envía el reporte', description: 'Añade una fotografía para describir mejor el lugar.'},
  {number: '03', title: 'Consulta el avance', description: 'Revisa los cambios de estado desde tu cuenta.'},
];

function Landing({open, markers, mapError, signedIn = false, isTech = false}: {open: (mode: AuthMode) => void; markers: MapIncident[]; mapError: boolean; signedIn?: boolean; isTech?: boolean}) {
  return <>
    <View style={s.landingTop}><Brand/><Pressable accessibilityRole="button" onPress={() => open('login')}><Text style={s.topLink}>{signedIn ? 'Volver al panel' : 'Ingresar'}</Text></Pressable></View>
    <View style={s.landingBody}>
      <Text style={s.placeLine}>Cochabamba, Bolivia</Text>
      <Text style={s.heroTitle}>Cuidemos lo que compartimos.</Text>
      <Text style={s.heroCopy}>¿Viste un bache, una luminaria apagada o un espacio descuidado? Repórtalo con su ubicación y consulta cómo avanza.</Text>
      <Action label={signedIn ? (isTech ? 'Ir a mis tareas' : 'Ir a mis reportes') : 'Reportar un problema'} icon={ArrowRight} onPress={() => open('login')}/>
      <Action label={signedIn ? (isTech ? 'Ver avisos' : 'Nuevo reporte') : 'Crear cuenta'} variant="outline" onPress={() => open('register')}/>
      <View style={s.landingMapSection}><View style={s.mapTitleRow}><View><Text style={s.sectionTitle}>Incidencias en Cochabamba</Text><Text style={s.mapCaption}>Casos de demostración en el área urbana</Text></View><View style={s.mapCount}><Text style={s.mapCountText}>{markers.length}</Text></View></View><IncidentMap items={markers} height={300}/><Text style={s.mapCaption}>{mapError ? 'El mapa no se pudo cargar. Comprueba tu conexión; puedes iniciar sesión para consultar tus reportes.' : 'Datos de demostración. Toca un punto para ver su categoría y estado.'}</Text></View>
      <View style={s.landingSection}><Text style={s.sectionTitle}>Problemas cotidianos, bien ubicados.</Text><Text style={s.bodyText}>Un reporte claro ayuda a identificar dónde hace falta atender.</Text><View style={s.landingCategoryGrid}>{landingCategories.map(({label, Icon}) => <View key={label} style={s.landingCategory}><Icon size={18} color={C.action}/><Text style={s.landingCategoryText}>{label}</Text></View>)}</View></View>
      <View style={s.landingSection}><Text style={s.sectionTitle}>Tres pasos para dejar constancia.</Text><Text style={s.bodyText}>De la observación a la respuesta.</Text><View style={s.landingStepList}>{landingSteps.map(step => <View key={step.number} style={s.landingStep}><Text style={s.landingStepNumber}>{step.number}</Text><View style={s.landingStepCopy}><Text style={s.landingStepTitle}>{step.title}</Text><Text style={s.bodyText}>{step.description}</Text></View></View>)}</View></View>
      <View style={s.academicNote}><ShieldCheck size={17} color={C.muted}/><Text style={s.academicText}>Proyecto académico de demostración. No es un servicio municipal oficial.</Text></View>
    </View>
  </>;
}

function FormInput({label, value, onChangeText, placeholder, secure = false, multiline = false, keyboardType, autoCapitalize, maxLength, onFocusInput}: {
  label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; secure?: boolean; multiline?: boolean;
  keyboardType?: 'email-address' | 'default' | 'numbers-and-punctuation'; autoCapitalize?: 'none' | 'sentences'; maxLength?: number;
  onFocusInput?: (input: TextInputInstance | null) => void;
}) {
  const inputRef = useRef<TextInputInstance>(null);
  return <View style={s.inputGroup}><Text style={s.inputLabel}>{label}</Text><TextInput
    ref={inputRef} onFocus={() => onFocusInput?.(inputRef.current)}
    accessibilityLabel={label} style={[s.input, multiline && s.inputMultiline]} value={value} onChangeText={onChangeText}
    placeholder={placeholder} placeholderTextColor="#9AA8BA" secureTextEntry={secure} multiline={multiline}
    keyboardType={keyboardType} autoCapitalize={autoCapitalize} maxLength={maxLength} textAlignVertical={multiline ? 'top' : 'center'}/></View>;
}

export default function App() {
  const [user, setUser] = useState<Session | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('landing');
  const [previewLanding, setPreviewLanding] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState('');
  const [profileName, setProfileName] = useState(''); const [currentPassword, setCurrentPassword] = useState(''); const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const runPhotoPicker = useRef(createPhotoPickerGate()).current;
  const [pushEnabled, setPushEnabled] = useState(false);
  const [busyTitle, setBusyTitle] = useState('Procesando solicitud'); const [reportSent, setReportSent] = useState(false);
  const [reportOutcomeUnknown, setReportOutcomeUnknown] = useState(false);
  const [publicMarkers, setPublicMarkers] = useState<MapIncident[]>([]); const [publicMapError, setPublicMapError] = useState(false);
  const [items, setItems] = useState<Report[]>([]); const [selected, setSelected] = useState<Report>();
  const [feedSyncError, setFeedSyncError] = useState(false);
  const [adminPage, setAdminPage] = useState(1); const [adminTotal, setAdminTotal] = useState(0); const [adminMetrics, setAdminMetrics] = useState<AdminMetrics>(); const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [adminPeriodOpen, setAdminPeriodOpen] = useState(false); const [adminFromDraft, setAdminFromDraft] = useState(''); const [adminToDraft, setAdminToDraft] = useState(''); const [adminPeriod, setAdminPeriod] = useState<AdminPeriod>({from: '', to: ''}); const [adminPeriodError, setAdminPeriodError] = useState('');
  const [adminTeams, setAdminTeams] = useState<AdminTeam[]>([]); const [adminAssignee, setAdminAssignee] = useState(''); const [adminTeamChoice, setAdminTeamChoice] = useState(''); const [adminPriority, setAdminPriority] = useState('medium'); const [adminReason, setAdminReason] = useState('');
  const adminBaseline = useRef({assignee: '', team: '', priority: 'medium'});
  const [duplicateTarget, setDuplicateTarget] = useState('');
  const adminListRequest = useRef(0); const adminDetailRequest = useRef(0);
  const feedRequest = useRef(0);
  const pageScroll = useRef<ScrollViewInstance>(null); const taskListOffset = useRef(0);
  const pageScrollOffset = useRef(0); const authScrollBeforeKeyboard = useRef<number | null>(null);
  const focusedAuthInput = useRef<TextInputInstance | null>(null); const keyboardTop = useRef<number | null>(null);
  const [taskFilter, setTaskFilter] = useState<ListFilter>('all'); const [taskSearch, setTaskSearch] = useState('');
  const [notices, setNotices] = useState<Notice[]>([]); const [unread, setUnread] = useState(0); const [noticePage, setNoticePage] = useState(1); const [noticeTotal, setNoticeTotal] = useState(0); const [noticeUnreadOnly, setNoticeUnreadOnly] = useState(false);
  const [noticeSyncError, setNoticeSyncError] = useState('');
  const noticeListRequest = useRef(0);
  const handledPushResponses = useRef(new Set<string>()); const pendingPushResponse = useRef<NotificationResponse | undefined>(undefined);
  useSyncExternalStore(subscribeCategoryVisuals,getCategoryVisualVersion,getCategoryVisualVersion);
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState(''); const [description, setDescription] = useState(''); const [category, setCategory] = useState('potholes');
  const [photos, setPhotos] = useState<string[]>([]); const [lat, setLat] = useState('-17.3895'); const [lng, setLng] = useState('-66.1568');
  const [confirmed, setConfirmed] = useState(false);
  const [nearbyState, setNearbyState] = useState<NearbySearchState>({items: [], loading: false, searched: false, error: ''});
  const nearbySearch = useRef<NearbySearchController | null>(null);
  if (!nearbySearch.current) nearbySearch.current = createNearbySearchController(setNearbyState);
  const [operationKey, setOperationKey] = useState(() => `${Date.now()}-${Math.random()}`);
  const [drafts, setDrafts] = useState<Record<string, {note: string; evidence: string[]}>>({});

  const revealFocusedAuthInput = () => {
    const top = keyboardTop.current;
    if (top === null) return;
    focusedAuthInput.current?.measureInWindow((_x, y, _width, height) => {
      const overlap = Math.max(0, y + height + 20 - top);
      const aboveViewport = Math.min(0, y - 24);
      if (overlap || aboveViewport) pageScroll.current?.scrollTo({y: Math.max(0, pageScrollOffset.current + overlap + aboveViewport), animated: true});
    });
  };
  const focusAuthInput = (input: TextInputInstance | null) => {
    if (authScrollBeforeKeyboard.current === null) authScrollBeforeKeyboard.current = pageScrollOffset.current;
    focusedAuthInput.current = input;
    requestAnimationFrame(revealFocusedAuthInput);
  };
  useEffect(() => {
    if (user || previewLanding || authMode === 'landing') return;
    const show = Keyboard.addListener('keyboardDidShow', event => {
      keyboardTop.current = event.endCoordinates.screenY;
      requestAnimationFrame(revealFocusedAuthInput);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTop.current = null;
      focusedAuthInput.current = null;
      if (authScrollBeforeKeyboard.current !== null) pageScroll.current?.scrollTo({y: authScrollBeforeKeyboard.current, animated: true});
      authScrollBeforeKeyboard.current = null;
    });
    return () => {show.remove(); hide.remove(); keyboardTop.current = null; focusedAuthInput.current = null; authScrollBeforeKeyboard.current = null;};
  }, [user, previewLanding, authMode]);

  async function run(fn: () => Promise<unknown>, label = 'Actualizando la información') {
    feedRequest.current++;
    setBusyTitle(label); setBusy(true); setError(''); setMessage('');
    try {await fn();} catch (e) {setError(e instanceof Error ? e.message : 'No se pudo completar la operación'); if (!await SecureStore.getItemAsync('session')) setUser(null);} finally {setBusy(false);}
  }
  async function loadNotices(page = noticePage, unreadOnly = noticeUnreadOnly) {
    const requestId = ++noticeListRequest.current;
    const query = new URLSearchParams({page: String(page), ...(unreadOnly ? {unread: 'true'} : {})});
    try {
      const rawFeed = await request<unknown>('/notifications?' + query);
      const feed = parseNoticeFeed(rawFeed);
      if (requestId !== noticeListRequest.current) return;
      const validPage = clampNoticePage(page, feed.total, feed.limit);
      if (feed.page !== validPage) throw new Error('El servidor devolvió una página de avisos incoherente. Conservamos la bandeja anterior; vuelve a intentar.');
      if (validPage !== page) {await loadNotices(validPage, unreadOnly); return;}
      setNotices(feed.items); setUnread(feed.unread); setNoticeTotal(feed.total); setNoticePage(page); setNoticeSyncError('');
    } catch (e) {
      if (requestId === noticeListRequest.current) setNoticeSyncError(e instanceof Error ? e.message : 'No se pudieron actualizar los avisos.');
      throw e;
    }
  }
  async function load(session = user, page = adminPage, filter = taskFilter, search = taskSearch, period = adminPeriod, refreshNoticeFeed = true) {
    const feedId = ++feedRequest.current;
    if (session?.role === 'admin') {
      const requestId = ++adminListRequest.current;
      const query = buildAdminQueries({page, filter, search, from: period.from, to: period.to});
      const [feed, metrics, activeTechnicians, activeTeams] = await Promise.all([
        request<{items: Report[]; total: number}>(`/incidents?${query.list}`),
        request<AdminMetrics>(`/admin/dashboard${query.metrics ? `?${query.metrics}` : ''}`), request<Technician[]>('/admin/technicians'), request<AdminTeam[]>('/catalogs/teams'),
      ]);
      if (requestId !== adminListRequest.current || feedId !== feedRequest.current) return;
      setItems(feed.items); setAdminTotal(feed.total); setAdminPage(page); setAdminMetrics(metrics); setTechnicians(activeTechnicians); setAdminTeams(activeTeams.filter(team => team.active));
    } else {
      const [catalog, reports] = await Promise.all([
        request<Category[]>('/catalogs/categories'), request<Report[]>('/incidents?view=summary'),
      ]);
      if (feedId !== feedRequest.current) return;
      configureCategoryVisuals(catalog); setCategories(catalog.filter(c => c.active)); setItems(reports);
    }
    setFeedSyncError(false);
    if (refreshNoticeFeed) await loadNotices();
  }
  async function commitAdminPeriod(from: string, to: string) {
    const nextPeriod = {from, to};
    const requestId = adminListRequest.current + 1;
    await load(user, 1, taskFilter, taskSearch, nextPeriod, false);
    if (adminListRequest.current !== requestId) return;
    setAdminPeriod(nextPeriod); setAdminPage(1); setAdminPeriodOpen(false); setAdminPeriodError('');
  }
  function applyAdminPeriod() {
    try {buildAdminPeriodBounds(adminFromDraft, adminToDraft);}
    catch (value) {setAdminPeriodError(value instanceof Error ? value.message : 'Revisa las fechas del período.'); return;}
    setAdminPeriodError('');
    run(() => commitAdminPeriod(adminFromDraft, adminToDraft), 'Aplicando período');
  }
  function clearAdminPeriod() {
    setAdminFromDraft(''); setAdminToDraft(''); setAdminPeriodError('');
    run(() => commitAdminPeriod('', ''), 'Mostrando todos los períodos');
  }
  useEffect(() => {void request('/catalogs/visuals').then(configureCategoryVisuals).catch(()=>{});request<{items: MapIncident[]}>('/incidents/public-map').then(data => {setPublicMarkers(data.items); setPublicMapError(false);}).catch(() => setPublicMapError(true));}, []);
  useEffect(() => {
    let active = true;
    SecureStore.getItemAsync('session').then(async raw => {
      if (!raw || !active) return;
      let restored: Session;
      try {
        restored = parseStoredSession(raw);
      } catch {
        await clearInvalidSession(raw).catch(() => false);
        if (active) setError('La sesión guardada no es válida. Inicia sesión de nuevo.');
        return;
      }
      if (!active) return;
      setUser(restored);
      run(() => load(restored));
    }).catch(() => {if (active) setError('No se pudo restaurar la sesión');});
    return () => {active = false;};
  }, []);
  useEffect(() => {
    if (!user) {setPushEnabled(false); return;}
    let active = true;
    let syncing = false;
    const syncPermission = async () => {
      if (syncing) return;
      syncing = true;
      try {
        const registered = await reconcilePushRegistration();
        if (active) setPushEnabled(registered);
      } catch {
        // Keep the saved token so a failed remote deactivation can be retried later.
      } finally {syncing = false;}
    };
    void syncPermission();
    const subscription = AppState.addEventListener('change', state => {if (state === 'active') void syncPermission();});
    return () => {active = false; subscription.remove();};
  }, [user]);
  useEffect(() => startNoticePolling({
    enabled: !!user && screen === 'notices',
    getAppState: () => AppState.currentState ?? null,
    subscribe: listener => AppState.addEventListener('change', listener),
    onRefresh: () => loadNotices(noticePage, noticeUnreadOnly),
  }), [user, screen, noticePage, noticeUnreadOnly]);
  useEffect(() => {
    if (!user || !['admin', 'technician'].includes(user.role) || screen !== 'home' || busy) return;
    let active = true;
    let inFlight = false;
    const stop = startNoticePolling({
      enabled: true,
      intervalMs: 10000,
      getAppState: () => AppState.currentState ?? null,
      subscribe: listener => AppState.addEventListener('change', listener),
      onRefresh: async () => {
        if (inFlight) return;
        inFlight = true;
        const feedId = ++feedRequest.current;
        try {
          if (user.role === 'admin') {
            const query = buildAdminQueries({page: adminPage, filter: taskFilter, search: taskSearch, from: adminPeriod.from, to: adminPeriod.to});
            const [feed, metrics] = await Promise.all([
              request<{items: Report[]; total: number}>(`/incidents?${query.list}`),
              request<AdminMetrics>(`/admin/dashboard${query.metrics ? `?${query.metrics}` : ''}`),
            ]);
            if (!active || feedId !== feedRequest.current) return;
            const lastPage = Math.max(1, Math.ceil(feed.total / 20));
            if (adminPage > lastPage) {setAdminPage(lastPage); return;}
            setItems(feed.items); setAdminTotal(feed.total); setAdminMetrics(metrics);
          } else {
            const reports = await request<Report[]>('/incidents?view=summary');
            if (!active || feedId !== feedRequest.current) return;
            setItems(reports);
          }
          setFeedSyncError(false);
        } catch {if (active && feedId === feedRequest.current) setFeedSyncError(true);}
        finally {inFlight = false;}
      },
    });
    return () => {active = false; stop();};
  }, [user, screen, busy, adminPage, taskFilter, taskSearch, adminPeriod]);
  useEffect(() => {
    const Notifications = getNotifications();
    if (!Notifications) return;
    const openFromPush = (response: NotificationResponse) => {
      const responseId = response.notification.request.identifier;
      if (handledPushResponses.current.has(responseId)) return;
      const data = response.notification.request.content.data as PushResponseData;
      if (typeof data.incidentId !== 'string') return;
      if (!user) {pendingPushResponse.current = response; return;}
      pendingPushResponse.current = undefined;
      run(() => openNotificationIncident({
        responseId,
        incidentId: data.incidentId!,
        notificationId: typeof data.notificationId === 'string' ? data.notificationId : undefined,
        handledResponses: handledPushResponses.current,
        openIncident: detail,
        markRead: id => request('/notifications/' + id + '/read', {}, 'PUT'),
        refresh: () => loadNotices(),
      }), 'Abriendo la incidencia');
    };
    const received = Notifications.addNotificationReceivedListener(() => {if (user) loadNotices().catch(() => {});});
    const response = Notifications.addNotificationResponseReceivedListener(openFromPush);
    if (pendingPushResponse.current) openFromPush(pendingPushResponse.current);
    Notifications.getLastNotificationResponseAsync().then(last => {if (last) openFromPush(last);}).catch(() => {});
    return () => {received.remove(); response.remove();};
  }, [user]);

  const login = () => run(async () => {
    const value = await request<Session>(authMode === 'register' ? '/auth/register' : '/auth/login', {email, password, ...(authMode === 'register' ? {name} : {})});
    validateSession(value);
    if (!await persistSession(value)) throw Error('La sesión cambió antes de guardarse. Vuelve a ingresar.'); setUser(value); setPassword(''); setTaskFilter('all'); setTaskSearch(''); setScreen('home'); setAdminPage(1); setAdminPeriod({from: '', to: ''}); setAdminFromDraft(''); setAdminToDraft(''); await load(value, 1, 'all', '', {from: '', to: ''});
  });
  const taskDraft = selected ? drafts[selected._id] || {note: '', evidence: []} : {note: '', evidence: []};
  const adminDraftChanges = buildAdminChanges(adminBaseline.current, {assignee: adminAssignee, team: adminTeamChoice, priority: adminPriority});
  const editTaskDraft = (patch: Partial<{note: string; evidence: string[]}>) => {
    if (selected) setDrafts(all => ({...all, [selected._id]: {...(all[selected._id] || {note: '', evidence: []}), ...patch}}));
  };
  const logout = () => run(async () => {
    let refreshToken: string | undefined;
    try {refreshToken = parseStoredSession(await SecureStore.getItemAsync('session') || '').refreshToken;} catch {}
    const clearGeneration = beginSessionLogout();
    let pushRevocationFailed = false;
    let sessionRevocationFailed = false;
    let localClearFailed = false;
    try {await disablePush();} catch {pushRevocationFailed = true; await SecureStore.deleteItemAsync('pushToken').catch(() => {});}
    try {await request('/auth/logout', {refreshToken});} catch {sessionRevocationFailed = true;}
    try {await clearSessionAtGeneration({expectedGeneration: clearGeneration, userId: user!._id, refreshToken});} catch {localClearFailed = true;}
    setUser(null); setItems([]); setNotices([]); setSelected(undefined); setPhotos([]); setDrafts({}); setTaskFilter('all'); setTaskSearch(''); setAdminPeriod({from: '', to: ''}); setAdminFromDraft(''); setAdminToDraft(''); setAdminPeriodOpen(false); setAdminPeriodError(''); setPassword(''); setAuthMode('landing'); setScreen('home');
    if (localClearFailed) setError('Se cerró la pantalla, pero no se pudo borrar la sesión guardada. Vuelve a intentarlo.');
    else if (pushRevocationFailed || sessionRevocationFailed) setError('Sesión cerrada en este dispositivo. No se pudo confirmar la desactivación remota; inténtalo cuando vuelva la conexión.');
    else setMessage('Sesión cerrada.');
  });
  const saveProfile = () => run(async () => {
    const cleanName = profileName.trim();
    if (cleanName.length < 2 || cleanName.length > 100) throw Error('El nombre debe tener entre 2 y 100 caracteres.');
    if (newPassword && !currentPassword) throw Error('Escribe tu contraseña actual para cambiarla.');
    if (currentPassword && !newPassword) throw Error('Escribe la nueva contraseña que quieres utilizar.');
    if (newPassword && newPassword.length < 8) throw Error('La nueva contraseña debe tener al menos 8 caracteres.');
    const updated = await request<Pick<Session, 'name' | 'email' | 'role'>>('/auth/me', {name: cleanName, ...(newPassword ? {currentPassword, newPassword} : {})}, 'PUT');
    const next = await persistProfileSession(user!._id, updated);
    if (!next) throw Error('La sesión cambió mientras guardábamos el perfil. Vuelve a ingresar.');
    setUser(next);
    setProfileName(updated.name); setCurrentPassword(''); setNewPassword(''); setMessage('Perfil actualizado.');
  }, 'Guardando tu perfil');
  async function choosePhoto(camera: boolean, target: 'report' | 'evidence') {
    if (camera) {
      const permission = await withPhotoPickerTimeout(
        ImagePicker.requestCameraPermissionsAsync(), PHOTO_PICKER_TIMEOUT_MS,
        'La solicitud de cámara tardó demasiado. Cierra cualquier aviso pendiente e inténtalo otra vez.',
      );
      if (permission.status !== 'granted') throw Error('Permiso de cámara denegado. Puedes elegir una foto de la galería.');
    }
    const currentCount = target === 'report' ? photos.length : taskDraft.evidence.length;
    if (currentCount >= 3) throw Error('Ya añadiste 3 fotografías. Quita una para elegir otra.');
    const pickerOptions = createPhotoPickerOptions(ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Current);
    const result = await withPhotoPickerTimeout(
      camera ? ImagePicker.launchCameraAsync(pickerOptions) : ImagePicker.launchImageLibraryAsync(pickerOptions),
      PHOTO_PICKER_TIMEOUT_MS,
      `La ${camera ? 'cámara' : 'galería'} tardó demasiado. Cierra el selector si sigue abierto e inténtalo otra vez.`,
    );
    if (result.canceled) return;
    if (currentCount + result.assets.length > 3) throw Error('Puedes adjuntar hasta 3 fotografías. Quita una antes de añadir más.');
    if (!result.assets.length) return;
    const imageUri = result.assets[0]?.uri;
    if (!imageUri) throw Error('No se recibió una foto. Elige otra imagen o vuelve a abrir la galería.');
    validateSelectedPhotoSize(result.assets[0]?.fileSize);
    const image = imageUri;
    if (target === 'report') setPhotos(current => [...current, image]); else editTaskDraft({evidence: [...taskDraft.evidence, image]});
  }
  async function pickPhoto(camera: boolean, target: 'report' | 'evidence') {
    if (busy) return;
    await runPhotoPicker(async () => {
      setPhotoPickerOpen(true); setError(''); setMessage('');
      try {
        await choosePhoto(camera, target);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo abrir o preparar la foto. Inténtalo otra vez.');
      } finally {
        setPhotoPickerOpen(false);
      }
    });
  }
  const gps = () => run(async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') throw Error('Permiso denegado. Marca el punto en el mapa o introduce coordenadas.');
    const point = await withPhotoPickerTimeout(Location.getCurrentPositionAsync({accuracy: Location.Accuracy.High}), 20_000, 'No pudimos obtener tu ubicación a tiempo. Marca el punto manualmente en el mapa.');
    if (!isInCochabamba(point.coords.latitude, point.coords.longitude)) throw Error('Estás fuera del área de cobertura de Cochabamba. Marca un punto dentro de la ciudad.');
    clearNearby(); setLat(String(point.coords.latitude)); setLng(String(point.coords.longitude)); setConfirmed(false);
  }, 'Buscando tu ubicación');
  const clearNearby = () => { nearbySearch.current?.invalidate(); setError(''); };
  const searchNearby = () => {
    if (!confirmed) {setError('Confirma el punto antes de buscar reportes cercanos.'); return;}
    const criteria = {category, latitude: lat, longitude: lng};
    void run(() => nearbySearch.current!.search(criteria, current => {
      const query = `latitude=${encodeURIComponent(current.latitude)}&longitude=${encodeURIComponent(current.longitude)}&category=${encodeURIComponent(current.category)}&radius=30`;
      return request<unknown>(`/incidents/nearby?${query}`);
    }), 'Buscando reportes cercanos');
  };
  const validPoint = () => lat.trim() !== '' && lng.trim() !== '' && isInCochabamba(Number(lat), Number(lng));
  const send = () => run(async () => {
    if (!confirmed || !photos.length || !validPoint() || title.trim().length < 10 || description.trim().length < 10) throw Error('Escribe un título y una descripción de al menos 10 caracteres cada uno, añade al menos una foto y confirma la ubicación.');
    const images = await encodePhotosForApi(photos);
    const payload = {title, description, category, latitude: Number(lat), longitude: Number(lng), images, operationKey};
    try { await submitConfirmedReport({
      payload,
      create: body => request<Report>('/incidents', body),
      onConfirmed: created => {
        clearNearby();
        setReportOutcomeUnknown(false);
        setTitle(''); setDescription(''); setPhotos([]); setConfirmed(false); setOperationKey(`${Date.now()}-${Math.random()}`);
        setSelected(undefined); setItems(current => [summarizeConfirmedReport(created), ...current.filter(item => item._id !== created._id)]); setReportSent(true);
      },
      refresh: () => load(),
    }); } catch (e) {
      if (isOutcomeUnknown(e)) setReportOutcomeUnknown(true);
      throw e;
    }
  }, 'Enviando tu reporte');
  const checkReportSubmission = () => run(async () => {
    await checkSubmissionStatus({
      operationKey,
      lookup: key => request<unknown>(`/incidents/submission-status?key=${encodeURIComponent(key)}`),
      onConfirmed: () => {clearNearby(); setReportOutcomeUnknown(false); setTitle(''); setDescription(''); setPhotos([]); setConfirmed(false); setSelected(undefined); setOperationKey(`${Date.now()}-${Math.random()}`); setReportSent(true);},
    });
    void load().catch(() => {});
  }, 'Comprobando tu reporte');
  const resetReport = () => {
    clearNearby();
    setReportSent(false); setTitle(''); setDescription(''); setPhotos([]); setConfirmed(false); setReportOutcomeUnknown(false);
    setOperationKey(`${Date.now()}-${Math.random()}`); setError(''); setMessage(''); setScreen('report');
  };
  async function detail(id: string, preserveAdminDraft = false): Promise<Report | undefined> {
    const previousBaseline = adminBaseline.current;
    const previousDraft = {assignee: adminAssignee, team: adminTeamChoice, priority: adminPriority, reason: adminReason};
    const requestId = ++adminDetailRequest.current;
    const result = await request<Report>('/incidents/' + id);
    if (requestId !== adminDetailRequest.current) return undefined;
    setSelected(result);
    if (preserveAdminDraft) {
      const reconciled = reconcileAdminDraft(previousBaseline, previousDraft, result);
      adminBaseline.current = reconciled.baseline;
      setAdminAssignee(reconciled.draft.assignee); setAdminTeamChoice(reconciled.draft.team);
      setAdminPriority(reconciled.draft.priority); setAdminReason(reconciled.draft.reason);
    } else {
      adminBaseline.current = snapshotAdminBaseline(result);
      setAdminAssignee(adminBaseline.current.assignee); setAdminTeamChoice(adminBaseline.current.team);
      setAdminPriority(adminBaseline.current.priority); setAdminReason('');
    }
    setDuplicateTarget(''); setScreen('detail'); return result;
  }
  async function manageAdmin(changes: {status?: string; assignedTo?: string; assignedTeam?: string | null; priority?: string; duplicateOf?: string}) {
    if (!selected) return;
    const note = adminActionNote(changes, adminReason);
    const updated = await request<Report>('/incidents/' + selected._id, {...changes, note, version: selected.__v}, 'PUT');
    setSelected(updated); adminBaseline.current = snapshotAdminBaseline(updated); setAdminReason(''); setAdminAssignee(adminBaseline.current.assignee); setAdminTeamChoice(adminBaseline.current.team); setAdminPriority(adminBaseline.current.priority);
    setMessage('Cambio guardado.'); await load().catch(() => {});
  }
  async function update(status?: string) {
    if (!selected) return;
    const evidence = await encodePhotosForApi(taskDraft.evidence);
    const result = await request<Report>('/incidents/' + selected._id, {status, note: taskDraft.note, evidence, version: selected.__v}, 'PUT');
    setSelected(result); setItems(all => all.map(item => item._id === result._id ? {...item, ...result} : item));
    setDrafts(all => ({...all, [result._id]: {note: '', evidence: []}}));
    setMessage(status === 'in_progress' ? 'Atención iniciada. Ya puedes registrar tu trabajo.' : status === 'resolved' ? 'Tarea resuelta. Administración revisará el cierre.' : 'Avance guardado. Sus fotos están en el historial. Para resolver, escribe el resultado y adjunta una foto de cierre.');
    await load().catch(() => {});
  }
  const go = (next: Screen) => {setError(''); setMessage(''); setScreen(next); if (next === 'home') run(load); if (next === 'notices') {setNoticeSyncError(''); run(() => loadNotices(1));} if (next === 'profile' && user) setProfileName(user.name);};
  const firstName = user?.name?.split(' ')[0] || '';
  const isTech = user?.role === 'technician'; const isAdmin = user?.role === 'admin';
  const pending = items.filter(i => i.status === 'pending' || i.status === 'in_progress').length;
  const inProgress = items.filter(i => i.status === 'in_progress').length;
  const normalizedTaskSearch = taskSearch.trim().toLocaleLowerCase('es');
  const visibleItems = items.filter(i => {
    const statusMatches = taskFilter === 'all' || (isTech && taskFilter === 'done' ? ['resolved', 'closed'].includes(i.status) : i.status === taskFilter);
    const textMatches = !normalizedTaskSearch || `${i.title} ${i.categoryName || i.category || ''}`.toLocaleLowerCase('es').includes(normalizedTaskSearch);
    return statusMatches && textMatches;
  });
  const taskCounts = {pending: items.filter(i => i.status === 'pending').length, in_progress: inProgress, done: items.filter(i => ['resolved', 'closed'].includes(i.status)).length};
  const adminCounts: Record<string, number> = {all: adminTotal, pending: adminMetrics?.pending ?? taskCounts.pending, in_progress: adminMetrics?.inProgress ?? taskCounts.in_progress, resolved: adminMetrics?.resolved ?? 0, closed: adminMetrics?.closed ?? 0, rejected: adminMetrics?.rejected ?? 0, duplicate: adminMetrics?.duplicate ?? 0};
  const filterOptions: {key: ListFilter; label: string; count: number}[] = isTech
    ? [{key: 'all', label: 'Todas', count: items.length}, {key: 'pending', label: 'Pendientes', count: taskCounts.pending}, {key: 'in_progress', label: 'En curso', count: taskCounts.in_progress}, {key: 'done', label: 'Terminadas', count: taskCounts.done}]
    : [{key: 'all', label: 'Todos', count: isAdmin ? adminCounts.all : items.length}, {key: 'pending', label: 'Recibidos', count: isAdmin ? adminCounts.pending : taskCounts.pending}, {key: 'in_progress', label: 'En proceso', count: isAdmin ? adminCounts.in_progress : taskCounts.in_progress}, ...(['resolved', 'closed', 'rejected', 'duplicate'] as const).map(key => ({key, label: statusLabel[key], count: isAdmin ? adminCounts[key] : items.filter(i => i.status === key).length}))];
  const focusTechnicianTasks = (filter: 'all' | 'in_progress') => {
    setTaskFilter(filter); setTaskSearch('');
    requestAnimationFrame(() => pageScroll.current?.scrollTo({y: Math.max(0, taskListOffset.current - 12), animated: true}));
  };

  return <SafeAreaProvider><SafeAreaView style={s.safe} edges={['top', 'bottom']}>
    <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} enabled={!user && !previewLanding && authMode !== 'landing'}>
    <ScrollView ref={pageScroll} style={s.scroll} contentContainerStyle={[s.page, ((!user && authMode === 'landing') || previewLanding) && {paddingHorizontal: 0}]} keyboardShouldPersistTaps="handled"
      onScroll={event => {pageScrollOffset.current = event.nativeEvent.contentOffset.y;}} scrollEventThrottle={16}
      refreshControl={user && screen === 'home' ? <RefreshControl refreshing={busy} onRefresh={() => run(load)} tintColor={C.action}/> : undefined}>
      {(!user || previewLanding) ? previewLanding && user ? <Landing signedIn isTech={isTech} markers={publicMarkers} mapError={publicMapError} open={mode => {setPreviewLanding(false); setScreen(mode === 'register' ? (isTech ? 'notices' : 'report') : 'home');}}/> : authMode === 'landing' ? <Landing open={setAuthMode} markers={publicMarkers} mapError={publicMapError}/> : <View style={s.authPage}>
        <Pressable accessibilityRole="button" onPress={() => {setAuthMode('landing'); setError('');}} style={s.back}><ArrowLeft size={19} color={C.ink}/><Text style={s.backText}>Volver al inicio</Text></Pressable>
        <Brand/>
        <View style={s.authIntro}><Eyebrow>BIENVENIDO A COCHAYA!</Eyebrow><Text style={s.pageTitle}>{authMode === 'register' ? 'Crea tu cuenta' : 'Qué bueno verte de nuevo'}</Text><Text style={s.bodyText}>{authMode === 'register' ? 'Empieza a reportar y seguir el mantenimiento de tu ciudad.' : 'Ingresa para consultar reportes, avisos y tareas.'}</Text></View>
        <Surface style={{padding: 22}}>
          {authMode === 'register' && <FormInput label="Nombre completo" value={name} onChangeText={setName} placeholder="Tu nombre" onFocusInput={focusAuthInput}/>}
          <FormInput label="Correo electrónico" value={email} onChangeText={setEmail} placeholder="nombre@correo.com" keyboardType="email-address" autoCapitalize="none" onFocusInput={focusAuthInput}/>
          <FormInput label="Contraseña" value={password} onChangeText={setPassword} placeholder="Mínimo 8 caracteres" secure onFocusInput={focusAuthInput}/>
          <Action label={authMode === 'register' ? 'Crear cuenta' : 'Iniciar sesión'} icon={ArrowRight} disabled={busy} onPress={login}/>
        </Surface>
        <Pressable onPress={() => {setAuthMode(authMode === 'register' ? 'login' : 'register'); setError('');}} accessibilityRole="button" style={s.authSwitch}>
          <Text style={s.bodyText}>{authMode === 'register' ? '¿Ya tienes cuenta? ' : '¿Aún no tienes cuenta? '}<Text style={s.authSwitchLink}>{authMode === 'register' ? 'Inicia sesión' : 'Regístrate'}</Text></Text>
        </Pressable>
        <View style={s.academicNote}><ShieldCheck size={17} color={C.muted}/><Text style={s.academicText}>Prototipo académico · Cochabamba, Bolivia</Text></View>
      </View> : <View style={s.signedPage}>
        {screen === 'home' ? <View style={s.topRow}><Brand/><Pressable accessibilityRole="button" accessibilityLabel="Cerrar sesión" onPress={logout} style={s.iconButton}><LogOut size={19} color={C.muted}/></Pressable></View>
          : <Pressable accessibilityRole="button" onPress={() => go('home')} style={s.back}><ArrowLeft size={19} color={C.ink}/><Text style={s.backText}>Volver a {isTech ? 'mis tareas' : 'mis reportes'}</Text></Pressable>}
        {screen === 'home' ? <>
          {feedSyncError && <View style={s.infoBox}><Text accessibilityRole="alert" style={s.infoText}>No se pudo actualizar la lista. Conservamos la última información y volveremos a intentar.</Text></View>}
          <View style={s.dashboardIntro}><Eyebrow>{isTech ? 'TRABAJO EN TERRENO' : isAdmin ? 'GESTIÓN MUNICIPAL' : 'TU ESPACIO CIUDADANO'}</Eyebrow><Text style={s.pageTitle}>Hola, {firstName}<Text style={{color: C.action}}>.</Text></Text><Text style={s.bodyText}>{isTech ? 'Revisa tus tareas y documenta cada intervención.' : isAdmin ? 'Revisa, asigna y resuelve incidencias de Cochabamba.' : 'Consulta cómo avanzan tus reportes y ayuda a mejorar Cochabamba.'}</Text>{!isAdmin && <Pressable accessibilityRole="button" onPress={() => setPreviewLanding(true)} style={s.presentationLink}><Sparkles size={15} color={C.action}/><Text style={s.presentationText}>Ver presentación de cochaYa!</Text><ChevronRight size={15} color={C.action}/></Pressable>}</View>
          <View style={s.dashboardHero}><View style={s.dashboardHeroIcon}>{isTech ? <Wrench size={24} color={C.white}/> : isAdmin ? <ShieldCheck size={24} color={C.white}/> : <MapPin size={24} color={C.white}/>}</View><Text style={s.dashboardHeroTitle}>{isTech ? `${pending} tareas por atender` : isAdmin ? `${adminMetrics?.pending ?? 0} incidencias por revisar` : 'Tu ciudad, más cerca'}</Text><Text style={s.dashboardHeroCopy}>{isTech ? 'Abre una incidencia para iniciar, registrar avances o resolver con evidencia.' : isAdmin ? `${adminMetrics?.inProgress ?? 0} en proceso · ${adminMetrics?.resolved ?? 0} esperan validación de cierre.` : 'Una foto y una ubicación son suficientes para iniciar un reporte.'}</Text>{!isTech && !isAdmin && <Action label="Nuevo reporte" icon={Plus} variant="light" onPress={() => go('report')}/>}</View>
          <View style={s.overviewRow}>
            {isTech ? <>
              <Pressable accessibilityRole="button" accessibilityLabel={`Asignadas: ${items.length}. Mostrar todas las tareas`} accessibilityHint="Desplaza hasta la lista de tareas asignadas" accessibilityState={{selected: taskFilter === 'all'}} onPress={() => focusTechnicianTasks('all')} style={({pressed}) => [s.overviewCard, taskFilter === 'all' && s.overviewCardActive, pressed && {opacity: 0.75}]}>
                <FileText size={19} color={C.action}/><Text style={s.overviewNumber}>{items.length}</Text><Text style={s.overviewLabel}>Asignadas</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`En atención: ${inProgress}. Mostrar tareas en curso`} accessibilityHint="Desplaza hasta la lista de tareas en curso" accessibilityState={{selected: taskFilter === 'in_progress'}} onPress={() => focusTechnicianTasks('in_progress')} style={({pressed}) => [s.overviewCard, taskFilter === 'in_progress' && s.overviewCardActive, pressed && {opacity: 0.75}]}>
                <Clock3 size={19} color={C.amber}/><Text style={s.overviewNumber}>{inProgress}</Text><Text style={s.overviewLabel}>En atención</Text>
              </Pressable>
            </> : isAdmin ? <>
              <Pressable accessibilityRole="button" accessibilityState={{selected: taskFilter === 'pending'}} onPress={() => {setTaskFilter('pending'); run(() => load(user, 1, 'pending'));}} style={[s.overviewCard, taskFilter === 'pending' && s.overviewCardActive]}><Clock3 size={19} color={C.amber}/><Text style={s.overviewNumber}>{adminMetrics?.pending ?? 0}</Text><Text style={s.overviewLabel}>Por revisar</Text></Pressable>
              <Pressable accessibilityRole="button" accessibilityState={{selected: taskFilter === 'resolved'}} onPress={() => {setTaskFilter('resolved'); run(() => load(user, 1, 'resolved'));}} style={[s.overviewCard, taskFilter === 'resolved' && s.overviewCardActive]}><ClipboardCheck size={19} color={C.green}/><Text style={s.overviewNumber}>{adminMetrics?.resolved ?? 0}</Text><Text style={s.overviewLabel}>Por validar</Text></Pressable>
            </> : <>
              <View style={s.overviewCard}><FileText size={19} color={C.action}/><Text style={s.overviewNumber}>{items.length}</Text><Text style={s.overviewLabel}>Mis reportes</Text></View>
              <View style={s.overviewCard}><Clock3 size={19} color={C.amber}/><Text style={s.overviewNumber}>{pending}</Text><Text style={s.overviewLabel}>En atención</Text></View>
            </>}
            <Pressable accessibilityRole="button" accessibilityLabel={`Avisos nuevos: ${unread}. Abrir avisos`} onPress={() => go('notices')} style={({pressed}) => [s.overviewCard, pressed && {opacity: 0.75}]}><Bell size={19} color={C.teal}/><Text style={s.overviewNumber}>{unread}</Text><Text style={s.overviewLabel}>Avisos nuevos</Text></Pressable>
          </View>
          {isAdmin && <>
            <Surface><View style={s.mapTitleRow}><Text style={s.sectionTitle}>{adminPeriod.from || adminPeriod.to ? 'Resumen del período' : 'Resumen general'}</Text><Text style={s.reportMeta}>{adminMetrics?.technicians ?? 0} técnicos activos</Text></View><Text style={s.reportMeta}>{formatAdminPeriodLabel(adminPeriod.from, adminPeriod.to)}</Text><View style={s.adminSummaryRow}><Text style={s.adminSummaryLabel}>En proceso</Text><Text style={s.adminSummaryValue}>{adminMetrics?.inProgress ?? 0}</Text><Text style={s.adminSummaryLabel}>Cierre por validar</Text><Text style={s.adminSummaryValue}>{adminMetrics?.resolved ?? 0}</Text><Text style={s.adminSummaryLabel}>Cerradas</Text><Text style={s.adminSummaryValue}>{adminMetrics?.closed ?? 0}</Text></View></Surface>
            <Surface style={s.adminPeriodCard}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Filtrar por fechas. ${formatAdminPeriodLabel(adminPeriod.from, adminPeriod.to)}`} accessibilityHint="Muestra filtros de fecha para la bandeja y sus indicadores" accessibilityState={{expanded: adminPeriodOpen}} onPress={() => setAdminPeriodOpen(value => !value)} style={s.adminPeriodToggle}>
                <CalendarDays size={19} color={C.action}/><View style={s.adminPeriodCopy}><Text style={s.stepTitle}>Filtrar por fechas</Text><Text style={s.stepHint}>{formatAdminPeriodLabel(adminPeriod.from, adminPeriod.to)}</Text></View><ChevronRight size={18} color={C.muted} style={adminPeriodOpen ? {transform: [{rotate: '90deg'}]} : undefined}/>
              </Pressable>
              {adminPeriodOpen && <>
                <View style={s.adminPeriodFields}><View style={s.adminPeriodField}><FormInput label="Desde" value={adminFromDraft} onChangeText={value => {setAdminFromDraft(value); setAdminPeriodError('');}} placeholder="AAAA-MM-DD" keyboardType="numbers-and-punctuation"/></View><View style={s.adminPeriodField}><FormInput label="Hasta" value={adminToDraft} onChangeText={value => {setAdminToDraft(value); setAdminPeriodError('');}} placeholder="AAAA-MM-DD" keyboardType="numbers-and-punctuation"/></View></View>
                <Text style={s.adminPeriodHint}>Las fechas se interpretan en la hora local de Cochabamba.</Text>
                {!!adminPeriodError && <Text accessibilityRole="alert" style={s.adminPeriodError}>{adminPeriodError}</Text>}
                <View style={s.adminPeriodActions}><View style={s.buttonFlex}><Action label="Aplicar período" icon={Check} disabled={busy} onPress={applyAdminPeriod}/></View><View style={s.buttonFlex}><Action label="Limpiar" icon={RefreshCw} variant="outline" disabled={busy || (!adminPeriod.from && !adminPeriod.to && !adminFromDraft && !adminToDraft)} onPress={clearAdminPeriod}/></View></View>
              </>}
            </Surface>
          </>}
          {user && <Surface style={s.taskControls}><View style={s.taskSearch}><Search size={17} color={C.muted}/><TextInput accessibilityLabel={isTech ? 'Buscar tareas por título o categoría' : 'Buscar reportes por título'} value={taskSearch} onChangeText={setTaskSearch} onSubmitEditing={() => {if (isAdmin) run(() => load(user, 1, taskFilter, taskSearch));}} placeholder={isTech ? 'Buscar tarea o categoría' : 'Buscar reporte'} placeholderTextColor="#8794A7" style={s.taskSearchInput} returnKeyType="search"/><Pressable accessibilityRole="button" accessibilityLabel="Limpiar búsqueda" onPress={() => {setTaskSearch(''); if (isAdmin) run(() => load(user, 1, taskFilter, ''));}} disabled={!taskSearch}><Text style={[s.taskClear, !taskSearch && {opacity: 0.35}]}>Limpiar</Text></Pressable></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.taskFilters} accessibilityLabel={isTech ? 'Filtrar tareas por estado' : 'Filtrar reportes por estado'}>
            {filterOptions.map(option => <Pressable key={option.key} accessibilityRole="button" accessibilityState={{selected: taskFilter === option.key}} onPress={() => {setTaskFilter(option.key); if (isAdmin) run(() => load(user, 1, option.key, taskSearch));}} style={[s.taskFilter, taskFilter === option.key && s.taskFilterActive]}><Text style={[s.taskFilterText, taskFilter === option.key && s.taskFilterTextActive]}>{option.label}</Text><Text style={[s.taskFilterCount, taskFilter === option.key && s.taskFilterTextActive]}>{option.count}</Text></Pressable>)}
          </ScrollView></Surface>}
          {isAdmin && <View style={s.adminPagination}><Text style={s.reportMeta}>{adminTotal ? `${(adminPage - 1) * 20 + 1}–${Math.min(adminPage * 20, adminTotal)} de ${adminTotal}` : 'Sin incidencias'}</Text><View style={s.buttonRow}><View style={s.buttonFlex}><Action label="Página anterior" icon={ArrowLeft} compact variant="outline" disabled={busy || adminPage <= 1} onPress={() => run(() => load(user, adminPage - 1))}/></View><View style={s.buttonFlex}><Action label="Siguiente página" icon={ArrowRight} compact variant="outline" disabled={busy || adminPage * 20 >= adminTotal} onPress={() => run(() => load(user, adminPage + 1))}/></View></View></View>}
          <Surface><View style={s.mapTitleRow}><View><Eyebrow>{isAdmin ? 'CASOS DE LA CIUDAD' : 'MAPA DE INCIDENCIAS'}</Eyebrow><Text style={s.sectionTitle}>{isAdmin ? 'Incidencias recientes' : 'Ubicaciones'}</Text></View><View style={s.mapCount}><Text style={s.mapCountText}>{visibleItems.length}</Text></View></View><Text style={s.bodyText}>{isAdmin ? 'Revisa un caso para ver sus antecedentes y tomar una decisión.' : isTech ? taskFilter === 'in_progress' ? 'Tareas en atención asignadas a tu cuenta.' : 'Tareas asignadas a tu cuenta.' : 'Reportes registrados por tu cuenta.'} Toca un marcador para abrir el detalle.</Text><IncidentMap items={visibleItems.map(i => ({id: i._id, title: i.title, category: i.category || '', categoryName: i.categoryName, status: i.status, latitude: i.latitude, longitude: i.longitude}))} height={285} onSelect={id => run(() => detail(id))}/></Surface>
          <View style={s.sectionHead} onLayout={event => {taskListOffset.current = event.nativeEvent.layout.y;}}><View><Eyebrow>{isAdmin ? 'BANDEJA DE TRABAJO' : isTech ? taskFilter === 'all' ? 'INCIDENCIAS ASIGNADAS' : taskFilter === 'done' ? 'TAREAS TERMINADAS' : taskFilter === 'pending' ? 'TAREAS PENDIENTES' : 'EN ATENCIÓN' : 'SEGUIMIENTO'}</Eyebrow><Text style={s.sectionTitle}>{isAdmin ? 'Incidencias' : isTech ? taskFilter === 'all' ? 'Mis tareas' : taskFilter === 'done' ? 'Terminadas' : taskFilter === 'pending' ? 'Pendientes' : 'En atención' : 'Mis reportes'}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Actualizar lista" style={s.refreshButton} onPress={() => run(load)}><RefreshCw size={18} color={C.action}/></Pressable></View>
          {!items.length && !busy ? <Surface><View style={s.emptyIcon}><FileText size={25} color={C.action}/></View><Text style={s.emptyTitle}>{isAdmin ? 'No hay incidencias para mostrar' : isTech ? 'Aún no tienes tareas' : 'Aún no tienes reportes'}</Text><Text style={s.bodyText}>{isAdmin ? 'Cuando ingresen reportes aparecerán en esta bandeja.' : isTech ? 'Las asignaciones aparecerán aquí.' : 'Cuando registres una incidencia podrás seguirla paso a paso.'}</Text>{!isTech && !isAdmin && <Action label="Crear mi primer reporte" icon={ArrowRight} onPress={() => go('report')}/>}</Surface> : !visibleItems.length && !busy ? <Surface><View style={s.emptyIcon}><ClipboardCheck size={25} color={C.action}/></View><Text style={s.emptyTitle}>{isAdmin ? 'No hay casos que coincidan' : isTech ? taskSearch || taskFilter !== 'all' ? 'No hay tareas que coincidan' : 'Aún no tienes tareas' : 'No hay reportes que coincidan'}</Text><Text style={s.bodyText}>{taskSearch ? 'Prueba otro título o categoría, o limpia los filtros.' : isTech && taskFilter === 'in_progress' ? 'Las tareas que inicies aparecerán aquí.' : 'No hay resultados para este filtro.'}</Text><Pressable accessibilityRole="button" onPress={() => {setTaskFilter('all'); setTaskSearch(''); if(isAdmin) run(() => load(user, 1, 'all', ''));}} style={s.filterReset}><Text style={s.reportOpenText}>{isAdmin ? 'Ver todas las incidencias' : isTech ? 'Ver todas las asignadas' : 'Ver todos los reportes'}</Text><ChevronRight size={16} color={C.action}/></Pressable></Surface> : visibleItems.map(item => <Pressable key={item._id} accessibilityRole="button" onPress={() => run(() => detail(item._id))} style={({pressed}) => [s.reportCard, pressed && {opacity: 0.7}]}><View style={s.reportCardTop}><View style={s.reportIcon}><MapPin size={18} color={C.action}/></View><StatusPill status={item.status}/></View><Text style={s.reportTitle} numberOfLines={2}>{item.title}</Text><Text style={s.reportMeta}>{item.categoryName || item.category || 'Incidencia'}{item.createdAt ? ` · ${localDate(item.createdAt)}` : ''}</Text>{isAdmin && <Text style={s.reportMeta}>Asignado: {item.assignedTo?.name || 'Sin asignar'}</Text>}{isTech && <View style={s.priorityRow}><Text style={s.priorityLabel}>Prioridad</Text><Text style={[s.priorityValue, item.priority === 'high' && s.priorityHigh, item.priority === 'low' && s.priorityLow]}>{priorityLabel[item.priority || 'medium'] || item.priority || 'Media'}</Text></View>}<View style={s.reportBottom}><Text style={s.reportCode}>#{item._id.slice(-8).toUpperCase()}</Text><View style={s.reportOpen}><Text style={s.reportOpenText}>Ver detalle</Text><ChevronRight size={16} color={C.action}/></View></View></Pressable>)}
        </> : screen === 'report' ? <>
          <View style={s.screenIntro}><Eyebrow>REPORTAR INCIDENCIA</Eyebrow><Text style={s.pageTitle}>Cuéntanos qué pasó</Text><Text style={s.bodyText}>Una descripción, una foto y el punto del problema nos ayudan a ubicarlo.</Text></View>
          <Surface><View style={s.stepHeader}><View style={s.stepNumber}><Text style={s.stepNumberText}>01</Text></View><View><Text style={s.stepTitle}>Describe el problema</Text><Text style={s.stepHint}>Usa palabras claras y concretas</Text></View></View><FormInput label="Título (mínimo 10 caracteres)" value={title} onChangeText={setTitle} maxLength={120} placeholder="Ej. Bache profundo en Av. América"/><FormInput label="Descripción (mínimo 10 caracteres)" value={description} onChangeText={setDescription} maxLength={1000} placeholder="Ej. Bache frente al mercado…" multiline/><Text style={s.inputLabel}>Categoría</Text><View style={s.categoryHint}><Text style={s.stepHint}>Desliza para ver las categorías</Text><ChevronRight size={14} color={C.muted}/></View><ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={s.categoryCarousel} accessibilityLabel="Categorías disponibles">{categories.map(c => <Pressable key={c.code} accessibilityRole="button" accessibilityState={{selected: category === c.code}} onPress={() => {clearNearby(); setCategory(c.code);}} style={[s.categoryChip, category === c.code && s.categoryChipActive]}><SvgXml xml={iconSvg(getCategoryVisual(c.code,c.name).icon)} width={18} height={18} color={category===c.code?C.white:getCategoryVisual(c.code,c.name).color}/><Text numberOfLines={1} style={[s.categoryChipText, category === c.code && {color: C.white}]}>{c.name}</Text></Pressable>)}</ScrollView></Surface>
          <Surface><View style={s.stepHeader}><View style={s.stepNumber}><Text style={s.stepNumberText}>02</Text></View><View><Text style={s.stepTitle}>Añade fotos</Text><Text style={s.stepHint}>Hasta 3 fotos · las preparamos al enviar · {photos.length}/3</Text></View></View>{photos.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.evidenceList}>{photos.map((_, index) => <View key={`report-photo-${index}`} style={s.evidenceItem}><View style={s.evidencePlaceholder}><ImagePlus size={25} color={C.action}/><Text style={s.evidencePlaceholderText}>Foto {index + 1}</Text></View><Pressable accessibilityRole="button" accessibilityLabel={`Quitar fotografía ${index + 1}`} disabled={busy} onPress={() => setPhotos(current => current.filter((_, i) => i !== index))} style={s.evidenceRemove}><Trash2 size={15} color={C.danger}/></Pressable></View>)}</ScrollView> : <View style={s.photoPlaceholder}><ImagePlus size={34} color={C.action}/><Text style={s.photoPlaceholderText}>Tus fotos aparecerán aquí</Text></View>}<View style={s.buttonRow}><View style={s.buttonFlex}><Action label="Cámara" icon={Camera} variant="outline" compact disabled={busy || photoPickerOpen || photos.length >= 3} onPress={() => pickPhoto(true, 'report')}/></View><View style={s.buttonFlex}><Action label="Galería" icon={ImagePlus} variant="outline" compact disabled={busy || photoPickerOpen || photos.length >= 3} onPress={() => pickPhoto(false, 'report')}/></View></View></Surface>
          <Surface><View style={s.stepHeader}><View style={s.stepNumber}><Text style={s.stepNumberText}>03</Text></View><View><Text style={s.stepTitle}>Confirma la ubicación</Text><Text style={s.stepHint}>Marca un punto dentro del área urbana de Cochabamba</Text></View></View><Action label="Usar mi ubicación" icon={Crosshair} variant="outline" onPress={gps} disabled={busy}/>{validPoint() && <View style={s.mapFrame}><LocationMap latitude={Number(lat)} longitude={Number(lng)} onSelect={(a, b) => {clearNearby(); setLat(String(a)); setLng(String(b)); setConfirmed(false);}}/></View>}<View style={s.coordRow}><View style={s.coordField}><FormInput label="Latitud" value={lat} onChangeText={v => {clearNearby(); setLat(v); setConfirmed(false);}}/></View><View style={s.coordField}><FormInput label="Longitud" value={lng} onChangeText={v => {clearNearby(); setLng(v); setConfirmed(false);}}/></View></View><Action label={confirmed ? 'Ubicación confirmada' : 'Confirmar punto'} icon={confirmed ? Check : MapPin} variant={confirmed ? 'light' : 'outline'} onPress={() => {if (!validPoint()) {setError('Selecciona coordenadas dentro del área de Cochabamba.'); return;} setConfirmed(true);}}/>{!confirmed && <Text style={s.stepHint}>Confirma el punto para buscar reportes cercanos.</Text>}<Action label={nearbyState.loading ? 'Buscando reportes cercanos…' : 'Buscar reportes cercanos'} icon={Layers3} variant="ghost" disabled={!confirmed || !validPoint() || busy} onPress={searchNearby}/>{!!nearbyState.error && <Text accessibilityRole="alert" style={s.errorText}>{nearbyState.error} Puedes volver a buscar.</Text>}{nearbyState.searched && nearbyState.items.length > 0 && <NearbyReports items={nearbyState.items} ownIds={items.map(item => item._id)}/>}{nearbyState.searched && nearbyState.items.length === 0 && <Text style={s.stepHint}>No encontramos reportes cercanos para esta categoría y ubicación.</Text>}</Surface>
          <Action label={busy ? 'Enviando reporte…' : 'Enviar reporte'} icon={ArrowRight} disabled={busy} onPress={send}/>
          {reportOutcomeUnknown && <Surface><Text style={s.stepHint}>El envío puede haberse guardado. Comprueba su estado antes de repetirlo; el formulario se conserva.</Text><Action label="Comprobar si quedó registrado" icon={Search} variant="outline" disabled={busy} onPress={checkReportSubmission}/></Surface>}
        </> : screen === 'notices' ? <>
          <View style={s.screenIntro}><Eyebrow>SEGUIMIENTO</Eyebrow><Text style={s.pageTitle}>Avisos</Text><Text style={s.bodyText}>{unread} sin leer · Actualizaciones de tus incidencias</Text></View>
          <View style={s.buttonRow}>{(['all', 'unread'] as const).map(mode => <Pressable key={mode} accessibilityRole="button" accessibilityState={{selected: noticeUnreadOnly === (mode === 'unread')}} onPress={() => {const unreadOnly = mode === 'unread'; setNoticePage(1); setNoticeUnreadOnly(unreadOnly); run(() => loadNotices(1, unreadOnly), 'Cargando avisos');}} style={[s.taskFilter, noticeUnreadOnly === (mode === 'unread') && s.taskFilterActive]}><Text style={[s.taskFilterText, noticeUnreadOnly === (mode === 'unread') && s.taskFilterTextActive]}>{mode === 'all' ? 'Todos los avisos' : `No leídos${unread ? ` (${unread})` : ''}`}</Text></Pressable>)}</View>
          {unread > 0 && <Action label="Marcar todos como leídos" icon={Check} variant="outline" disabled={busy} onPress={() => run(async () => {await request('/notifications/read-all', {}, 'POST'); await loadNotices();}, 'Actualizando tus avisos')}/>}
          {!!noticeSyncError && <Surface><Text accessibilityRole="alert" style={s.errorText}>{noticeSyncError}</Text><Action label="Reintentar sincronización" icon={RefreshCw} variant="outline" compact disabled={busy} onPress={() => run(() => loadNotices(), 'Actualizando avisos')}/></Surface>}
          {Constants.executionEnvironment !== 'storeClient' ? <Surface><Text style={s.sectionTitle}>Notificaciones del dispositivo</Text><Text style={s.bodyText}>{pushEnabled ? 'Este dispositivo está registrado para recibir avisos push.' : 'Activa las alertas push para recibir avisos fuera de la app.'}</Text><Action label={pushEnabled ? 'Actualizar registro' : 'Activar push'} icon={Bell} variant="outline" disabled={busy} onPress={() => run(async () => {setMessage(await enablePush()); setPushEnabled(true);})}/><Action label="Desactivar push" variant="ghost" disabled={busy || !pushEnabled} onPress={() => run(async () => {await disablePush(); setPushEnabled(false); setMessage('Push desactivado; tus avisos siguen disponibles.');})}/></Surface> : <View style={s.infoBox}><Bell size={19} color={C.action}/><Text style={s.infoText}>Los avisos se actualizan dentro de cochaYa!. El envío push requiere la app instalada.</Text></View>}
          {!notices.length ? <Surface><Text style={s.emptyTitle}>{noticeUnreadOnly ? 'No tienes avisos nuevos' : 'Sin avisos por ahora'}</Text><Text style={s.bodyText}>{noticeUnreadOnly ? 'Los avisos nuevos aparecerán aquí cuando cambie el estado de tus casos.' : 'Las actualizaciones aparecerán aquí cuando cambie el estado de tus casos.'}</Text></Surface> : notices.map(item => <Surface key={item._id} style={!item.readAt ? {borderColor: '#BBD5FF', backgroundColor: '#F7FAFF'} : undefined}><View style={s.noticeHeader}><View style={s.noticeIcon}><Bell size={19} color={C.action}/></View>{!item.readAt && <View style={s.unreadDot}/>}<Text style={s.noticeDate}>{localDate(item.createdAt)}</Text></View><Text style={s.reportTitle}>{item.title}</Text><Text style={s.bodyText}>{item.body}</Text><View style={s.noticeActions}><Pressable accessibilityRole="button" onPress={() => run(async () => {const completed=await completeNotificationOpen({incidentId:item.incident,notificationId:item._id,openIncident:detail,markRead:id=>request('/notifications/'+id+'/read',{},'PUT'),refresh:()=>loadNotices()});if(!completed)throw Error('No se confirmó la apertura de la incidencia; el aviso sigue sin leer. Inténtalo otra vez.');})}><Text style={s.linkText}>Ver incidencia →</Text></Pressable>{!item.readAt && <Pressable accessibilityRole="button" onPress={() => run(async () => {await request('/notifications/' + item._id + '/read', {}, 'PUT'); await loadNotices();})}><Text style={s.linkMuted}>Marcar leído</Text></Pressable>}</View></Surface>)}
          <View style={s.buttonRow}><View style={s.buttonFlex}><Action label="Más recientes" variant="outline" compact disabled={noticePage === 1 || busy} onPress={() => run(() => loadNotices(noticePage - 1))}/></View><View style={s.buttonFlex}><Action label="Anteriores" variant="outline" compact disabled={noticePage * 30 >= noticeTotal || busy} onPress={() => run(() => loadNotices(noticePage + 1))}/></View></View>
        </> : screen === 'profile' ? <>
          <View style={s.screenIntro}><Eyebrow>CUENTA</Eyebrow><Text style={s.pageTitle}>Mi perfil</Text><Text style={s.bodyText}>Actualiza tu información personal y, si lo necesitas, la contraseña.</Text></View>
          <Surface style={s.profileIdentity}><View style={s.profileAvatar}><UserRound size={24} color={C.action}/></View><View style={s.profileIdentityCopy}><Text style={s.reportTitle}>{user?.name}</Text><Text style={s.bodyText}>{user?.email || 'Correo de la cuenta'}</Text><Text style={s.profileRole}>{user?.role === 'technician' ? 'Técnico' : user?.role === 'admin' ? 'Administrador' : 'Ciudadano'}</Text></View></Surface>
          <Surface><View style={s.stepHeader}><View style={s.stepNumber}><UserRound size={17} color={C.action}/></View><View><Text style={s.stepTitle}>Datos personales</Text><Text style={s.stepHint}>Este nombre identifica tus reportes y actividades.</Text></View></View><FormInput label="Nombre" value={profileName} onChangeText={setProfileName} maxLength={100} placeholder="Tu nombre completo"/><View style={s.readonlyField}><Text style={s.inputLabel}>Correo electrónico</Text><Text style={s.readonlyValue}>{user?.email || 'No disponible'}</Text></View></Surface>
          <Surface><View style={s.stepHeader}><View style={s.stepNumber}><ShieldCheck size={17} color={C.action}/></View><View><Text style={s.stepTitle}>Seguridad de la cuenta</Text><Text style={s.stepHint}>Deja ambos campos vacíos para conservar la contraseña.</Text></View></View><FormInput label="Contraseña actual" value={currentPassword} onChangeText={setCurrentPassword} secure placeholder="Obligatoria para cambiar la contraseña"/><FormInput label="Nueva contraseña" value={newPassword} onChangeText={setNewPassword} secure placeholder="Al menos 8 caracteres"/></Surface>
          <Action label="Guardar cambios" icon={Check} disabled={busy} onPress={saveProfile}/>
        </> : selected ? <>
          <View style={s.screenIntro}><Eyebrow>DETALLE DEL REPORTE</Eyebrow><Text style={s.pageTitle}>{selected.title}</Text><View style={s.detailMeta}><StatusPill status={selected.status}/><Text style={s.reportCode}>#{selected._id.slice(-8).toUpperCase()}</Text>{isTech && <Text style={s.detailPriority}>Prioridad {priorityLabel[selected.priority || 'medium'] || selected.priority || 'Media'}</Text>}</View></View>
          <Action label="Actualizar caso" icon={RefreshCw} variant="outline" compact disabled={busy} onPress={() => run(() => detail(selected._id, true), 'Actualizando el caso')}/>
          <Surface><Text style={s.sectionTitle}>Qué se reportó</Text><View style={s.reportContext}><Text style={s.reportMeta}>Categoría · {selected.categoryName || selected.category || 'Incidencia'}</Text>{isTech && <Text style={s.reportMeta}>Cuadrilla · {selected.assignedTeam?.name || selected.assignedTo?.name || 'Asignación individual'}</Text>}{isAdmin && <Text style={s.reportMeta}>Reportado por · {selected.reportedBy?.name || 'Ciudadano'}</Text>}</View><Text style={s.bodyText}>{selected.description}</Text>{selected.images?.map((uri, index) => <Image key={index} source={{uri}} style={s.photo as ImageStyle}/>)}<View style={s.mapFrame}><LocationMap latitude={selected.latitude} longitude={selected.longitude}/></View><View style={s.detailCoords}><MapPin size={15} color={C.muted}/><Text style={s.detailCoordsText}>{selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</Text></View></Surface>
          {isAdmin && ['pending', 'in_progress', 'resolved'].includes(selected.status) && <Surface><Eyebrow>GESTIÓN DEL CASO</Eyebrow><Text style={s.sectionTitle}>Asignación y decisión</Text>{selected.status !== 'resolved' && <><Text style={s.inputLabel}>Cuadrilla</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.categoryCarousel}><Pressable accessibilityRole="button" accessibilityState={{selected: !adminTeamChoice}} onPress={() => setAdminTeamChoice('')} style={[s.categoryChip, !adminTeamChoice && s.categoryChipActive]}><Text style={[s.categoryChipText, !adminTeamChoice && {color:C.white}]}>Asignación individual</Text></Pressable>{adminTeams.map(team => <Pressable key={team._id} accessibilityRole="button" accessibilityState={{selected: adminTeamChoice === team._id}} onPress={() => {setAdminTeamChoice(team._id); if (adminAssignee && !team.members.some(member => member._id === adminAssignee)) setAdminAssignee('');}} style={[s.categoryChip, adminTeamChoice === team._id && s.categoryChipActive]}><Text style={[s.categoryChipText, adminTeamChoice === team._id && {color:C.white}]}>{team.name}</Text></Pressable>)}</ScrollView><Text style={s.inputLabel}>Técnico responsable</Text><Text style={s.stepHint}>{selected.assignedTo?.name ? `Asignado actualmente a ${selected.assignedTeam?.name ? selected.assignedTeam.name + ' · ' : ''}${selected.assignedTo.name}.` : 'Elige un técnico activo; puedes cambiar solo la prioridad sin seleccionar uno.'}</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.categoryCarousel}>{technicians.filter(person => !adminTeamChoice || adminTeams.find(team => team._id === adminTeamChoice)?.members.some(member => member._id === person._id)).map(person => <Pressable key={person._id} accessibilityRole="button" accessibilityState={{selected: adminAssignee === person._id}} onPress={() => setAdminAssignee(person._id)} style={[s.categoryChip, adminAssignee === person._id && s.categoryChipActive]}><Text style={[s.categoryChipText, adminAssignee === person._id && {color:C.white}]}>{person.name}</Text></Pressable>)}</ScrollView><Text style={s.inputLabel}>Prioridad</Text><View style={s.adminChoiceRow}>{(['low','medium','high'] as const).map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{selected: adminPriority === value}} onPress={() => setAdminPriority(value)} style={[s.taskFilter, adminPriority === value && s.taskFilterActive]}><Text style={[s.taskFilterText, adminPriority === value && s.taskFilterTextActive]}>{priorityLabel[value]}</Text></Pressable>)}</View><Action label="Guardar cambios" icon={Check} disabled={busy || !adminDraftChanges.hasChanges || (adminDraftChanges.assignmentChanged && !adminAssignee) || (!!adminTeamChoice && !adminAssignee)} onPress={() => run(() => manageAdmin(adminDraftChanges.changes), 'Guardando gestión del caso')}/></>}<FormInput label={selected.status === 'resolved' ? 'Motivo del cierre' : 'Motivo para rechazo o duplicado'} value={adminReason} onChangeText={setAdminReason} placeholder={selected.status === 'resolved' ? 'Explica la validación del cierre' : 'Explica el rechazo o la duplicidad'} multiline/>{selected.status === 'pending' && <Action label="Rechazar con motivo" variant="danger" icon={CircleAlert} disabled={busy || !adminReason.trim()} onPress={() => run(() => manageAdmin({status:'rejected'}), 'Registrando decisión')}/>}{selected.status === 'resolved' && <Action label="Validar cierre" icon={Check} disabled={busy || !adminReason.trim()} onPress={() => run(() => manageAdmin({status:'closed'}), 'Validando el cierre')}/>}</Surface>}
          {isAdmin && selected.status === 'pending' && <>
            <AdminDuplicatePicker key={`${selected._id}:${selected.category || ''}`} incidentId={selected._id} category={selected.category || ''} selectedId={duplicateTarget} onSelect={setDuplicateTarget}/>
            {!!duplicateTarget && <Surface><Text style={s.stepHint}>Indica el motivo y confirma que este reporte corresponde al caso principal seleccionado.</Text><Action label="Marcar como duplicado" icon={Layers3} variant="outline" disabled={busy || !adminReason.trim()} onPress={() => run(() => manageAdmin({status:'duplicate', duplicateOf: duplicateTarget}), 'Registrando duplicado')}/></Surface>}
          </>}

          {isTech && ['pending', 'in_progress'].includes(selected.status) && <Surface><Eyebrow>ATENCIÓN TÉCNICA</Eyebrow><Text style={s.sectionTitle}>{selected.status === 'pending' ? 'Inicia la atención' : 'Registra tu intervención'}</Text><FormInput label="Observación" value={taskDraft.note} onChangeText={value => editTaskDraft({note: value})} placeholder="Explica qué hiciste en el lugar…" multiline/>{selected.status === 'pending' ? <Action label="Iniciar atención" icon={ArrowRight} disabled={busy} onPress={() => run(() => update('in_progress'))}/> : <><Text style={s.stepHint}>Para guardar un avance, describe el trabajo. Para resolver, describe el resultado y adjunta una foto de cierre; las fotos de avances están en el historial.</Text><View style={s.buttonRow}><View style={s.buttonFlex}><Action label="Cámara" icon={Camera} variant="outline" compact disabled={busy || photoPickerOpen || taskDraft.evidence.length >= 3} onPress={() => pickPhoto(true, 'evidence')}/></View><View style={s.buttonFlex}><Action label="Galería" icon={ImagePlus} variant="outline" compact disabled={busy || photoPickerOpen || taskDraft.evidence.length >= 3} onPress={() => pickPhoto(false, 'evidence')}/></View></View>{!!taskDraft.evidence.length && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.evidenceList}>{taskDraft.evidence.map((_, index) => <View key={`${selected._id}-${index}`} style={s.evidenceItem}><View style={s.evidencePlaceholder}><ImagePlus size={25} color={C.action}/><Text style={s.evidencePlaceholderText}>Foto {index + 1}</Text></View><Pressable accessibilityRole="button" accessibilityLabel={`Quitar fotografía ${index + 1}`} onPress={() => editTaskDraft({evidence: taskDraft.evidence.filter((_, i) => i !== index)})} style={s.evidenceRemove}><Trash2 size={15} color={C.danger}/></Pressable></View>)}</ScrollView>}<Action label="Guardar avance" variant="outline" disabled={busy || !taskDraft.note.trim()} onPress={() => run(() => update())}/><Action label="Resolver con evidencia" icon={Check} disabled={busy || !taskDraft.note.trim() || !taskDraft.evidence.length} onPress={() => run(() => update('resolved'))}/></>}</Surface>}
          <Surface><View style={s.timelineHeading}><View style={s.timelineIcon}><Clock3 size={20} color={C.action}/></View><View><Eyebrow>SEGUIMIENTO</Eyebrow><Text style={s.sectionTitle}>Historial</Text></View></View>{selected.history?.map((entry, index) => <View key={`${entry.changedAt}-${index}`} style={s.timelineItem}><View style={s.timelineMarker}/><View style={s.timelineContent}><Text style={s.timelineTitle}>{statusLabel[entry.status] || entry.status}</Text><Text style={s.bodyText}>{entry.note || 'Sin observación'}</Text><Text style={s.timelineDate}>{entry.changedBy?.name || 'Usuario'} · {localDateTime(entry.changedAt)}</Text>{entry.evidence?.map((uri, n) => <Image key={n} source={{uri}} style={s.timelinePhoto as ImageStyle}/>)}</View></View>)}{!selected.history?.length && <Text style={s.bodyText}>Todavía no hay movimientos registrados.</Text>}</Surface>
        </> : null}
      </View>}
    </ScrollView>
    </KeyboardAvoidingView>
    {error && error !== noticeSyncError && !(screen === 'report' && error === nearbyState.error) ? <View accessibilityRole="alert" style={s.errorBox}><CircleAlert size={18} color={C.danger}/><Text style={s.errorText}>{error}</Text></View> : null}
    {message ? <View style={s.successBox}><Check size={18} color={C.green}/><Text style={s.successText}>{message}</Text></View> : null}
    {user && !previewLanding && <View style={s.nav}><Pressable accessibilityRole="button" onPress={() => go('home')} style={s.navItem}><FileText size={22} color={screen === 'home' || screen === 'detail' ? C.action : C.muted}/><Text style={[s.navText, (screen === 'home' || screen === 'detail') && s.navTextActive]}>{isTech ? 'Tareas' : isAdmin ? 'Incidencias' : 'Reportes'}</Text></Pressable>{!isTech && !isAdmin && <Pressable accessibilityRole="button" onPress={() => go('report')} style={s.navItem}><View style={s.navPlus}><Plus size={22} color={C.white}/></View><Text style={[s.navText, screen === 'report' && s.navTextActive]}>Nuevo</Text></Pressable>}<Pressable accessibilityRole="button" onPress={() => go('notices')} style={s.navItem}><View><Bell size={22} color={screen === 'notices' ? C.action : C.muted}/>{unread > 0 && <View style={s.navDot}/>}</View><Text style={[s.navText, screen === 'notices' && s.navTextActive]}>Avisos</Text></Pressable><Pressable accessibilityRole="button" onPress={() => go('profile')} style={s.navItem}><UserRound size={22} color={screen === 'profile' ? C.action : C.muted}/><Text style={[s.navText, screen === 'profile' && s.navTextActive]}>Perfil</Text></Pressable></View>}
    <Modal visible={busy || reportSent} transparent animationType="fade" statusBarTranslucent onRequestClose={() => {if (!busy) setReportSent(false);}}>
      <View style={s.modalBackdrop}>{busy ? <View accessibilityRole="progressbar" accessibilityLabel={busyTitle} style={s.modalCard}>
        <ActivityIndicator size="large" color={C.action}/><Text style={s.modalTitle}>{busyTitle}</Text><Text style={s.modalCopy}>Espera un momento mientras terminamos.</Text>
      </View> : reportSent ? <View accessibilityViewIsModal style={s.modalCard}>
        <View style={s.modalSuccessIcon}><CircleCheck size={30} color={C.green}/></View><Text style={s.modalTitle}>Reporte recibido</Text>
        <Text style={s.modalCopy}>Tu incidencia quedó registrada. Puedes consultar su avance desde Mis reportes.</Text>
        <View style={s.modalActions}><Pressable accessibilityRole="button" onPress={resetReport} style={s.modalSecondary}><Text style={s.modalSecondaryText}>Crear otro</Text></Pressable><Pressable accessibilityRole="button" onPress={() => {setReportSent(false); setTaskFilter('all'); setTaskSearch(''); setScreen('home');}} style={s.modalPrimary}><Text style={s.modalPrimaryText}>Mis reportes</Text></Pressable></View>
      </View> : null}</View>
    </Modal>
  </SafeAreaView></SafeAreaProvider>;
}

const s = StyleSheet.create({
  safe: {flex: 1, backgroundColor: C.pale}, scroll: {flex: 1}, page: {paddingHorizontal: 20, paddingBottom: 32},
  landingTop: {height: 64, paddingHorizontal: 20, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.line}, topLink: {color: C.action, fontWeight: '700', fontSize: 14},
  landingBody: {paddingHorizontal: 20, paddingTop: 28, gap: 14}, placeLine: {fontSize: 13, fontWeight: '700', color: C.muted},
  heroTitle: {fontSize: 37, lineHeight: 42, letterSpacing: -1.7, fontWeight: '900', color: C.navy, marginTop: 2}, heroCopy: {fontSize: 16, lineHeight: 25, color: '#52647F', marginBottom: 5},
  heroMap: {height: 235, backgroundColor: '#E7F0E9', borderRadius: 24, overflow: 'hidden', marginTop: 17, borderWidth: 1, borderColor: '#D6E3DE'}, mapStreet: {position: 'absolute', height: 15, backgroundColor: '#FFFFFF', borderColor: '#D7E2E3', borderTopWidth: 1, borderBottomWidth: 1}, mapStreetThin: {position: 'absolute', height: 7, backgroundColor: '#FFFFFF'}, mapPark: {position: 'absolute', backgroundColor: '#C6E7CF', borderRadius: 16}, mapDot: {position: 'absolute', width: 21, height: 21, borderRadius: 11, borderWidth: 4, borderColor: C.white, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, elevation: 3}, mapFloating: {position: 'absolute', bottom: 14, right: 13, left: 13, backgroundColor: C.white, borderRadius: 16, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 9, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, elevation: 4}, floatingIcon: {width: 33, height: 33, borderRadius: 10, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, floatingTitle: {fontSize: 13, fontWeight: '800', color: C.ink}, floatingSub: {fontSize: 10, color: C.muted},
  landingMapSection: {gap: 9, marginTop: 8}, mapTitleRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}, mapCount: {minWidth: 31, height: 31, paddingHorizontal: 8, borderRadius: 10, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, mapCountText: {fontSize: 12, fontWeight: '900', color: C.action}, mapCaption: {fontSize: 11, lineHeight: 17, color: C.muted}, landingSection: {gap: 10, marginTop: 10}, landingCategoryGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 8}, landingCategory: {width: '48%', minHeight: 49, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 11, borderRadius: 13, borderWidth: 1, borderColor: C.line, backgroundColor: C.white}, landingCategoryText: {flexShrink: 1, fontSize: 11, fontWeight: '700', color: C.ink}, landingStepList: {gap: 13, marginTop: 3}, landingStep: {flexDirection: 'row', alignItems: 'flex-start', gap: 12}, landingStepNumber: {width: 36, height: 36, borderRadius: 12, backgroundColor: '#EAF2FF', textAlign: 'center', textAlignVertical: 'center', overflow: 'hidden', fontSize: 12, fontWeight: '900', color: C.action, paddingTop: 10}, landingStepCopy: {flex: 1, gap: 2}, landingStepTitle: {fontSize: 14, fontWeight: '800', color: C.ink}, academicNote: {flexDirection: 'row', gap: 8, padding: 14, alignItems: 'center', marginTop: 12}, academicText: {flex: 1, fontSize: 11, lineHeight: 16, color: C.muted},
  authPage: {paddingTop: 19, gap: 20}, back: {flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 35, alignSelf: 'flex-start'}, backText: {fontSize: 13, fontWeight: '700', color: C.ink}, authIntro: {gap: 9, marginTop: 17, marginBottom: 7}, pageTitle: {fontSize: 31, lineHeight: 36, fontWeight: '900', letterSpacing: -0.9, color: C.navy}, bodyText: {fontSize: 13, lineHeight: 20, color: C.muted}, authSwitch: {alignSelf: 'center', padding: 9}, authSwitchLink: {color: C.action, fontWeight: '800'},
  inputGroup: {gap: 7}, inputLabel: {fontSize: 12, fontWeight: '800', color: C.ink}, input: {minHeight: 49, borderWidth: 1, borderColor: '#D9E2EF', borderRadius: 13, backgroundColor: C.white, paddingHorizontal: 13, fontSize: 14, color: C.ink}, inputMultiline: {minHeight: 110, paddingTop: 12, paddingBottom: 12},
  signedPage: {paddingTop: 12, gap: 16}, topRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}, iconButton: {width: 39, height: 39, borderRadius: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center'}, dashboardIntro: {gap: 8, marginTop: 8}, presentationLink: {alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, paddingVertical: 6}, presentationText: {fontSize: 12, fontWeight: '800', color: C.action}, dashboardHero: {borderRadius: 24, padding: 21, backgroundColor: C.actionDark, gap: 10, overflow: 'hidden'}, dashboardHeroIcon: {width: 43, height: 43, borderRadius: 14, backgroundColor: '#FFFFFF25', alignItems: 'center', justifyContent: 'center'}, dashboardHeroTitle: {fontSize: 22, fontWeight: '900', letterSpacing: -0.5, color: C.white}, dashboardHeroCopy: {fontSize: 12, lineHeight: 19, color: '#E3ECFF', marginBottom: 4}, overviewRow: {flexDirection: 'row', gap: 8}, overviewCard: {flex: 1, minHeight: 111, borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, padding: 12, gap: 6}, overviewCardActive: {borderColor: C.action, backgroundColor: '#F3F7FF'}, overviewNumber: {fontSize: 22, fontWeight: '900', color: C.ink}, overviewLabel: {fontSize: 10, color: C.muted}, sectionHead: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9}, sectionTitle: {fontSize: 19, fontWeight: '800', color: C.ink}, refreshButton: {width: 37, height: 37, borderRadius: 10, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, filterReset: {flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', minHeight: 44, paddingVertical: 8},
  taskControls: {padding: 12, gap: 9}, adminSummaryRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5}, adminSummaryLabel: {flex: 1, fontSize: 10, color: C.muted}, adminSummaryValue: {fontSize: 15, fontWeight: '900', color: C.ink, marginRight: 8}, adminPeriodCard: {gap: 11}, adminPeriodToggle: {minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 11}, adminPeriodCopy: {flex: 1, gap: 3}, adminPeriodFields: {flexDirection: 'row', gap: 10}, adminPeriodField: {flex: 1, minWidth: 0}, adminPeriodHint: {fontSize: 11, lineHeight: 16, color: C.muted}, adminPeriodError: {fontSize: 12, lineHeight: 17, color: C.danger, fontWeight: '700'}, adminPeriodActions: {flexDirection: 'row', gap: 8}, adminPagination: {gap: 8, paddingHorizontal: 2}, adminChoiceRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8}, taskSearch: {minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: '#F8FAFD'}, taskSearchInput: {flex: 1, minWidth: 0, height: 44, fontSize: 13, color: C.ink}, taskClear: {fontSize: 11, color: C.action, fontWeight: '800', paddingVertical: 10}, taskFilters: {gap: 7, paddingRight: 4}, taskFilter: {minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white}, taskFilterActive: {borderColor: C.action, backgroundColor: C.action}, taskFilterText: {fontSize: 11, color: C.ink, fontWeight: '700'}, taskFilterTextActive: {color: C.white}, taskFilterCount: {fontSize: 10, color: C.muted, fontWeight: '800'}, priorityRow: {flexDirection: 'row', alignItems: 'center', gap: 6}, priorityLabel: {fontSize: 11, color: C.muted}, priorityValue: {fontSize: 11, color: C.ink, fontWeight: '800'}, priorityHigh: {color: C.danger}, priorityLow: {color: C.green}, profileIdentity: {flexDirection: 'row', alignItems: 'center'}, profileAvatar: {width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#EAF2FF'}, profileIdentityCopy: {flex: 1, gap: 3}, profileRole: {fontSize: 11, fontWeight: '800', color: C.action}, readonlyField: {gap: 7}, readonlyValue: {minHeight: 49, textAlignVertical: 'center', paddingHorizontal: 13, paddingVertical: 14, borderRadius: 13, borderWidth: 1, borderColor: C.line, backgroundColor: '#F4F7FC', color: C.muted, fontSize: 14}, evidenceList: {gap: 10, paddingVertical: 3}, evidenceItem: {width: 115, height: 110, position: 'relative'}, evidencePhoto: {width: 115, height: 110, borderRadius: 13, backgroundColor: C.pale}, evidencePlaceholder: {width: 115, height: 110, borderRadius: 13, backgroundColor: '#EEF4FF', borderWidth: 1, borderColor: '#DCE7FA', alignItems: 'center', justifyContent: 'center', gap: 8}, evidencePlaceholderText: {fontSize: 11, fontWeight: '700', color: C.muted}, evidenceRemove: {position: 'absolute', top: 5, right: 5, width: 30, height: 30, borderRadius: 10, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line},
  reportCard: {borderRadius: 20, padding: 17, gap: 11, backgroundColor: C.white, borderWidth: 1, borderColor: C.line}, reportCardTop: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}, reportIcon: {width: 36, height: 36, borderRadius: 12, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, reportTitle: {fontSize: 16, lineHeight: 22, fontWeight: '800', color: C.ink}, reportMeta: {fontSize: 12, color: C.muted}, reportBottom: {borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}, reportCode: {fontSize: 11, fontWeight: '700', letterSpacing: 0.4, color: C.muted}, reportOpen: {flexDirection: 'row', alignItems: 'center', gap: 3}, reportOpenText: {fontSize: 12, fontWeight: '800', color: C.action}, emptyIcon: {width: 48, height: 48, borderRadius: 16, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, emptyTitle: {fontSize: 17, fontWeight: '800', color: C.ink},
  screenIntro: {gap: 9, marginTop: 7}, stepHeader: {flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 3}, stepNumber: {width: 37, height: 37, borderRadius: 12, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, stepNumberText: {fontSize: 12, fontWeight: '900', color: C.action}, stepTitle: {fontSize: 16, fontWeight: '800', color: C.ink}, stepHint: {fontSize: 11, color: C.muted}, categoryHint: {flexDirection: 'row', alignItems: 'center', gap: 3}, categoryCarousel: {flexDirection: 'row', gap: 8, paddingRight: 12}, categoryChip: {maxWidth: 250, minHeight: 40, justifyContent: 'center', paddingHorizontal: 13, paddingVertical: 9, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.white}, categoryChipActive: {borderColor: C.action, backgroundColor: C.action}, categoryChipText: {fontSize: 12, fontWeight: '700', color: C.ink}, photoPlaceholder: {height: 135, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: '#BFD1E9', backgroundColor: '#F6F9FE', alignItems: 'center', justifyContent: 'center', gap: 8}, photoPlaceholderText: {fontSize: 12, color: C.muted}, photo: {height: 208, width: '100%', borderRadius: 14, backgroundColor: '#E9EEF5', resizeMode: 'cover'}, photoReady: {flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7}, photoReadyText: {fontSize: 12, fontWeight: '700', color: C.green}, buttonRow: {flexDirection: 'row', gap: 8}, buttonFlex: {flex: 1}, mapFrame: {borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.line}, coordRow: {flexDirection: 'row', gap: 8}, coordField: {flex: 1}, nearbyBox: {backgroundColor: '#FFF8E8', borderRadius: 12, padding: 12, gap: 4}, nearbyTitle: {fontSize: 12, fontWeight: '800', color: C.amber}, nearbyItem: {fontSize: 12, color: C.ink},
  infoBox: {backgroundColor: '#EAF2FF', padding: 14, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 10}, infoText: {flex: 1, fontSize: 12, lineHeight: 18, color: C.actionDark}, noticeHeader: {flexDirection: 'row', alignItems: 'center', gap: 8}, noticeIcon: {width: 33, height: 33, borderRadius: 10, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, unreadDot: {width: 8, height: 8, backgroundColor: C.action, borderRadius: 4}, noticeDate: {marginLeft: 'auto', fontSize: 11, color: C.muted}, noticeActions: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 7}, linkText: {fontSize: 12, fontWeight: '800', color: C.action}, linkMuted: {fontSize: 12, fontWeight: '700', color: C.muted},
  detailMeta: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}, detailPriority: {fontSize: 11, color: C.amber, fontWeight: '800'}, reportContext: {gap: 3}, detailCoords: {flexDirection: 'row', alignItems: 'center', gap: 6}, detailCoordsText: {fontSize: 12, color: C.muted}, timelineHeading: {flexDirection: 'row', gap: 10, alignItems: 'center'}, timelineIcon: {width: 40, height: 40, borderRadius: 13, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center'}, timelineItem: {flexDirection: 'row', gap: 10}, timelineMarker: {width: 10, height: 10, borderRadius: 5, backgroundColor: C.action, marginTop: 6}, timelineContent: {flex: 1, borderLeftWidth: 2, borderLeftColor: C.line, paddingLeft: 12, paddingBottom: 12, gap: 5}, timelineTitle: {fontSize: 13, fontWeight: '800', color: C.ink}, timelineDate: {fontSize: 11, color: C.muted}, timelinePhoto: {width: 125, height: 100, borderRadius: 10, backgroundColor: C.pale},
  errorBox: {margin: 20, padding: 12, borderRadius: 13, backgroundColor: '#FDECF0', flexDirection: 'row', gap: 8, alignItems: 'center'}, errorText: {flex: 1, fontSize: 12, lineHeight: 17, color: C.danger}, successBox: {margin: 20, padding: 12, borderRadius: 13, backgroundColor: '#E8F8F1', flexDirection: 'row', gap: 8, alignItems: 'center'}, successText: {flex: 1, fontSize: 12, lineHeight: 17, color: C.green}, loadingText: {textAlign: 'center', color: C.muted, fontSize: 12, paddingBottom: 8},
  modalBackdrop: {flex: 1, backgroundColor: '#10223DB8', alignItems: 'center', justifyContent: 'center', padding: 24}, modalCard: {width: '100%', maxWidth: 380, borderRadius: 24, backgroundColor: C.white, padding: 24, alignItems: 'center', gap: 12, shadowColor: '#10223D', shadowOpacity: 0.18, shadowRadius: 24, elevation: 12}, modalTitle: {fontSize: 19, fontWeight: '900', color: C.navy, textAlign: 'center'}, modalCopy: {fontSize: 13, lineHeight: 20, color: C.muted, textAlign: 'center'}, modalSuccessIcon: {width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E5F7EF'}, modalActions: {width: '100%', flexDirection: 'row', gap: 9, marginTop: 7}, modalPrimary: {flex: 1, minHeight: 46, borderRadius: 13, backgroundColor: C.action, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10}, modalPrimaryText: {fontSize: 12, fontWeight: '800', color: C.white}, modalSecondary: {flex: 1, minHeight: 46, borderRadius: 13, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10}, modalSecondaryText: {fontSize: 12, fontWeight: '800', color: C.ink},
  nav: {height: 66, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center'}, navItem: {flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 3}, navText: {fontSize: 10, fontWeight: '700', color: C.muted}, navTextActive: {color: C.action}, navPlus: {width: 36, height: 36, backgroundColor: C.action, borderRadius: 12, alignItems: 'center', justifyContent: 'center'}, navDot: {position: 'absolute', right: -3, top: -3, width: 8, height: 8, borderRadius: 4, backgroundColor: C.danger},
});
