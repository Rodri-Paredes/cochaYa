import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Building2, Droplets, Lightbulb, MapPin, Trees, Trash2, Wrench } from 'lucide-react';
import PublicDemoMap from '../components/common/PublicDemoMap';
import '../styles/landing.css';

const categories = [
  { name: 'Baches y calzadas', Icon: Wrench },
  { name: 'Alumbrado público', Icon: Lightbulb },
  { name: 'Áreas verdes', Icon: Trees },
  { name: 'Basura y limpieza', Icon: Trash2 },
  { name: 'Agua', Icon: Droplets },
  { name: 'Infraestructura', Icon: Building2 },
];

const process = [
  { number: '01', title: 'Ubica el problema', description: 'Elige el punto en el mapa y cuenta qué ocurre.' },
  { number: '02', title: 'Envía el reporte', description: 'Añade una fotografía para describir mejor el lugar.' },
  { number: '03', title: 'Consulta el avance', description: 'Revisa los cambios de estado desde tu cuenta.' },
];

export default function LandingPage() {
  return (
    <div className="landing-page">
      <a className="landing-skip" href="#contenido">Saltar al contenido</a>

      <header className="landing-header">
        <nav className="landing-nav" aria-label="Navegación principal">
          <Link className="landing-brand" to="/" aria-label="cochaYa!, inicio">
            <span className="landing-brand-mark"><MapPin size={19} strokeWidth={2.2} /></span>
            <span>cochaYa<span>!</span></span>
          </Link>

          <div className="landing-nav-links">
            <a href="#mapa">Mapa</a>
            <a href="#categorias">Qué reportar</a>
            <a href="#proceso">Cómo funciona</a>
          </div>

          <div className="landing-nav-actions">
            <Link className="landing-login" to="/login">Iniciar sesión</Link>
            <Link className="landing-nav-cta" to="/register">Crear cuenta <ArrowUpRight size={16} /></Link>
          </div>
        </nav>
      </header>

      <main id="contenido">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-intro">
            <p className="landing-place"><span /> Cochabamba, Bolivia</p>
            <h1 id="landing-title">Cuidemos lo que compartimos.</h1>
            <p className="landing-lede">¿Viste un bache, una luminaria apagada o un espacio descuidado? Repórtalo con su ubicación y consulta cómo avanza.</p>
            <div className="landing-actions">
              <Link className="landing-primary" to="/login">Reportar un problema <ArrowRight size={18} /></Link>
              <a className="landing-secondary" href="#mapa">Explorar el mapa <MapPin size={17} /></a>
            </div>
            <p className="landing-disclosure">Proyecto académico con datos de demostración. No es un servicio oficial del municipio.</p>
          </div>

          <div className="landing-map-column">
            <div className="landing-map-heading">
              <div>
                <p className="landing-map-title">Incidencias en Cochabamba</p>
                <p className="landing-map-caption">Casos de demostración en el área urbana</p>
              </div>
              <span className="landing-map-live"><span /> Mapa público</span>
            </div>
            <PublicDemoMap />
          </div>
        </section>

        <section id="categorias" className="landing-categories" aria-labelledby="categories-title">
          <div className="landing-section-intro">
            <p className="landing-section-kicker">Espacio público</p>
            <h2 id="categories-title">Problemas cotidianos, bien ubicados.</h2>
            <p>Un reporte claro ayuda a identificar dónde hace falta atender.</p>
          </div>
          <ul className="landing-category-list">
            {categories.map(({ name, Icon }) => (
              <li key={name}><Icon size={19} strokeWidth={1.8} /><span>{name}</span></li>
            ))}
          </ul>
        </section>

        <section id="proceso" className="landing-process" aria-labelledby="process-title">
          <div className="landing-section-intro">
            <p className="landing-section-kicker">De la observación a la respuesta</p>
            <h2 id="process-title">Tres pasos para dejar constancia.</h2>
          </div>
          <ol className="landing-process-list">
            {process.map(({ number, title, description }) => (
              <li key={number}>
                <span className="landing-step-number">{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-account" aria-label="Crear una cuenta">
          <div><h2>Empieza con tu zona.</h2><p>Crea una cuenta para registrar y consultar tus reportes.</p></div>
          <Link to="/register">Crear cuenta <ArrowUpRight size={17} /></Link>
        </section>
      </main>

      <footer id="acerca" className="landing-footer">
        <Link className="landing-brand landing-footer-brand" to="/">
          <span className="landing-brand-mark"><MapPin size={18} strokeWidth={2.2} /></span>
          <span>cochaYa<span>!</span></span>
        </Link>
        <p>Proyecto de grado para apoyar el reporte y consulta del mantenimiento de espacios públicos en Cochabamba. No representa un canal oficial del Gobierno Municipal.</p>
        <span className="landing-footer-place">Cochabamba · Bolivia</span>
      </footer>
    </div>
  );
}
