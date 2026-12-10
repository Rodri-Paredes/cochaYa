import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  Send,
  Check,
  Loader2,
  X,
  MapPin,
  Eye,
  ChevronRight,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import {CategoryBadge} from '../components/common/IncidentMapVisuals';
import {configureCategoryVisuals} from '../lib/incidentMapVisuals';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { cn } from '../lib/utils';
import { useLanguage } from '../context/LanguageContext';
import SafeImage from '../components/common/SafeImage';
import LocationPickerMap from '../components/common/LocationPickerMap';
import { api } from '../lib/api';
import { parseNearbyResults } from '../lib/nearbyResults';
import { isOutcomeUnknown, markOutcomeUnknown } from '../lib/requestFailure.ts';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import OperationDialog from '../components/common/OperationDialog';
import { preparePhotoForApi } from '../lib/preparePhoto';

const reportStatuses = new Set(['pending', 'in_progress', 'resolved', 'closed', 'rejected', 'duplicate']);
function isSubmissionReceipt(value: unknown): value is {_id: string; title: string; status: string; createdAt: string} {
  if (!value || typeof value !== 'object') return false;
  const receipt = value as Partial<{_id: unknown; title: unknown; status: unknown; createdAt: unknown}>;
  return typeof receipt._id === 'string' && !!receipt._id.trim()
    && typeof receipt.title === 'string' && !!receipt.title.trim()
    && typeof receipt.status === 'string' && reportStatuses.has(receipt.status)
    && typeof receipt.createdAt === 'string' && Number.isFinite(Date.parse(receipt.createdAt));
}

function createOperationKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function categoryHint(code: string, name: string) {
  const value = `${code} ${name}`.toLocaleLowerCase('es-BO');
  if (/agua|water|drenaje|alcantarill/.test(value)) return 'Fugas de agua y problemas de drenaje';
  if (/bache|pothole|paviment/.test(value)) return 'Daños en calles y pavimento';
  if (/basura|garbage|residuo/.test(value)) return 'Residuos en espacios públicos';
  if (/luminaria|street_light|alumbrado/.test(value)) return 'Luminarias y alumbrado público';
  if (/verde|green_area|parque|jardín/.test(value)) return 'Parques, jardines y áreas verdes';
  return 'Otro problema de mantenimiento urbano';
}

export default function ReportIncidentPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPriority] = useState<string>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Selecciona y confirma un punto en el mapa.');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number }>({
    lat: -17.3895,
    lng: -66.1568,
  });
  const [images, setImages] = useState<string[]>([]);
  const [preparingPhotos, setPreparingPhotos] = useState(false);
  const preparingPhotosRef = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [nearby, setNearby] = useState<{_id:string;title:string}[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbySearched, setNearbySearched] = useState(false);
  const [nearbyError, setNearbyError] = useState('');
  const nearbyRequestId = useRef(0);
  const [operationKey, setOperationKey] = useState(createOperationKey);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [reportOutcomeUnknown, setReportOutcomeUnknown] = useState(false);
  const [isCheckingSubmission, setIsCheckingSubmission] = useState(false);

  const [categories,setCategories] = useState<{id:string;label:string;description:string}[]>([]);
  const [categoriesLoading,setCategoriesLoading] = useState(true);
  const loadCategories = () => { setCategoriesLoading(true); api<{code:string;name:string;active:boolean}[]>('/catalogs/categories').then(items=>{configureCategoryVisuals(items);setCategories(items.filter(c=>c.active).map(c=>({id:c.code,label:c.name,description:categoryHint(c.code,c.name)})));}).catch(e=>setError(e.message)).finally(()=>setCategoriesLoading(false)); };
  useEffect(loadCategories,[]);
  useEffect(() => () => { nearbyRequestId.current += 1; }, []);
  const priorities = [
    { id: 'low', label: t('priority.low'), description: t('priority.low_desc'), color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'medium', label: t('priority.medium'), description: t('priority.medium_desc'), color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { id: 'high', label: t('priority.high'), description: t('priority.high_desc'), color: 'bg-amber-50 text-amber-700 border-amber-200' },

  ];

  const handleImageUpload = () => fileInput.current?.click();
  const readPhotos = async (files: FileList | null) => {
    if (!files || preparingPhotosRef.current) return;
    const selected = Array.from(files).slice(0, 3-images.length);
    if (fileInput.current) fileInput.current.value = '';
    if (!selected.length) return;
    preparingPhotosRef.current = true; setPreparingPhotos(true); setError('');
    try {
      const values: string[] = [];
      for (const file of selected) values.push(await preparePhotoForApi(file));
      setImages(old=>[...old,...values].slice(0, 3));
    } catch(e) { setError((e as Error).message); }
    finally { preparingPhotosRef.current = false; setPreparingPhotos(false); }
  };
  const invalidateNearby = () => {
    nearbyRequestId.current += 1;
    setNearby([]);
    setNearbyLoading(false);
    setNearbySearched(false);
    setNearbyError('');
  };
  const findNearby = async () => {
    const requestId = ++nearbyRequestId.current;
    const criteria = {category: selectedCategory, ...coordinates};
    setNearby([]);
    setNearbySearched(false);
    setNearbyLoading(true);
    setNearbyError('');
    try {
      if (!criteria.category) throw new Error('Selecciona una categoría');
      if (!locationConfirmed) throw new Error('Confirma la ubicación en el mapa antes de consultar coincidencias.');
      const query = new URLSearchParams({latitude: String(criteria.lat), longitude: String(criteria.lng), category: criteria.category, radius: '30'});
      const results = parseNearbyResults(await api<unknown>(`/incidents/nearby?${query}`));
      if (requestId !== nearbyRequestId.current) return;
      setNearby(results);
      setNearbySearched(true);
    } catch(e) {
      if (requestId === nearbyRequestId.current) setNearbyError((e as Error).message);
    } finally {
      if (requestId === nearbyRequestId.current) setNearbyLoading(false);
    }
  };
  const handleLocationPick = (lat: number, lng: number, address: string) => {
    invalidateNearby();
    setLocationConfirmed(true);
    setCoordinates({ lat, lng });
    setLocation(address);
  };
  const handleLocationChange = () => {
    invalidateNearby();
    setLocationConfirmed(false);
    setLocation('Confirma el nuevo punto seleccionado en el mapa.');
  };

  const handleSubmit = async () => {
    if (preparingPhotosRef.current) return;
    if (!selectedCategory || title.trim().length < 10 || description.trim().length < 10 || !locationConfirmed || !images.length) { setError('Selecciona categoría, escribe título y descripción de al menos 10 caracteres cada uno, añade una fotografía y confirma la ubicación.'); return; }
    setIsSubmitting(true);
    setError('');
    try {
      const created = await api<{ _id: string }>('/incidents', { method: 'POST', body: JSON.stringify({ title, description, category: selectedCategory, operationKey, latitude: coordinates.lat, longitude: coordinates.lng, images }) });
      if (typeof created?._id !== 'string' || !created._id) throw markOutcomeUnknown(new Error('No pudimos confirmar el registro. Conservamos el formulario; puedes comprobar si quedó registrado antes de reintentar.'));
      setReportOutcomeUnknown(false);
      setIsSubmitted(true);
    }
    catch (err) { if (isOutcomeUnknown(err)) setReportOutcomeUnknown(true); setError(err instanceof Error ? err.message : 'No se pudo registrar la incidencia'); }
    finally { setIsSubmitting(false); }
  };

  const checkSubmissionStatus = async () => {
    setIsCheckingSubmission(true);
    setError('');
    try {
      const receipt = await api<unknown>(`/incidents/submission-status?key=${encodeURIComponent(operationKey)}`);
      if (!isSubmissionReceipt(receipt)) {
        throw new Error('La respuesta no permitió confirmar el reporte. Conservamos el formulario y puedes volver a comprobar.');
      }
      setReportOutcomeUnknown(false);
      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo comprobar el resultado del envío. Inténtalo otra vez.');
    } finally { setIsCheckingSubmission(false); }
  };

  const resetForm = () => {
    setIsSubmitted(false);
    setOperationKey(createOperationKey());
    setImages([]);
    setTitle('');
    setDescription('');
    setError('');
    setReportOutcomeUnknown(false);
    setLocationConfirmed(false);
    setLocation('Selecciona y confirma un punto en el mapa.');
    invalidateNearby();
  };

  return (
    <DashboardLayout title={t('report.title')} subtitle={t('report.subtitle')}>
      <div className="max-w-3xl mx-auto"><input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" aria-label="Adjuntar fotografías" onChange={e=>readPhotos(e.target.files)} />
        <div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50/70 px-5 py-4">
          <p className="text-sm font-semibold text-blue-800">Cuéntanos qué pasó</p>
          <p className="mt-1 text-sm leading-6 text-slate-600">Describe el problema, adjunta una foto y marca el punto dentro del área urbana de Cochabamba.</p>
        </div>
        <div className="grid grid-cols-1 gap-5">
<div className="flex flex-wrap gap-3 items-center">{categoriesLoading?<p>Cargando categorías…</p>:!categories.length?<p>No hay categorías activas disponibles.</p>:null}<Button variant="outline" onClick={loadCategories} disabled={categoriesLoading}>Actualizar categorías</Button></div>
          {/* Main form */}
          <div className="space-y-5">
            {/* Category selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm"
            >
              <h3 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">01</span> {t('report.select_category')}
              </h3>
              <p className="mb-2 flex items-center gap-1 text-xs text-slate-500 sm:hidden">Desliza para ver las categorías<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /></p>
              <div role="group" aria-label="Categorías disponibles" tabIndex={0} className="flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-2 scrollbar-thin focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 sm:grid sm:grid-cols-2 sm:overflow-visible sm:snap-none sm:pb-0 md:grid-cols-3">
                {categories.map((category, i) => (
                  <motion.button
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    aria-pressed={selectedCategory === category.id}
                    onClick={() => { invalidateNearby(); setSelectedCategory(category.id); }}
                    className={cn(
                      'relative w-[82%] max-w-[270px] shrink-0 snap-start overflow-hidden rounded-2xl border-2 p-4 text-left transition-all sm:w-auto sm:max-w-none sm:shrink sm:snap-align-none',
                      selectedCategory === category.id
                        ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100'
                    )}
                  >
                    <div className="relative z-10">
                      <div className="mb-2"><CategoryBadge category={category.id} name={category.label} iconOnly/></div>
                      <p className="font-bold text-sm text-slate-900">
                        {category.label}
                      </p>
                      <p className="text-xs mt-1 text-slate-500 font-medium">
                        {category.description}
                      </p>
                    </div>
                    {selectedCategory === category.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow"
                      >
                        <Check className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Location Picker Map */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4"
            >
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">02</span> {t('report.location')}
              </h3>

              <LocationPickerMap
                onLocationSelect={handleLocationPick}
                onLocationChange={handleLocationChange}
              />

              <div>
                <p className="text-slate-700 font-semibold mb-1.5 block text-xs uppercase tracking-wider">
                  Ubicación del reporte
                </p>
                <p id="location" className="text-sm text-slate-700" role="status">{location}</p>
              </div>
            </motion.div>

            {/* Details form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4"
            >
              <h3 className="font-bold text-slate-900 text-lg mb-2 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">03</span> {t('report.incident_details')}
              </h3>

              <div>
                <Label htmlFor="title" className="text-slate-700 font-semibold mb-1.5 block text-xs uppercase tracking-wider">
                  {t('report.field_title')}
                </Label>
                <Input
                  id="title"
                  placeholder={t('report.field_title_ph')}
                  minLength={10}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-slate-700 font-semibold mb-1.5 block text-xs uppercase tracking-wider">
                  {t('report.field_desc')}
                </Label>
                <Textarea
                  id="description"
                  placeholder={t('report.field_desc_ph')}
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[110px] rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                />
              </div>

              <p className="text-xs text-slate-600">La administración establece la prioridad con un motivo registrado.</p>
            </motion.div>

            {/* Photos */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm"
            >
              <h3 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">04</span> {t('report.photos')}
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {images.map((img, i) => (
                  <div key={i} className="relative aspect-video rounded-xl overflow-hidden border border-slate-200">
                    <SafeImage src={img} alt="Foto de reporte" category={selectedCategory || undefined} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, index) => index !== i))}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/90 text-slate-700 flex items-center justify-center border border-slate-200 shadow"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {images.length < 3 && (
                  <button
                    type="button"
                    onClick={handleImageUpload}
                    className="aspect-video rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/40 transition-all flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-blue-700"
                  >
                    <Camera className="w-6 h-6 text-blue-600" />
                    <span className="text-xs font-semibold">{t('btn.add_photo')}</span>
                  </button>
                )}
              </div>
            </motion.div>

            {/* Submit button */}
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
            {reportOutcomeUnknown && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"><p>Antes de volver a enviar, comprueba si el reporte ya quedó guardado.</p><Button type="button" variant="outline" className="mt-3" disabled={isCheckingSubmission || isSubmitting} onClick={checkSubmissionStatus}>{isCheckingSubmission ? 'Comprobando…' : 'Comprobar si quedó registrado'}</Button></div>}
            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={isSubmitting || preparingPhotos}
              className="w-full bg-primary hover:bg-primary text-white font-bold shadow-md shadow-none rounded-xl gap-2 h-12 text-base"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('btn.submitting')}
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  {t('btn.submit')}
                </>
              )}
            </Button>
          </div>

          {/* Right sidebar / Preview */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-600" aria-hidden="true" /> {t('report.preview')}
              </h3>

              <div className="aspect-video rounded-xl overflow-hidden border border-slate-200">
                <SafeImage
                  src={images[0]}
                  alt="Vista previa"
                  category={selectedCategory || undefined}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <p className="font-bold text-slate-900">
                  {title.trim() || t('report.preview_title_ph')}
                </p>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                  {description || t('report.preview_desc_ph')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Badge variant="outline" className="border-slate-300 text-slate-700 bg-slate-50 font-semibold">
                  {selectedCategory ? categories.find(c => c.id === selectedCategory)?.label : 'Categoría'}
                </Badge>
                <Badge variant="outline" className="border-blue-300 bg-blue-50 text-blue-800 font-semibold">
                  {priorities.find(p => p.id === selectedPriority)?.label}
                </Badge>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium text-slate-600">
                <p className="font-bold text-slate-900 mb-0.5"><MapPin className="inline-block w-3.5 h-3.5 mr-1" aria-hidden="true" />Ubicación del reporte:</p>
                <p className="truncate">{location}</p>
              </div>
            </div>

            <Button onClick={findNearby} variant="outline" disabled={nearbyLoading || !locationConfirmed}>{nearbyLoading ? 'Consultando coincidencias…' : 'Consultar coincidencias a 30 m'}</Button>
            {nearbyLoading && <p className="text-xs text-slate-600" role="status">Buscando reportes para la categoría y ubicación actuales.</p>}
            {nearbyError && <p className="text-xs text-red-700" role="alert">{nearbyError}</p>}
            {nearbySearched && !nearbyLoading && <p className="text-xs">{nearby.length} coincidencias consultadas. La administración decide duplicidad.</p>}
            {nearbySearched && nearby.map(i=><p key={i._id}>{i.title}</p>)}
            {/* Tips card */}
            <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0 font-bold">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{t('report.tips_title')}</h4>
                  <ul className="text-xs text-slate-600 mt-2 space-y-1.5 font-medium leading-relaxed">
                    <li>• {t('report.tip_1')}</li>
                    <li>• {t('report.tip_2')}</li>
                    <li>• {t('report.tip_3')}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <OperationDialog open={isSubmitting || preparingPhotos || categoriesLoading} title={isSubmitting ? 'Guardando tu reporte' : preparingPhotos ? 'Preparando fotografías' : 'Cargando categorías'} description={isSubmitting ? 'Estamos registrando la incidencia. Esto puede tardar unos segundos.' : preparingPhotos ? 'Estamos ajustando tus fotos para enviarlas.' : 'Estamos preparando las opciones disponibles.'} />
      <Dialog open={isSubmitted} onOpenChange={open => { if (!open) setIsSubmitted(false); }}>
        <DialogContent
          aria-describedby="report-status-description"
          className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl [&>button]:hidden"
        >
          {isSubmitted ? <>
            <DialogHeader className="items-center text-center sm:text-center">
              <div className="mb-1 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-7 w-7" aria-hidden="true" /></div>
              <DialogTitle className="text-xl font-bold text-slate-900">Reporte recibido</DialogTitle>
              <DialogDescription id="report-status-description" className="max-w-sm text-slate-600">Tu incidencia quedó registrada. Puedes consultar su avance desde Mis reportes.</DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-2 gap-2 sm:gap-2">
              <Button variant="outline" className="rounded-xl" onClick={resetForm}>Crear otro reporte</Button>
              <Button className="rounded-xl bg-primary text-white hover:bg-primary" onClick={() => navigate('/my-reports')}>Ver mis reportes</Button>
            </DialogFooter>
          </> : null}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
