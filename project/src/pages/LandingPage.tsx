import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Building2, Camera, ChevronRight, CircleHelp, ClipboardCheck, Droplets, FileText, Lightbulb, MapPin, RefreshCw, Trees, Trash2, Wrench } from 'lucide-react';
import PublicDemoMap from '../components/common/PublicDemoMap';
import { getSession } from '../lib/api';
import { publicCategoryName, type PublicIncident } from '../lib/publicExplorer';
import { usePublicIncidents } from '../hooks/usePublicIncidents';
import '../styles/landing.css';

const categories = [
  { name: 'Baches y calzadas', description: 'Huecos, hundimientos y daño en la calzada.', Icon: Wrench },
  { name: 'Alumbrado público', description: 'Luminarias apagadas o con funcionamiento irregular.', Icon: Lightbulb },
  { name: 'Áreas verdes', description: 'Deterioro en parques, plazas, jardines y áreas comunes.', Icon: Trees },
  { name: 'Basura y limpieza', description: 'Acumulación de residuos en calles y espacios públicos.', Icon: Trash2 },
  { name: 'Agua', description: 'Fugas visibles u otros problemas de agua en espacios públicos.', Icon: Droplets },
  { name: 'Infraestructura', description: 'Daño en mobiliario y otros elementos de uso público.', Icon: Building2 },
];

const requirements = [
  { title: 'Título', detail: 'Obligatorio · de 10 a 120 caracteres', Icon: FileText },
  { title: 'Descripción', detail: 'Obligatoria · de 10 a 1.000 caracteres', Icon: CircleHelp },
  { title: 'Fotografías', detail: 'De 1 a 3 · PNG, JPEG o WebP · se ajustan automáticamente', Icon: Camera },
  { title: 'Ubicación', detail: 'Punto confirmado dentro del área urbana de demostración', Icon: MapPin },
];

const statusFlow = [
  { key: 'pending', title: 'Recibido', detail: 'El reporte quedó registrado y espera gestión.' },
  { key: 'in_progress', title: 'En proceso', detail: 'Un técnico inició la atención del reporte.' },
  { key: 'resolved', title: 'Finalizado por técnico', detail: 'El trabajo fue registrado y espera validación administrativa.' },
  { key: 'closed', title: 'Cierre validado', detail: 'Administración revisó y confirmó el cierre.' },
];

const statusLabels: Record<string, string> = {
  pending: 'Recibido',
  in_progress: 'En proceso',
  resolved: 'Finalizado por técnico',
  closed: 'Cierre validado',
  rejected: 'Rechazado',
  duplicate: 'Duplicado',
};

function statusClass(status: string) {
  return status.replace(/[^a-z_]/g, '');
}

function RecentReport({ item }: { item: PublicIncident }) {
  return <li className="home-report-row">
    <span className={`home-report-marker is-${statusClass(item.status)}`} aria-hidden="true" />
    <span className="home-report-copy">
      <strong>{item.title}</strong>
      <span>{publicCategoryName(item)}</span>
    </span>
    <span className={`home-report-status is-${statusClass(item.status)}`}>{statusLabels[item.status] || item.status.replace(/_/g, ' ')}</span>
  </li>;
}

export default function LandingPage() {
  const { items, loading, error, retry } = usePublicIncidents();
  const session = getSession();
  const reportPath = session?.role === 'citizen' ? '/report' : session?.role === 'admin' ? '/admin' : session?.role === 'technician' ? '/technician' : '/login';
  const reportLabel = session?.role === 'citizen' ? 'Crear un reporte' : session ? 'Abrir mi panel' : 'Crear un reporte';

  return <div className="landing-page">
    <a className="landing-skip" href="#contenido">Saltar al contenido</a>

    <header className="landing-header">
      <nav className="landing-nav" aria-label="Navegación principal">
        <Link className="landing-brand" to="/" aria-label="cochaYa!, inicio">
          <span className="landing-brand-mark"><MapPin size={19} strokeWidth={2.2} /></span>
          <span>cochaYa<span>!</span></span>
        </Link>

        <div className="landing-nav-links">
          <Link to="/mapa">Reportes públicos</Link>
          <a href="#categorias">Categorías</a>
          <a href="#estados">Estados</a>
        </div>

        <div className="landing-nav-actions">
          <Link className="landing-login" to={session ? '/profile' : '/login'}>{session ? 'Mi cuenta' : 'Iniciar sesión'}</Link>
          <Link className="landing-nav-cta" to={session ? reportPath : '/register'}>{session?.role === 'citizen' ? 'Nuevo reporte' : session ? 'Abrir mi panel' : 'Crear cuenta'} <ArrowUpRight size={16} /></Link>
        </div>
      </nav>
    </header>

    <main id="contenido" className="landing-main">
      <section className="home-hero" aria-labelledby="landing-title">
        <div className="home-intro">
          <p className="home-location"><MapPin size={16} aria-hidden="true" /> Cochabamba, Bolivia</p>
          <h1 id="landing-title">Reportes de espacios públicos</h1>
          <p className="home-lede">cochaYa! permite registrar problemas de calles, alumbrado, áreas verdes y otros espacios de uso público. Cada reporte señala un lugar, describe lo ocurrido y adjunta fotografías; luego puedes consultar los cambios desde tu cuenta.</p>
          <div className="home-actions">
            <Link className="home-action-primary" to={reportPath}>{reportLabel}<ArrowRight size={17} /></Link>
            <Link className="home-action-secondary" to="/mapa">Consultar reportes <MapPin size={16} /></Link>
          </div>
          <p className="home-academic-note">Proyecto de grado con datos sintéticos. No es un canal oficial del Gobierno Municipal de Cochabamba.</p>
          <ul className="home-feature-list" aria-label="Funciones de cochaYa!">
            <li><FileText size={17} /><span><strong>Registrar</strong> un problema con ubicación y evidencia.</span></li>
            <li><MapPin size={17} /><span><strong>Consultar</strong> reportes de demostración en el mapa.</span></li>
            <li><ClipboardCheck size={17} /><span><strong>Revisar</strong> el estado y el Historial de tus reportes.</span></li>
          </ul>
        </div>

        <section className="home-observatory" aria-labelledby="home-map-title">
          <div className="home-observatory-heading">
            <div>
              <h2 id="home-map-title">Mapa y reportes de demostración</h2>
              <p>Ejemplos públicos para mostrar cómo se consulta la información.</p>
            </div>
            <Link className="home-open-map" to="/mapa" aria-label="Abrir explorador de reportes"><ArrowUpRight size={18} /></Link>
          </div>

          <div className="home-map-frame">
            <PublicDemoMap items={items} loading={loading} error={error} />
            <span className="home-map-area"><MapPin size={12} /> Cobertura urbana de demostración</span>
          </div>

          <div className="home-reports-heading">
            <h3>Registros de ejemplo</h3>
            <span>{loading ? 'Cargando…' : error ? 'No disponibles' : `${items.length} en el mapa`}</span>
          </div>

          {loading && <div className="home-feed-state" role="status"><span className="home-feed-spinner" />Cargando reportes…</div>}
          {!loading && error && <div className="home-feed-error" role="alert"><p>No se pudo cargar el mapa de reportes.</p><button className="home-retry" type="button" onClick={retry}><RefreshCw size={14} /> Reintentar</button></div>}
          {!loading && !error && items.length === 0 && <p className="home-feed-empty">Aún no hay ejemplos disponibles.</p>}
          {!loading && !error && items.length > 0 && <ul className="home-report-list">{items.map((item) => <RecentReport key={item.id} item={item} />)}</ul>}

          <Link className="home-all-reports" to="/mapa">Abrir el mapa con búsqueda y filtros <ChevronRight size={16} /></Link>
        </section>
      </section>

      <section id="categorias" className="landing-section landing-categories" aria-labelledby="categories-title">
        <div className="landing-section-intro">
          <h2 id="categories-title">Qué problemas puedes reportar</h2>
          <p>Elige la categoría que describa mejor el problema que observaste.</p>
        </div>
        <ul className="landing-category-list">
          {categories.map(({ name, description, Icon }) => <li key={name}>
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
            <div><h3>{name}</h3><p>{description}</p></div>
          </li>)}
        </ul>
      </section>

      <section id="requisitos" className="landing-section landing-requirements" aria-labelledby="requirements-title">
        <div className="landing-section-intro">
          <h2 id="requirements-title">Antes de enviar el reporte</h2>
          <p>Ten a mano estos datos para completar el formulario sin interrupciones.</p>
        </div>
        <ul className="home-requirement-list">
          {requirements.map(({ title, detail, Icon }) => <li key={title}>
            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
            <strong>{title}</strong>
            <span>{detail}</span>
          </li>)}
        </ul>
      </section>

      <section id="estados" className="landing-section landing-statuses" aria-labelledby="statuses-title">
        <div className="landing-section-intro">
          <h2 id="statuses-title">Qué significa cada estado</h2>
          <p>Consulta el avance de tus casos en “Mis reportes”. Los cambios aparecen también en su Historial.</p>
        </div>
        <ol className="home-status-flow">
          {statusFlow.map(({ key, title, detail }) => <li key={key}>
            <span className={`home-status-marker is-${statusClass(key)}`} aria-hidden="true" />
            <div><h3>{title}</h3><p>{detail}</p></div>
          </li>)}
        </ol>
        <p className="home-status-exceptions"><strong>Rechazado o duplicado:</strong> si el caso recibe uno de estos estados, revisa en el Historial el motivo o el reporte relacionado.</p>
      </section>

      <section className="home-how-to" aria-label="Pasos para crear un reporte">
        <p><strong>1. Ubica</strong> el lugar en el mapa.</p>
        <p><strong>2. Describe</strong> el problema y adjunta de 1 a 3 fotografías.</p>
        <p><strong>3. Consulta</strong> el estado desde tu cuenta.</p>
        <Link to={reportPath}>Empezar un reporte <ArrowRight size={15} /></Link>
      </section>
    </main>

    <footer id="acerca" className="landing-footer">
      <Link className="landing-brand landing-footer-brand" to="/">
        <span className="landing-brand-mark"><MapPin size={17} strokeWidth={2.2} /></span>
        <span>cochaYa<span>!</span></span>
      </Link>
      <p>Proyecto de grado para registrar y consultar reportes sobre espacios públicos en Cochabamba. No representa un canal oficial del Gobierno Municipal.</p>
      <span className="landing-footer-place">Cochabamba, Bolivia</span>
    </footer>
  </div>;
}
