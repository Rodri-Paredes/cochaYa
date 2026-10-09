import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  Send,
  Check,
  Loader2,
  X,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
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

export default function ReportIncidentPage() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPriority] = useState<string>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Av. Libertador, Zona Norte (Cochabamba)');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number }>({
    lat: -17.3895,
    lng: -66.1568,
  });
  const [images, setImages] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [nearby, setNearby] = useState<{_id:string;title:string}[]>([]);
  const [operationKey, setOperationKey] = useState(() => crypto.randomUUID());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [createdId, setCreatedId] = useState('');

  const [categories,setCategories] = useState<{id:string;label:string;description:string;icon:string}[]>([]);
  const [categoriesLoading,setCategoriesLoading] = useState(true);
  const loadCategories = () => { setCategoriesLoading(true); api<{code:string;name:string;active:boolean}[]>('/catalogs/categories').then(items=>setCategories(items.filter(c=>c.active).map(c=>({id:c.code,label:c.name,description:'Mantenimiento de áreas públicas',icon:'📍'})))).catch(e=>setError(e.message)).finally(()=>setCategoriesLoading(false)); };
  useEffect(loadCategories,[]);
  const priorities = [
    { id: 'low', label: t('priority.low'), description: t('priority.low_desc'), color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'medium', label: t('priority.medium'), description: t('priority.medium_desc'), color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { id: 'high', label: t('priority.high'), description: t('priority.high_desc'), color: 'bg-amber-50 text-amber-700 border-amber-200' },

  ];

  const handleImageUpload = () => fileInput.current?.click();
  const readPhotos = async (files: FileList | null) => {
    if (!files) return;
    try {
      const values = await Promise.all(Array.from(files).slice(0, 3-images.length).map(file => {
        if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 5*1024*1024) throw new Error('Usa PNG/JPEG/WebP de hasta 5 MB');
        return new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('No se pudo leer la fotografía'));reader.readAsDataURL(file);});
      })); setImages(old=>[...old,...values]);
    } catch(e) { setError((e as Error).message); }
  };
  const findNearby = async () => { setError(''); try { if (!selectedCategory) throw new Error('Selecciona una categoría'); setNearby(await api(`/incidents/nearby?latitude=${coordinates.lat}&longitude=${coordinates.lng}&category=${selectedCategory}&radius=30`)); } catch(e){setError((e as Error).message);} };
  const handleLocationPick = (lat: number, lng: number, address: string) => {
    setLocationConfirmed(true);
    setCoordinates({ lat, lng });
    setLocation(address);
  };

  const handleSubmit = async () => {
    if (!selectedCategory || description.trim().length < 10 || !locationConfirmed || !images.length) { setError('Selecciona categoría, escribe una descripción de al menos 10 caracteres, añade una fotografía y confirma la ubicación. El título es opcional.'); return; }
    setIsSubmitting(true);
    setError('');
    try { const created = await api<{ _id: string }>('/incidents', { method: 'POST', body: JSON.stringify({ title, description, category: selectedCategory, operationKey, latitude: coordinates.lat, longitude: coordinates.lng, images }) }); setCreatedId(created._id); setIsSubmitted(true); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo registrar la incidencia'); }
    finally { setIsSubmitting(false); }
  };

  if (isSubmitted) {
    return (
      <DashboardLayout title={t('report.title')}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg mx-auto py-20 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 rounded-full bg-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-600/30"
          >
            <Check className="w-10 h-10 text-white" />
          </motion.div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">{t('report.success_title')}</h2>
          <p className="text-slate-600 mb-6 font-medium">
            {t('report.success_desc')}
          </p>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm">
            <p className="text-xs text-slate-500 font-semibold mb-1">{t('report.ref_id')}</p>
            <p className="text-xl font-mono font-bold text-emerald-600">{createdId || 'Registrado'}</p>
            <p className="text-xs text-slate-400 mt-2 font-mono">📍 Coordenadas: {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}</p>
          </div>
          <Button className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold" onClick={() => { setIsSubmitted(false); setOperationKey(crypto.randomUUID()); setImages([]); setTitle(''); setDescription(''); }}>
            {t('btn.submit_another')}
          </Button>
        </motion.div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={t('report.title')} subtitle={t('report.subtitle')}>
      <div className="max-w-5xl mx-auto"><input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" aria-label="Adjuntar fotografías" onChange={e=>readPhotos(e.target.files)} />
        <div className="grid lg:grid-cols-3 gap-6">
<div className="lg:col-span-3 flex gap-3 items-center">{categoriesLoading?<p>Cargando categorías…</p>:!categories.length?<p>No hay categorías activas disponibles.</p>:null}<Button variant="outline" onClick={loadCategories} disabled={categoriesLoading}>Actualizar categorías</Button></div>
          {/* Main form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Category selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm"
            >
              <h3 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                <span>📁</span> {t('report.select_category')}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {categories.map((category, i) => (
                  <motion.button
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      'relative overflow-hidden rounded-2xl p-4 border-2 text-left transition-all',
                      selectedCategory === category.id
                        ? 'border-emerald-600 bg-emerald-50/50 shadow-sm'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100'
                    )}
                  >
                    <div className="relative z-10">
                      <div className="text-3xl mb-2">{category.icon}</div>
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
                        className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center shadow"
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
                <span>📍</span> {t('report.location')}
              </h3>

              <LocationPickerMap
                onLocationSelect={handleLocationPick}
                initialAddress={location}
              />

              <div>
                <Label htmlFor="location" className="text-slate-700 font-semibold mb-1.5 block text-xs uppercase tracking-wider">
                  {t('report.address')}
                </Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="h-11 rounded-xl bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-500"
                />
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
                <span>📝</span> {t('report.incident_details')}
              </h3>

              <div>
                <Label htmlFor="title" className="text-slate-700 font-semibold mb-1.5 block text-xs uppercase tracking-wider">
                  {t('report.field_title')}
                </Label>
                <Input
                  id="title"
                  placeholder={t('report.field_title_ph')}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white"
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
                  className="min-h-[110px] rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white"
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
                <span>📷</span> {t('report.photos')}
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
                    className="aspect-video rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-emerald-700"
                  >
                    <Camera className="w-6 h-6 text-emerald-600" />
                    <span className="text-xs font-semibold">{t('btn.add_photo')}</span>
                  </button>
                )}
              </div>
            </motion.div>

            {/* Submit button */}
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/20 rounded-xl gap-2 h-12 text-base"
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
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <span>👁️</span> {t('report.preview')}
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
                  {title.trim() || (selectedCategory ? `${categories.find(c=>c.id===selectedCategory)?.label || 'Incidencia'} en Cochabamba` : t('report.preview_title_ph'))}
                </p>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                  {description || t('report.preview_desc_ph')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Badge variant="outline" className="border-slate-300 text-slate-700 bg-slate-50 font-semibold">
                  {selectedCategory ? categories.find(c => c.id === selectedCategory)?.label : 'Categoría'}
                </Badge>
                <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold">
                  {priorities.find(p => p.id === selectedPriority)?.label}
                </Badge>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium text-slate-600">
                <p className="font-bold text-slate-900 mb-0.5">📍 Ubicación Marcada:</p>
                <p className="truncate">{location}</p>
              </div>
            </div>

            <Button onClick={findNearby} variant="outline">Consultar coincidencias a 30 m</Button>
            <p className="text-xs">{nearby.length} coincidencias consultadas. La administración decide duplicidad.</p>
            {nearby.map(i=><p key={i._id}>{i.title}</p>)}
            {/* Tips card */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 font-bold">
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
    </DashboardLayout>
  );
}
