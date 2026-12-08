import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import PublicDemoMap from '../components/common/PublicDemoMap';
import '../styles/landing.css';

export default function PublicMapPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="landing-page public-map-page">
      <header className="landing-header">
        <nav className="landing-nav public-map-nav" aria-label="Navegación del mapa">
          <Link className="landing-brand" to="/" aria-label="cochaYa!, volver a la portada">
            <span className="landing-brand-mark"><MapPin size={19} strokeWidth={2.2} /></span>
            <span>cochaYa<span>!</span></span>
          </Link>
          <Link className="public-map-back" to="/"><ArrowLeft size={16} />Volver a portada</Link>
        </nav>
      </header>

      <main className="public-map-main">
        <div className="public-map-intro">
          <div>
            <p className="landing-place"><span /> Cochabamba, Bolivia</p>
            <h1>Explora los reportes en el mapa</h1>
            <p>Acerca, desplaza y selecciona un punto para consultar los datos de demostración.</p>
          </div>
        </div>

        <section className="public-map-panel" aria-label="Mapa público de incidencias">
          <div className="public-map-panel-heading">
            <div><strong>Área urbana de Cochabamba</strong><span>Selecciona un marcador para ver su información.</span></div>
            <span className="landing-map-live"><span />Mapa público</span>
          </div>
          <PublicDemoMap scrollWheelZoom />
        </section>

        <p className="public-map-footnote">Los puntos y estados son datos académicos de demostración. La cobertura del mapa no representa el límite oficial del municipio.</p>
      </main>
    </div>
  );
}
