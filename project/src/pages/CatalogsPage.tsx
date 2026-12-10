import {useCallback, useEffect, useRef, useState, type FormEvent} from 'react';
import {NavLink, useLocation} from 'react-router-dom';
import {Check, ChevronLeft, ChevronRight, Eye, EyeOff, KeyRound, LoaderCircle, Pencil, Plus, RefreshCw, Search, ShieldCheck, Tags, Trash2, Users, UsersRound, X} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import {api, getSession} from '../lib/api';
import {Button} from '../components/ui/button';
import {Input} from '../components/ui/input';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from '../components/ui/dialog';
import {categoryIconOptions,categoryColorOptions,configureCategoryVisuals,getCategoryVisual,markerHtml} from '../lib/incidentMapVisuals';
import {CategoryBadge,MapSymbol} from '../components/common/IncidentMapVisuals';
import '../styles/catalogs.css';

type User = {_id: string; name: string; email: string; role: string; active: boolean; __v: number};
type Category = {_id: string; code: string; name: string; icon?: string; color?: string; active: boolean; __v: number};
type Team = {_id: string; name: string; active: boolean; members: User[]; leader?: User; __v: number};
type Section = 'users' | 'categories' | 'teams';
const roleNames: Record<string, string> = {citizen: 'Ciudadano', technician: 'Técnico', admin: 'Administrador'};
const roleHints: Record<string, string> = {citizen: 'Registra y consulta sus reportes.', technician: 'Atiende las tareas que tiene asignadas.', admin: 'Gestiona casos, cuentas y equipos.'};
const sections = [{key:'users', label:'Usuarios', Icon:Users}, {key:'categories', label:'Categorías', Icon:Tags}, {key:'teams', label:'Cuadrillas', Icon:UsersRound}] as const;
const copy = {
  users: {title:'Usuarios y permisos', subtitle:'Administra las cuentas y el acceso de cada persona.', list:'Directorio de usuarios', add:'Nuevo usuario', create:'Crear usuario', edit:'Editar usuario', hint:'Define sus datos de acceso y el trabajo que podrá realizar.'},
  categories: {title:'Categorías de incidencias', subtitle:'Organiza los tipos de problemas que se pueden reportar.', list:'Categorías de servicio', add:'Nueva categoría', create:'Crear categoría', edit:'Editar categoría', hint:'Usa un nombre que las personas puedan reconocer al reportar.'},
  teams: {title:'Cuadrillas de mantenimiento', subtitle:'Organiza a los técnicos y define quién coordina cada equipo.', list:'Equipos de trabajo', add:'Nueva cuadrilla', create:'Crear cuadrilla', edit:'Editar cuadrilla', hint:'Asigna los integrantes y elige quién coordina su trabajo.'},
};
const blankUser = {name:'', email:'', role:'technician', password:''};
const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const categoryCode = (value: string) => normalize(value).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,40);
const initials = (value: string) => value.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
const randomPassword = () => {const bytes=new Uint8Array(18); crypto.getRandomValues(bytes); const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#'; return Array.from(bytes,b=>chars[b%chars.length]).join('');};
function ActiveLabel({active}: {active: boolean}) {return <span className={`catalog-state${active?'':' is-inactive'}`}><i/>{active?'Activo':'Inactivo'}</span>;}

export default function CatalogsPage() {
  const location = useLocation();
  const section: Section = location.pathname.endsWith('/categories') ? 'categories' : location.pathname.endsWith('/teams') ? 'teams' : 'users';
  const text = copy[section], currentUser = getSession();
  const [users,setUsers]=useState<User[]>([]), [cats,setCats]=useState<Category[]>([]), [teams,setTeams]=useState<Team[]>([]);
  const [userPage,setUserPage]=useState(1), [userTotal,setUserTotal]=useState(0), [query,setQuery]=useState(''), [userSearch,setUserSearch]=useState('');
  const [error,setError]=useState(''), [message,setMessage]=useState(''), [loading,setLoading]=useState(true), [busy,setBusy]=useState(false), [formError,setFormError]=useState('');
  const [editorOpen,setEditorOpen]=useState(false), [showPassword,setShowPassword]=useState(false), [memberSearch,setMemberSearch]=useState('');
  const [editingUser,setEditingUser]=useState<User>(), [userDraft,setUserDraft]=useState(blankUser);
  const [editingCat,setEditingCat]=useState<Category>(), [catDraft,setCatDraft]=useState({name:'',code:'',icon:'',color:'#52657a'}), [codeEdited,setCodeEdited]=useState(false);
  const [editingTeam,setEditingTeam]=useState<Team>(), [teamDraft,setTeamDraft]=useState({name:'',members:[] as string[],leader:''});
  const [deleteCategory,setDeleteCategory]=useState<Category>();
  const request = useRef(0), formAlert = useRef<HTMLDivElement>(null), saving = useRef(false), newButton = useRef<HTMLButtonElement>(null), editButton = useRef<HTMLButtonElement|null>(null);
  const load = useCallback(async () => {
    const ticket=++request.current;
    if(section==='users') {
      const result=await api<{items:User[]; total:number}>(`/admin/users?page=${userPage}&limit=20&search=${encodeURIComponent(userSearch)}`);
      if(ticket===request.current) {setUsers(result.items);setUserTotal(result.total);}
    } else if(section==='categories') {
      const result=await api<Category[]>('/catalogs/categories');if(ticket===request.current){setCats(result);configureCategoryVisuals(result);}
    } else {
      const [people,groups]=await Promise.all([api<User[]>('/admin/technicians'),api<Team[]>('/catalogs/teams')]);
      if(ticket===request.current) {setUsers(people);setTeams(groups);}
    }
  },[section,userPage,userSearch]);
  useEffect(()=>{if(query.trim()===userSearch)return;const timer=window.setTimeout(()=>{setUserSearch(query.trim());setUserPage(1);},250);return()=>window.clearTimeout(timer);},[query,userSearch]);
  const invalidateRequests = useCallback(()=>{request.current++;},[]);
  useEffect(()=>{let active=true;setLoading(true);setError('');void load().catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;invalidateRequests();};},[load,invalidateRequests]);
  useEffect(()=>{if(formError)formAlert.current?.scrollIntoView({block:'nearest'});},[formError]);
  const reset = () => {setEditingUser(undefined);setEditingCat(undefined);setEditingTeam(undefined);setUserDraft(blankUser);setCatDraft({name:'',code:'',icon:'',color:'#52657a'});setTeamDraft({name:'',members:[],leader:''});setMemberSearch('');setFormError('');setCodeEdited(false);setShowPassword(false);};
  const openNew = () => {editButton.current=null;reset();setEditorOpen(true);};
  const run = async (fn:()=>Promise<void>, inForm=false) => {
    if(saving.current)return;
    saving.current=true;setBusy(true);setError('');setFormError('');setMessage('');
    try {
      await fn();
      if(inForm)setEditorOpen(false);
      setMessage('Cambios guardados correctamente.');
      try {await load();} catch {setError('Los cambios se guardaron, pero no se pudo actualizar el listado. Pulsa Actualizar.');}
    } catch(e) {const detail=e instanceof Error?e.message:'No se pudo guardar el cambio.';if(inForm)setFormError(detail);else setError(detail);}
    finally {saving.current=false;setBusy(false);}
  };
  const save = (type:Section,id:string|undefined,body:object) => api(`/catalogs/${type}${id?'/'+id:''}`,{method:id?'PUT':'POST',body:JSON.stringify(body)});
  const toggle = (item:User|Category|Team) => run(async()=>{await save(section,item._id,{active:!item.active,version:item.__v});});
  const refresh = async () => {if(saving.current)return;setLoading(true);setError('');try{await load();}catch(e){setError(e instanceof Error?e.message:'No se pudo actualizar.');}finally{setLoading(false);}};
  const submit = (event:FormEvent) => {
    event.preventDefault();
    if(section==='categories' && !categoryIconOptions.some(option=>option.id===catDraft.icon)){setFormError('Selecciona un icono para identificar la categoría.');return;}
    if(section==='teams' && (!teamDraft.members.length || teamDraft.members.length>50 || teamDraft.members.some(id=>!users.some(user=>user._id===id&&user.active)))) {setFormError('Selecciona entre 1 y 50 técnicos activos para formar la cuadrilla.');return;}
    void run(async()=>{
      if(section==='users') {const {password,...rest}=userDraft;await save('users',editingUser?._id,{...rest,...(editingUser?{version:editingUser.__v}:{password})});}
      else if(section==='categories') await save('categories',editingCat?._id,{...catDraft,...(editingCat?{version:editingCat.__v}:{})});
      else await save('teams',editingTeam?._id,{...teamDraft,...(editingTeam?{version:editingTeam.__v}:{})});
    },true);
  };
  const isEditing=Boolean(editingUser||editingCat||editingTeam);
  const search=normalize(query.trim());
  const visibleCats=cats.filter(item=>normalize(`${item.name} ${item.code}`).includes(search));
  const visibleTeams=teams.filter(item=>normalize(`${item.name} ${item.leader?.name||''} ${item.members.map(user=>user.name).join(' ')}`).includes(search));
  const members=[...new Map([...(editingTeam?.members||[]),...users].filter(user=>user.role==='technician').map(user=>[user._id,user])).values()];
  const visibleMembers=members.filter(user=>normalize(`${user.name} ${user.email}`).includes(normalize(memberSearch.trim())));
  const selectedMembers=members.filter(user=>teamDraft.members.includes(user._id));
  const total=section==='users'?userTotal:section==='categories'?cats.length:teams.length;
  const visibleCount=section==='users'?users.length:section==='categories'?visibleCats.length:visibleTeams.length;
  const edit = (item:User|Category|Team, trigger:HTMLButtonElement) => {
    reset();editButton.current=trigger;
    if(section==='users') {const user=item as User;setEditingUser(user);setUserDraft({name:user.name,email:user.email,role:user.role,password:''});}
    else if(section==='categories') {const category=item as Category;setEditingCat(category);const visual=getCategoryVisual(category.code,category.name,category);setCatDraft({name:category.name,code:category.code,icon:visual.icon,color:visual.color});}
    else {const team=item as Team;setEditingTeam(team);setTeamDraft({name:team.name,members:team.members.map(user=>user._id),leader:team.leader?._id||''});}
    setEditorOpen(true);
  };
  const actionsFor = (item:User|Category|Team) => <div className="catalog-row-actions">
    <Button variant="ghost" size="sm" disabled={busy} onClick={event=>edit(item,event.currentTarget)} aria-label={`Editar ${item.name}`}><Pencil size={15}/><span>Editar</span></Button>
    <Button variant="ghost" size="sm" disabled={busy||(section==='users'&&item._id===currentUser?._id)} onClick={()=>void toggle(item)} aria-label={`${item.active?'Desactivar':'Activar'} ${item.name}`}>{item.active?'Desactivar':'Activar'}</Button>
    {section==='categories' && <Button variant="ghost" size="icon" disabled={busy} onClick={()=>setDeleteCategory(item as Category)} aria-label={`Eliminar ${item.name}`} className="catalog-delete"><Trash2 size={16}/></Button>}
  </div>;
  return <DashboardLayout title={text.title} subtitle={text.subtitle}>
    <div className="catalog-page">
      <nav className="catalog-tabs" aria-label="Gestión administrativa">{sections.map(({key,label,Icon})=><NavLink key={key} to={`/catalogs/${key}`}><Icon size={17}/>{label}</NavLink>)}</nav>
      {error && <div role="alert" className="catalog-alert is-error">{error}<Button variant="outline" onClick={()=>void refresh()} disabled={loading||busy}>Reintentar</Button></div>}
      {message && <div role="status" className="catalog-alert"><Check size={17}/>{message}<button type="button" aria-label="Cerrar aviso" onClick={()=>setMessage('')}><X size={16}/></button></div>}
      <section className="catalog-directory" aria-labelledby="catalog-list-title">
        <div className="catalog-directory-heading"><div><span className="catalog-eyebrow">GESTIÓN ADMINISTRATIVA</span><h2 id="catalog-list-title">{text.list}<span>{loading?'…':total}</span></h2></div><Button ref={newButton} onClick={openNew} disabled={loading||busy}><Plus size={17}/>{text.add}</Button></div>
        <div className="catalog-tools"><label className="catalog-search"><Search size={18}/><input aria-label={`Buscar ${section==='users'?'usuarios':section==='categories'?'categorías':'cuadrillas'}`} value={query} onChange={event=>setQuery(event.target.value)} placeholder={section==='users'?'Buscar por nombre o correo':section==='categories'?'Buscar una categoría':'Buscar equipo o integrante'}/>{query&&<button type="button" aria-label="Limpiar búsqueda" onClick={()=>setQuery('')}><X size={16}/></button>}</label><Button variant="outline" disabled={loading||busy} onClick={()=>void refresh()}><RefreshCw size={16} className={loading?'animate-spin':''}/><span>Actualizar</span></Button></div>
        {loading ? <div className="catalog-empty" role="status"><LoaderCircle size={25} className="animate-spin"/><p>Cargando {section==='users'?'usuarios':section==='categories'?'categorías':'cuadrillas'}…</p></div> : !visibleCount ? <div className="catalog-empty"><Search size={28}/><h3>{error?'No se pudo cargar el listado':query?'No hay coincidencias':'Todavía no hay registros'}</h3><p>{query?'Prueba con otro nombre o limpia la búsqueda.':'Los nuevos registros aparecerán aquí.'}</p>{query&&<Button variant="outline" onClick={()=>setQuery('')}>Limpiar búsqueda</Button>}</div> : section==='users' ? <div className="catalog-table-wrap"><table className="catalog-table"><thead><tr><th>Persona</th><th>Permiso de acceso</th><th>Estado</th><th><span className="sr-only">Acciones</span></th></tr></thead><tbody>{users.map(user=><tr key={user._id}><td><div className="catalog-person"><span className="catalog-avatar">{initials(user.name)}</span><div><strong>{user.name}{user._id===currentUser?._id&&<small className="catalog-you">Tú</small>}</strong><span>{user.email}</span></div></div></td><td data-label="Permiso"><span className={`catalog-role is-${user.role}`}>{roleNames[user.role]||user.role}</span></td><td data-label="Estado"><ActiveLabel active={user.active}/></td><td>{actionsFor(user)}</td></tr>)}</tbody></table></div> : section==='categories' ? <div className="catalog-category-list">{visibleCats.map(category=><article key={category._id} className="catalog-category-row"><CategoryBadge category={category.code} name={category.name} visual={category} iconOnly/><div className="catalog-category-copy"><h3>{category.name}</h3><span>{category.code}</span></div><ActiveLabel active={category.active}/>{actionsFor(category)}</article>)}</div> : <div className="catalog-team-list">{visibleTeams.map(team=><article className="catalog-team" key={team._id}><header><span className="catalog-team-icon"><UsersRound size={22}/></span><div><h3>{team.name}</h3><p>{team.members.length} {team.members.length===1?'integrante':'integrantes'}</p></div><ActiveLabel active={team.active}/></header><div className="catalog-team-lead"><ShieldCheck size={16}/><span>Jefe de cuadrilla<strong>{team.leader?.name||'Sin designar'}</strong></span></div><div className="catalog-team-members">{team.members.slice(0,4).map(user=><span key={user._id}><span className="catalog-avatar">{initials(user.name)}</span>{user.name}</span>)}{team.members.length>4&&<small>+{team.members.length-4} integrantes</small>}</div><footer><span>{team.active?'Disponible para asignaciones':'Equipo desactivado'}</span>{actionsFor(team)}</footer></article>)}</div>}
        <div className="catalog-list-footer"><span>{loading?'Consultando registros':section==='users'?`${userTotal} usuarios en el directorio`:`${visibleCount} de ${total} ${section==='categories'?'categorías':'cuadrillas'}`}</span>{section==='users'&&<nav aria-label="Páginas de usuarios"><Button variant="outline" size="icon" aria-label="Página anterior" disabled={loading||busy||userPage<=1} onClick={()=>setUserPage(page=>page-1)}><ChevronLeft size={17}/></Button><span>Página {userPage} de {Math.max(1,Math.ceil(userTotal/20))}</span><Button variant="outline" size="icon" aria-label="Página siguiente" disabled={loading||busy||userPage>=Math.ceil(userTotal/20)} onClick={()=>setUserPage(page=>page+1)}><ChevronRight size={17}/></Button></nav>}</div>
      </section>
      <p className="catalog-footnote"><ShieldCheck size={15}/>{section==='teams'?'Las tareas conservan un técnico responsable, aunque se asignen a una cuadrilla.':section==='categories'?'Desactivar una categoría conserva sus reportes e historial.':'Cada cuenta accede únicamente a las funciones de su rol.'}</p>
    </div>
    <Dialog open={editorOpen} onOpenChange={open=>{if(!saving.current)setEditorOpen(open);}}>
      <DialogContent className="catalog-editor" overlayClassName="catalog-overlay" onCloseAutoFocus={event=>{event.preventDefault();(editButton.current?.isConnected?editButton.current:newButton.current)?.focus();}}>
        <DialogHeader className="catalog-editor-header"><span className="catalog-eyebrow">{isEditing?'ACTUALIZAR REGISTRO':'NUEVO REGISTRO'}</span><DialogTitle>{isEditing?text.edit:text.add}</DialogTitle><DialogDescription>{text.hint}</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="catalog-editor-form">
          <fieldset disabled={busy} className="catalog-editor-body">
            {formError&&<div ref={formAlert} className="catalog-alert is-error" role="alert">{formError}</div>}
            {section==='users'&&<>
              <div className="catalog-form-section"><h3>Datos de la persona</h3><label>Nombre completo<Input required minLength={2} maxLength={100} autoComplete="name" value={userDraft.name} onChange={event=>setUserDraft({...userDraft,name:event.target.value})} placeholder="Nombre y apellidos"/></label><label>Correo electrónico<Input required type="email" maxLength={254} autoComplete="email" value={userDraft.email} onChange={event=>setUserDraft({...userDraft,email:event.target.value})} placeholder="persona@institucion.bo"/></label></div>
              <fieldset className="catalog-form-section"><legend>Permiso de acceso</legend><p>Selecciona qué podrá hacer esta persona.</p><div className="catalog-role-options">{['technician','admin','citizen'].map(role=><label key={role} className={userDraft.role===role?'is-selected':''}><input type="radio" name="user-role" value={role} checked={userDraft.role===role} disabled={editingUser?._id===currentUser?._id&&role!=='admin'} onChange={()=>setUserDraft({...userDraft,role})}/><span><strong>{roleNames[role]}</strong><small>{roleHints[role]}</small></span>{userDraft.role===role&&<Check size={16}/>}</label>)}</div>{editingUser?._id===currentUser?._id&&<p>Tu cuenta conserva el permiso de administrador.</p>}</fieldset>
              {!editingUser&&<div className="catalog-form-section"><h3>Acceso inicial</h3><label>Contraseña inicial<div className="catalog-password"><Input required type={showPassword?'text':'password'} autoComplete="new-password" minLength={8} maxLength={72} value={userDraft.password} onChange={event=>setUserDraft({...userDraft,password:event.target.value})}/><button type="button" aria-label={showPassword?'Ocultar contraseña':'Mostrar contraseña'} onClick={()=>setShowPassword(value=>!value)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label><Button type="button" variant="outline" onClick={()=>{setUserDraft({...userDraft,password:randomPassword()});setShowPassword(true);}}><KeyRound size={16}/>Generar contraseña</Button><p>Guárdala antes de crear la cuenta. No podrás consultarla después.</p></div>}
            </>}
            {section==='categories'&&<>
              <div className="catalog-form-section"><h3>Identificación de la categoría</h3><label>Nombre de categoría<Input required minLength={2} maxLength={80} value={catDraft.name} placeholder="Ej. Señalización vial" onChange={event=>setCatDraft({...catDraft,name:event.target.value,...(!editingCat&&!codeEdited?{code:categoryCode(event.target.value)}:{})})}/></label><label>Código de categoría<Input aria-label="Código de categoría" required disabled={!!editingCat} pattern="[a-z][a-z0-9_]{1,39}" minLength={2} maxLength={40} value={catDraft.code} onChange={event=>{setCodeEdited(true);setCatDraft({...catDraft,code:event.target.value});}}/><small>{editingCat?'El código se conserva para mantener los reportes vinculados.':'Se sugiere desde el nombre. Usa minúsculas, números y guion bajo.'}</small></label></div><fieldset className="catalog-form-section"><legend>Icono de la categoría <span className="catalog-required">Obligatorio</span></legend><p>Elige el símbolo que mejor represente el problema.</p><div className="catalog-icon-options" role="group" aria-label="Iconos disponibles">{categoryIconOptions.map(option=><button type="button" key={option.id} aria-label={`Icono: ${option.name}`} aria-pressed={catDraft.icon===option.id} onClick={()=>setCatDraft({...catDraft,icon:option.id})}><MapSymbol icon={option.id}/><span>{option.name}</span>{catDraft.icon===option.id&&<Check className="catalog-option-check" size={12}/>}</button>)}</div></fieldset>
              <fieldset className="catalog-form-section"><legend>Color de identificación</legend><div className="catalog-color-options" role="group" aria-label="Colores disponibles">{categoryColorOptions.map(option=><button type="button" key={option.value} aria-label={`Color: ${option.name}`} aria-pressed={catDraft.color===option.value} style={{backgroundColor:option.value}} onClick={()=>setCatDraft({...catDraft,color:option.value})}>{catDraft.color===option.value&&<Check size={17}/>}</button>)}</div><p>Icono y nombre permiten reconocer la categoría sin depender solo del color.</p></fieldset>
              <div className="catalog-category-preview"><span className="catalog-eyebrow">ASÍ SE VERÁ EN EL MAPA</span><div className="catalog-marker-preview"><span className="incident-map-marker" aria-hidden="true" dangerouslySetInnerHTML={{__html:markerHtml(catDraft.code,'pending',catDraft)}}/><CategoryBadge category={catDraft.code} name={catDraft.name||'Nombre de la categoría'} visual={catDraft}/></div><p>{catDraft.icon?'La insignia pequeña indica el estado; el icono y color identifican la categoría.':'Selecciona un icono antes de guardar la categoría.'}</p></div>
            </>}
            {section==='teams'&&<>
              <div className="catalog-form-section"><h3><span className="catalog-step">1</span>Identifica el equipo</h3><label>Nombre de cuadrilla<Input required minLength={2} maxLength={100} value={teamDraft.name} onChange={event=>setTeamDraft({...teamDraft,name:event.target.value})} placeholder="Ej. Mantenimiento zona norte"/></label></div>
              <fieldset className="catalog-form-section"><legend><span className="catalog-step">2</span>Selecciona los integrantes <span className="catalog-member-count">{teamDraft.members.length}/50</span></legend><p>Selecciona al menos un técnico activo.</p><label className="catalog-search"><Search size={17}/><input aria-label="Buscar técnicos" value={memberSearch} placeholder="Buscar por nombre o correo" onChange={event=>setMemberSearch(event.target.value)}/></label><div className="catalog-member-picker">{visibleMembers.map(user=>{const selected=teamDraft.members.includes(user._id);return <label key={user._id} className={`${selected?'is-selected ':''}${!user.active?'is-disabled':''}`}><input type="checkbox" checked={selected} disabled={(!user.active&&!selected)||(!selected&&teamDraft.members.length>=50)} onChange={event=>setTeamDraft({...teamDraft,members:event.target.checked?[...teamDraft.members,user._id]:teamDraft.members.filter(id=>id!==user._id),leader:!event.target.checked&&teamDraft.leader===user._id?'':teamDraft.leader})}/><span className="catalog-avatar">{initials(user.name)}</span><span className="catalog-member-copy"><strong>{user.name}</strong><small>{user.active?user.email:'Técnico inactivo · retíralo del equipo'}</small></span>{selected&&<Check size={16}/>}</label>;})}{!visibleMembers.length&&<p className="catalog-picker-empty">{members.length?'No hay técnicos con ese nombre.':'Aún no hay técnicos registrados. Crea primero una cuenta con rol Técnico.'}</p>}</div></fieldset>
              <div className="catalog-form-section"><h3><span className="catalog-step">3</span>Define quién coordina</h3><label>Jefe de cuadrilla<select aria-label="Jefe de cuadrilla" value={teamDraft.leader} disabled={!selectedMembers.length} onChange={event=>setTeamDraft({...teamDraft,leader:event.target.value})}><option value="">Sin designar</option>{selectedMembers.filter(user=>user.active).map(user=><option key={user._id} value={user._id}>{user.name}</option>)}</select></label><p>El jefe debe ser uno de los integrantes seleccionados.</p></div>
              <div className="catalog-team-summary"><UsersRound size={22}/><div><strong>{teamDraft.name.trim()||'Tu nueva cuadrilla'}</strong><span>{teamDraft.members.length} {teamDraft.members.length===1?'integrante seleccionado':'integrantes seleccionados'} · {selectedMembers.find(user=>user._id===teamDraft.leader)?.name||'Jefe sin designar'}</span></div></div>
            </>}
          </fieldset>
          <footer className="catalog-editor-footer"><Button type="button" variant="outline" disabled={busy} onClick={()=>setEditorOpen(false)}>Cancelar</Button><Button type="submit" disabled={busy||(section==='teams'&&(!teamDraft.members.length||selectedMembers.some(user=>!user.active)))}>{busy?<><LoaderCircle size={16} className="animate-spin"/>Guardando…</>:<><Check size={17}/>{isEditing?'Guardar cambios':text.create}</>}</Button></footer>
        </form>
      </DialogContent>
    </Dialog>
    <Dialog open={Boolean(deleteCategory)} onOpenChange={open=>{if(!saving.current&&!open)setDeleteCategory(undefined);}}><DialogContent className="catalog-confirm" overlayClassName="catalog-overlay"><DialogHeader><DialogTitle>Eliminar categoría</DialogTitle><DialogDescription>¿Eliminar «{deleteCategory?.name}»? Esta acción es permanente. Si tiene reportes vinculados, puedes desactivarla para conservar su historial.</DialogDescription></DialogHeader>{error&&<p role="alert" className="catalog-alert is-error">{error}</p>}<div className="catalog-confirm-actions"><Button variant="outline" disabled={busy} onClick={()=>setDeleteCategory(undefined)}>Cancelar</Button><Button variant="destructive" disabled={busy} onClick={()=>void run(async()=>{await api(`/catalogs/categories/${deleteCategory!._id}`,{method:'DELETE'});setDeleteCategory(undefined);})}>{busy?'Eliminando…':'Eliminar categoría'}</Button></div></DialogContent></Dialog>
  </DashboardLayout>;
}
