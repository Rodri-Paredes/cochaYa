import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowDown,ArrowRight,ArrowUpRight,Camera,Check,ChevronRight,ClipboardCheck,LocateFixed,MapPin,Menu,ShieldCheck,X} from 'lucide-react';
import BrandLink from '../components/common/BrandLink';
import UrbanMapHero from '../components/landing/UrbanMapHero';
import {CategoryBadge,IncidentProgress} from '../components/common/IncidentMapVisuals';
import {useCategoryVisualVersion} from '../hooks/useCategoryVisuals';
import {categoryVisuals,getCategoryVisual,readCategoryCatalog} from '../lib/incidentMapVisuals';
import {COCHABAMBA_CENTER} from '../lib/cochabambaBounds';
import {getSession} from '../lib/api';
import type {PublicIncident} from '../lib/publicExplorer';
import {usePublicIncidents} from '../hooks/usePublicIncidents';
import '../styles/landing.css';

const guide=[
 {title:'Encuentra el punto.',detail:'Marca la ubicación del problema en el mapa de tu ciudad.',Icon:LocateFixed},
 {title:'Cuenta lo que viste.',detail:'Elige la categoría, describe el problema y adjunta fotografías.',Icon:Camera},
 {title:'No pierdas el hilo.',detail:'Consulta el estado y las actualizaciones desde tu cuenta.',Icon:ClipboardCheck},
];
export default function LandingPage(){
 const {items,loading,error,retry}=usePublicIncidents();const version=useCategoryVisualVersion();
 const [menuOpen,setMenuOpen]=useState(false),[categoryCode,setCategoryCode]=useState(''),[guideStep,setGuideStep]=useState(0),[selected,setSelected]=useState<PublicIncident>();
 const root=useRef<HTMLDivElement>(null),session=getSession();
 const reportPath=session?.role==='citizen'?'/report':session?.role==='admin'?'/admin':session?.role==='technician'?'/technician':'/login';
 const reportLabel=session&&session.role!=='citizen'?'Abrir mi panel':'Crear un reporte';
 const catalog=readCategoryCatalog();const categories=(version?catalog:Object.entries(categoryVisuals).map(([code,visual])=>({code,name:visual.name,active:true}))).filter(category=>category.active!==false);
 useEffect(()=>{
  if(!root.current||!('IntersectionObserver'in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const targets=[...root.current.querySelectorAll('[data-reveal]')];const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}},{threshold:.12});
  targets.forEach(target=>{target.classList.add('reveal-ready');observer.observe(target);});return()=>{observer.disconnect();targets.forEach(target=>target.classList.remove('reveal-ready'));};
 },[]);
 useEffect(()=>{if(!menuOpen)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMenuOpen(false);document.querySelector<HTMLButtonElement>('.landing-menu-toggle')?.focus();}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[menuOpen]);
 const showCategory=(code:string)=>{setCategoryCode(code);document.querySelector('#ciudad')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});};
 return <div className="landing-page landing-urban" ref={root}>
  <a className="landing-skip" href="#contenido">Saltar al contenido</a>
  <header className="landing-header"><nav className="landing-nav" aria-label="Navegación principal"><BrandLink light className="landing-brand"/><div className="landing-nav-links"><a href="#ciudad">La ciudad</a><a href="#recorrido">La experiencia</a><a href="#categorias">Categorías</a></div><div className="landing-nav-actions"><Link className="landing-login" to={session?'/profile':'/login'}>{session?'Mi cuenta':'Iniciar sesión'}</Link><Link className="landing-nav-cta" to={session?reportPath:'/register'}>{session?'Mi panel':'Crear cuenta'}<ArrowUpRight size={16}/></Link><button type="button" className="landing-menu-toggle" aria-label={menuOpen?'Cerrar navegación':'Abrir navegación'} aria-controls="landing-mobile-navigation" aria-expanded={menuOpen} onClick={()=>setMenuOpen(value=>!value)}>{menuOpen?<X size={21}/>:<Menu size={21}/>}</button></div></nav>{menuOpen&&<nav id="landing-mobile-navigation" className="landing-mobile-navigation" aria-label="Navegación móvil"><a href="#ciudad" onClick={()=>setMenuOpen(false)}>La ciudad</a><a href="#recorrido" onClick={()=>setMenuOpen(false)}>La experiencia</a><a href="#categorias" onClick={()=>setMenuOpen(false)}>Categorías</a><Link to={session?reportPath:'/register'}>{session?'Abrir mi panel':'Crear cuenta'}</Link></nav>}</header>
  <main id="contenido"><UrbanMapHero items={items} loading={loading} error={error} retry={retry} categories={categories} categoryCode={categoryCode} onCategoryChange={setCategoryCode} reportPath={reportPath} reportLabel={reportLabel} onSelectedChange={setSelected}/>
   <div className="urban-body">
    <section className="urban-guide" id="recorrido" aria-labelledby="experience-title" data-reveal>
     <div className="urban-guide-copy"><p className="urban-section-eyebrow">DEL MAPA A TU REPORTE</p><h2 id="experience-title">No es solo<br/>un punto.</h2><p>Es el lugar por donde pasas cada día.<br/>Así puedes contar lo que necesita atención.</p><div className="urban-guide-tabs" role="tablist" aria-label="Explorar el proceso de reporte">{guide.map(({title,detail,Icon},index)=><button id={`guide-tab-${index}`} role="tab" type="button" key={title} aria-selected={guideStep===index} aria-controls="urban-guide-panel" tabIndex={guideStep===index?0:-1} onKeyDown={event=>{if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?2:(guideStep+(['ArrowLeft','ArrowUp'].includes(event.key)?2:1))%3;setGuideStep(next);document.querySelector<HTMLButtonElement>(`#guide-tab-${next}`)?.focus();}}} onClick={()=>setGuideStep(index)}><Icon size={20}/><span><strong>{title}</strong>{guideStep===index&&<small>{detail}</small>}</span><ChevronRight size={17}/></button>)}</div></div>
     <div className="urban-guide-panel" id="urban-guide-panel" role="tabpanel" aria-labelledby={`guide-tab-${guideStep}`}><div className="urban-panel-top"><span>VISTA GUIADA</span><span>0{guideStep+1} / 03</span></div><div className="urban-guide-screen" key={guideStep}>
      {guideStep===0?<><div className="urban-mini-grid"><div className="urban-mini-crosshair"/><MapPin size={43}/><span>UBICACIÓN DEL EJEMPLO</span></div><div className="urban-preview-location"><LocateFixed size={18}/><div><strong>Un lugar. Un reporte.</strong><span>{(selected?.latitude??COCHABAMBA_CENTER[0]).toFixed(5)}, {(selected?.longitude??COCHABAMBA_CENTER[1]).toFixed(5)}</span></div><Check size={18}/></div><p>En el formulario podrás mover el punto y confirmar la ubicación exacta.</p></>:guideStep===1?<><div className="urban-preview-form"><span className="urban-preview-label">CATEGORÍA</span><CategoryBadge category={selected?.category||'water'} name={selected?.categoryName}/><span className="urban-preview-label">QUÉ OCURRE</span><strong>{selected?.title||'[DEMO] Describe el problema que observaste'}</strong><div className="urban-photo-placeholder"><Camera size={28}/><span>Adjunta de 1 a 3 fotografías</span></div></div><p>La categoría, la descripción y las fotos ayudan a entender lo que está pasando.</p></>:<><span className="urban-preview-label">AVANCE DEL EJEMPLO</span><h3>{selected?.title||'Un reporte con su propio historial'}</h3><IncidentProgress status={selected?.status||'pending'}/><div className="urban-preview-account"><ShieldCheck size={18}/><span>El historial completo se consulta desde tu cuenta.</span></div></>}
     </div><div className="urban-guide-pagination"><span>Ejemplo de demostración</span><button type="button" onClick={()=>setGuideStep(step=>(step+1)%3)} aria-label="Ver siguiente paso del recorrido"><ArrowRight size={18}/></button></div></div>
    </section>
    <section className="urban-categories" id="categorias" aria-labelledby="category-title" data-reveal><div className="urban-section-heading"><div><p className="urban-section-eyebrow">CADA PROBLEMA TIENE SU SEÑAL</p><h2 id="category-title">Aprende a reconocerlos.</h2></div><p>Icono y color para identificar la categoría.<br/>Una insignia aparte muestra el estado.</p></div><div className="urban-category-grid">{categories.map(category=><button type="button" key={category.code} onClick={()=>showCategory(category.code)} aria-label={`Ver ${getCategoryVisual(category.code,category.name).name} en el mapa`}><CategoryBadge category={category.code} name={category.name} iconOnly/><strong>{getCategoryVisual(category.code,category.name).name}</strong><ArrowUpRight size={18}/></button>)}</div></section>
    <section className="urban-closing" data-reveal><div><p className="urban-section-eyebrow">EMPIEZA POR LO QUE VES</p><h2>Tu barrio también<br/>tiene algo que decir.</h2><Link className="urban-primary" to={reportPath}>{reportLabel}<ArrowUpRight size={18}/></Link></div><div className="urban-questions"><details><summary>¿Qué necesito para reportar?</summary><p>Una cuenta, un título y una descripción de al menos diez caracteres, la categoría, una ubicación dentro de la cobertura de demostración y de una a tres fotos.</p></details><details><summary>¿El mapa muestra información personal?</summary><p>El mapa público solo presenta casos sintéticos de demostración. No muestra nombres de personas, fotografías ni historiales privados.</p></details><details><summary>¿Este es un servicio municipal?</summary><p>cochaYa! es un proyecto académico. No reemplaza los canales oficiales del Gobierno Municipal de Cochabamba.</p></details></div></section>
   </div>
  </main><footer className="landing-footer"><BrandLink light/><span>Cochabamba, Bolivia</span><p>Proyecto de grado · Demostración académica</p><a href="#ciudad" aria-label="Volver al inicio"><ArrowDown size={16}/></a></footer>
 </div>;
}
