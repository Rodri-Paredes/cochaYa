import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowDown, ArrowRight, ArrowUpRight, Camera, Check, ClipboardCheck, LocateFixed, MapPin, Menu, RefreshCw, ShieldCheck, X} from 'lucide-react';
import PublicDemoMap from '../components/common/PublicDemoMap';
import {CategoryBadge, StatusBadge} from '../components/common/IncidentMapVisuals';
import {useCategoryVisualVersion} from '../hooks/useCategoryVisuals';
import {categoryVisuals, getCategoryVisual, readCategoryCatalog} from '../lib/incidentMapVisuals';
import {getSession} from '../lib/api';
import {usePublicIncidents} from '../hooks/usePublicIncidents';
import '../styles/landing.css';

const categoryDescriptions: Record<string,string> = {
  potholes:'Baches, hundimientos y daños en la calzada.', street_lights:'Luminarias apagadas o que funcionan de forma irregular.',
  green_areas:'Parques, plazas y espacios verdes descuidados.', garbage:'Residuos acumulados y espacios que necesitan limpieza.',
  water:'Fugas visibles y problemas de agua en espacios públicos.', infrastructure:'Mobiliario urbano y elementos de uso público dañados.',
};
const steps = [
  {title:'Ubica lo que pasa.',detail:'Señala el punto en el mapa y elige la categoría del problema.',Icon:LocateFixed},
  {title:'Muéstralo con claridad.',detail:'Describe lo que observaste y adjunta de una a tres fotografías.',Icon:Camera},
  {title:'Sigue su atención.',detail:'Consulta el avance, las actualizaciones y el historial desde tu cuenta.',Icon:ClipboardCheck},
];
const states = [
  {key:'pending',label:'Recibido',detail:'Tu reporte quedó registrado.'},
  {key:'in_progress',label:'En proceso',detail:'El equipo técnico está atendiendo el caso.'},
  {key:'resolved',label:'Finalizado por técnico',detail:'El trabajo terminó y espera revisión.'},
  {key:'closed',label:'Cierre validado',detail:'Administración confirmó el cierre.'},
];
export default function LandingPage() {
  const {items,loading,error,retry}=usePublicIncidents();
  const version=useCategoryVisualVersion();
  const session=getSession(), root=useRef<HTMLDivElement>(null);
  const [menuOpen,setMenuOpen]=useState(false);
  const reportPath=session?.role==='citizen'?'/report':session?.role==='admin'?'/admin':session?.role==='technician'?'/technician':'/login';
  const reportLabel=session&&session.role!=='citizen'?'Abrir mi panel':'Reportar un problema';
  const catalog=readCategoryCatalog();
  const categories=(version ? catalog : Object.entries(categoryVisuals).map(([code,visual])=>({code,name:visual.name,active:true}))).filter(item=>item.active!==false);
  useEffect(()=>{
    if(!root.current || typeof IntersectionObserver==='undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const elements=[...root.current.querySelectorAll('[data-reveal]')];
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}}),{threshold:.1});
    elements.forEach(element=>{element.classList.add('reveal-ready');observer.observe(element);});
    return()=>{observer.disconnect();elements.forEach(element=>element.classList.remove('reveal-ready'));};
  },[]);
  useEffect(()=>{if(!menuOpen)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMenuOpen(false);document.querySelector<HTMLButtonElement>('.landing-menu-toggle')?.focus();}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[menuOpen]);
  return <div className="landing-page" ref={root}>
    <a className="landing-skip" href="#contenido">Saltar al contenido</a>
    <header className="landing-header"><nav className="landing-nav" aria-label="Navegación principal">
      <Link className="landing-brand" to="/" aria-label="cochaYa!, inicio"><span className="landing-brand-mark"><MapPin size={21}/></span><span>cochaYa<span>!</span></span></Link>
      <div className="landing-nav-links"><a href="#como-funciona">Cómo funciona</a><a href="#categorias">Qué puedes reportar</a><Link to="/mapa">Explorar el mapa</Link></div>
      <div className="landing-nav-actions"><Link className="landing-login" to={session?'/profile':'/login'}>{session?'Mi cuenta':'Iniciar sesión'}</Link><Link className="landing-nav-cta" to={session?reportPath:'/register'}>{session?'Abrir mi panel':'Crear cuenta'}<ArrowUpRight size={16}/></Link><button type="button" className="landing-menu-toggle" aria-label={menuOpen?'Cerrar navegación':'Abrir navegación'} aria-expanded={menuOpen} aria-controls="landing-mobile-navigation" onClick={()=>setMenuOpen(value=>!value)}>{menuOpen?<X size={22}/>:<Menu size={22}/>}</button></div>
    </nav>{menuOpen&&<nav id="landing-mobile-navigation" className="landing-mobile-navigation" aria-label="Navegación móvil"><a href="#como-funciona" onClick={()=>setMenuOpen(false)}>Cómo funciona</a><a href="#categorias" onClick={()=>setMenuOpen(false)}>Qué puedes reportar</a><Link to="/mapa">Explorar el mapa</Link><Link to={session?reportPath:'/register'}>{session?'Abrir mi panel':'Crear una cuenta'}</Link></nav>}</header>
    <main id="contenido" className="landing-main">
      <section className="home-hero" aria-labelledby="landing-title">
        <div className="home-intro"><p className="home-location"><span/>COCHABAMBA, BOLIVIA</p><h1 id="landing-title">Tu barrio,<br/><span>en el mapa.</span></h1><p className="home-lede">Un bache. Una fuga. Una luminaria apagada.<br className="home-desktop-break"/> Lo que ves en tu zona, repórtalo en cochaYa!</p><p className="home-supporting-copy">Ubica el problema, comparte una foto y consulta cómo avanza su atención. Todo desde un mismo lugar.</p><div className="home-actions"><Link className="home-action-primary" to={reportPath}>{reportLabel}<ArrowUpRight size={18}/></Link><Link className="home-action-secondary" to="/mapa">Explorar el mapa<ArrowRight size={18}/></Link></div><div className="home-service-notes"><span><MapPin size={15}/>Ubicación precisa</span><span><Camera size={15}/>Evidencia visual</span><span><ClipboardCheck size={15}/>Seguimiento</span></div><div className="home-academic-note"><ShieldCheck size={16}/><p>Prototipo académico con datos de demostración.<br/>No es un canal oficial del Gobierno Municipal.</p></div><a className="home-scroll-cue" href="#como-funciona"><ArrowDown size={15}/>Conoce cómo funciona</a></div>
        <section className="home-observatory" aria-labelledby="home-map-title"><div className="home-observatory-heading"><div><p className="home-map-eyebrow">UNA CIUDAD, MUCHOS DETALLES</p><h2 id="home-map-title">Cochabamba, de cerca.</h2></div><span className="home-demo-label">Mapa de demostración</span></div><div className="home-map-frame"><PublicDemoMap items={items} loading={loading} error={error}/></div><div className="home-reports-heading"><h3>Así se ve un reporte</h3><span>{loading?'Consultando…':error?'Sin conexión':`${items.length} ejemplos públicos`}</span></div>{loading&&<p className="home-feed-state" role="status">Cargando ejemplos…</p>}{!loading&&error&&<div className="home-feed-error" role="alert"><p>No se pudieron cargar los ejemplos.</p><button className="home-retry" type="button" onClick={retry}><RefreshCw size={15}/>Reintentar</button></div>}{!loading&&!error&&!items.length&&<p className="home-feed-state">Aún no hay ejemplos disponibles.</p>}{!loading&&!error&&!!items.length&&<ul className="home-report-list">{items.slice(0,2).map(item=><li key={item.id} className="home-report-row"><CategoryBadge category={item.category} name={item.categoryName} iconOnly/><div className="home-report-copy"><strong>{item.title}</strong><CategoryBadge category={item.category} name={item.categoryName}/></div><StatusBadge status={item.status}/></li>)}</ul>}<Link className="home-all-reports" to="/mapa">Ver todos los reportes de demostración<ArrowUpRight size={16}/></Link></section>
      </section>
      <section className="home-how-section" id="como-funciona" aria-labelledby="how-title" data-reveal><div className="landing-section-intro"><p className="landing-kicker">DE LO QUE VES A LO QUE REPORTAS</p><h2 id="how-title">Haz visible el problema.</h2><p>No necesitas saber de trámites. Empieza por lo que observaste.</p></div><ol className="home-steps">{steps.map(({title,detail,Icon},index)=><li key={title}><div className="home-step-top"><span>0{index+1}</span><Icon size={27} strokeWidth={1.5}/></div><h3>{title}</h3><p>{detail}</p>{index<2&&<ArrowRight className="home-step-arrow" size={20}/>}</li>)}</ol></section>
      <section className="landing-categories" id="categorias" aria-labelledby="categories-title" data-reveal><div className="landing-section-intro"><p className="landing-kicker">EL ESPACIO QUE COMPARTIMOS</p><h2 id="categories-title">¿Qué pasa en tu zona?</h2><p>Encuentra la categoría que mejor describa el problema.</p></div><ul className="landing-category-list">{categories.map(category=>{const visual=getCategoryVisual(category.code,category.name);return <li key={category.code}><CategoryBadge category={category.code} name={category.name} iconOnly/><div><h3>{visual.name}</h3><p>{categoryDescriptions[category.code]||'Describe el problema y señala dónde ocurre.'}</p></div><Check size={16} className="home-category-check"/></li>;})}</ul>{!categories.length&&<p className="home-feed-state">No hay categorías disponibles por ahora.</p>}</section>
      <section className="landing-statuses" id="estados" aria-labelledby="statuses-title" data-reveal><div className="landing-section-intro"><p className="landing-kicker">CADA PASO, A LA VISTA</p><h2 id="statuses-title">Reportar es solo el comienzo.</h2><p>Consulta la situación de tu caso y el historial de sus actualizaciones.</p></div><ol className="home-status-flow">{states.map((state,index)=><li key={state.key}><div className="home-state-step"><span>{index+1}</span>{index<states.length-1&&<i/>}</div><StatusBadge status={state.key}/><p>{state.detail}</p></li>)}</ol><p className="home-status-exceptions">Si un reporte se rechaza o se identifica como duplicado, el motivo se muestra en su historial.</p></section>
      <section className="home-practical" aria-labelledby="practical-title" data-reveal><div><p className="landing-kicker">ANTES DE EMPEZAR</p><h2 id="practical-title">Un reporte claro<br/>hace la diferencia.</h2><p>Necesitarás una cuenta, una ubicación dentro de la cobertura de demostración y de una a tres fotografías del problema.</p><Link to={reportPath}>Empezar un reporte<ArrowUpRight size={17}/></Link></div><div className="home-questions"><details><summary>¿Qué información debo incluir?</summary><p>Un título de 10 a 120 caracteres, una descripción de 10 a 1.000, la categoría, el punto en el mapa y de una a tres fotografías.</p></details><details><summary>¿Mis datos personales aparecen en el mapa?</summary><p>El mapa público muestra únicamente reportes sintéticos de demostración. No publica nombres, fotografías ni el historial privado de una persona.</p></details><details><summary>¿Puedo usarlo como canal municipal?</summary><p>cochaYa! es un proyecto de grado. Esta demostración no reemplaza los canales oficiales del Gobierno Municipal de Cochabamba.</p></details></div></section>
    </main><footer className="landing-footer"><Link className="landing-brand" to="/"><span className="landing-brand-mark"><MapPin size={19}/></span><span>cochaYa<span>!</span></span></Link><p>Un proyecto para mirar la ciudad con más atención.</p><span>Cochabamba, Bolivia · Proyecto de grado</span></footer>
  </div>;
}
