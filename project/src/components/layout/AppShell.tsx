import { useEffect, useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, ClipboardList, LogOut, MapPin, Menu, UserRound, Wrench, X, LayoutDashboard, PlusCircle, BarChart3, Building2, Users, Tags } from 'lucide-react';
import { getSession, logout } from '../../lib/api';
import '../../styles/app-theme.css';

export default function AppShell({children}: {children: ReactNode}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);
  const user = getSession();
  const role = user?.role || 'citizen';
  const roleName = role === 'admin' ? 'Administración' : role === 'technician' ? 'Equipo técnico' : 'Espacio ciudadano';
  const home = role === 'admin' ? '/admin' : role === 'technician' ? '/technician' : '/dashboard';
  const RoleIcon = role === 'technician' ? Wrench : role === 'admin' ? Building2 : MapPin;
  const links = role === 'admin' ? [{to:'/admin',label:'Administración',Icon:LayoutDashboard},{to:'/catalogs/users',label:'Usuarios',Icon:Users},{to:'/catalogs/categories',label:'Categorías',Icon:Tags},{to:'/catalogs/teams',label:'Cuadrillas',Icon:Building2},{to:'/analytics',label:'Indicadores',Icon:BarChart3}] : role === 'technician' ? [{to:'/technician',label:'Mis tareas',Icon:ClipboardList}] : [{to:'/dashboard',label:'Mi panel',Icon:LayoutDashboard},{to:'/report',label:'Registrar incidencia',Icon:PlusCircle},{to:'/my-reports',label:'Mis reportes',Icon:ClipboardList}];
  return <div className="app-shell">
    <header className="app-mobile-header"><button aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-controls="app-main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><span>cochaYa!</span><span className="app-mobile-role">{roleName}</span></header>
    {open && <button className="app-backdrop" aria-label="Cerrar navegación" onClick={() => setOpen(false)} />}
    <aside className={`app-sidebar ${open ? 'is-open' : ''}`}>
      <NavLink to={home} className="app-brand" onClick={() => setOpen(false)}><span className="app-brand-mark"><MapPin size={23} /></span>cochaYa!</NavLink>
      <div className="app-workspace"><RoleIcon size={17} /><div><strong>{roleName}</strong><span>Mantenimiento urbano</span></div></div>
      <nav id="app-main-navigation" aria-label="Navegación principal">{[...links,{to:'/notifications',label:'Avisos',Icon:Bell},{to:'/profile',label:'Mi perfil',Icon:UserRound}].map(({to,label,Icon}) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({isActive}) => `app-nav-link ${isActive ? 'is-active' : ''}`}><Icon size={19} />{label}</NavLink>)}</nav>
      <div className="app-sidebar-bottom"><div className="app-city"><MapPin size={16}/><span>Cochabamba<small>Área urbana de cobertura</small></span></div><div className="app-account"><span className="app-avatar">{user?.name?.slice(0,1) || 'U'}</span><div><strong>{user?.name || 'Usuario'}</strong><small>{roleName}</small></div></div><button className="app-logout" onClick={() => logout().catch(e => setError(e.message))}><LogOut size={17}/>Cerrar sesión</button>{error && <p role="alert">{error}</p>}</div>
    </aside>
    <main className="app-main">{children}</main>
  </div>;
}
