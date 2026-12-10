import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Lightbulb, LockKeyhole, Mail, MapPin, UserRound, Wrench, Building2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BrandLink from '../components/common/BrandLink';
import { login } from '../lib/api';
import { isAuthKeyboardOpen } from '../lib/authViewport';
import '../styles/app-theme.css';

const demoRoles = [
  { id: 'citizen', label: 'Ciudadano', icon: UserRound },
  { id: 'technician', label: 'Técnico', icon: Wrench },
  { id: 'admin', label: 'Administración', icon: Building2 },
] as const;

const demoAccounts: Record<(typeof demoRoles)[number]['id'], { email: string; password: string }> = {
  citizen: { email: 'maria.garcia@email.com', password: 'password123' },
  technician: { email: 'carlos.mendoza@cochacity.gov', password: 'password123' },
  admin: { email: 'admin@cochacity.bo', password: 'password123' },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const authRoot = useRef<HTMLElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<(typeof demoRoles)[number]['id']|null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submitting=useRef(false);
  const [demoOpen,setDemoOpen]=useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const root = authRoot.current;
    if (!root) return;

    const viewport = window.visualViewport;
    let baselineHeight = Math.max(window.innerHeight, document.documentElement.clientHeight, viewport?.height ?? 0);
    let keyboardOpen = false;
    let lastFocusedField: HTMLInputElement | null = null;
    let frame: number | null = null;

    const getFocusedField = () => {
      const active = document.activeElement;
      return active instanceof HTMLInputElement && root.contains(active) ? active : null;
    };

    const revealField = (field: HTMLInputElement) => {
      window.requestAnimationFrame(() => {
        if (!root.isConnected || document.activeElement !== field) return;
        const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        field.scrollIntoView({behavior, block: 'nearest', inline: 'nearest'});
      });
    };

    const updateViewport = () => {
      frame = null;
      const focusedField = getFocusedField();
      const visibleHeight = Math.max(0, Math.min(window.innerHeight, viewport?.height ?? window.innerHeight));
      if (!focusedField) baselineHeight = Math.max(window.innerHeight, document.documentElement.clientHeight);

      root.style.setProperty('--auth-visible-height', `${Math.round(visibleHeight)}px`);

      const nextKeyboardOpen = isAuthKeyboardOpen({
        baselineHeight,
        visibleHeight,
        hasFocusedField: !!focusedField,
      });

      if (nextKeyboardOpen) root.dataset.keyboardOpen = 'true';
      else delete root.dataset.keyboardOpen;

      if (focusedField && nextKeyboardOpen && (!keyboardOpen || focusedField !== lastFocusedField)) {
        revealField(focusedField);
      }

      keyboardOpen = nextKeyboardOpen;
      lastFocusedField = focusedField;
    };

    const scheduleUpdate = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(updateViewport);
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (event.target instanceof HTMLInputElement && root.contains(event.target)) {
        lastFocusedField = null;
      }
      scheduleUpdate();
    };

    root.addEventListener('focusin', handleFocusIn);
    root.addEventListener('focusout', scheduleUpdate);
    window.addEventListener('resize', scheduleUpdate, {passive: true});
    window.addEventListener('scroll', scheduleUpdate, {passive: true});
    viewport?.addEventListener('resize', scheduleUpdate);
    viewport?.addEventListener('scroll', scheduleUpdate);
    scheduleUpdate();

    return () => {
      root.removeEventListener('focusin', handleFocusIn);
      root.removeEventListener('focusout', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('scroll', scheduleUpdate);
      viewport?.removeEventListener('resize', scheduleUpdate);
      viewport?.removeEventListener('scroll', scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
      root.style.removeProperty('--auth-visible-height');
      delete root.dataset.keyboardOpen;
    };
  }, []);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(submitting.current)return;submitting.current=true;
    setError('');
    setIsLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : user.role === 'technician' ? '/technician' : '/dashboard');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo iniciar sesión');
    } finally {
      submitting.current=false;
      setIsLoading(false);
    }
  };

  const selectDemoRole = (role: (typeof demoRoles)[number]['id']) => {
    setSelectedRole(role);
    setEmail(demoAccounts[role].email);
    setPassword(demoAccounts[role].password);
  };

  return (
    <main ref={authRoot} className="app-auth app-auth-login">
      <header className="app-auth-header">
        <BrandLink className="app-public-brand"/>
        <Link to="/" className="app-auth-back">Volver a la portada</Link>
      </header>

      <div className="app-auth-layout">
        <section className="app-auth-story" aria-labelledby="auth-story-title">
          <p className="app-auth-kicker"><span /> Cochabamba, Bolivia</p>
          <h1 id="auth-story-title">Una ciudad mejor empieza por escuchar.</h1>
          <p className="app-auth-story-copy">Ingresa para registrar un problema de tu zona o consultar cómo avanza su atención.</p>
          <ul className="app-auth-benefits">
            <li><span><MapPin size={17} /></span><div><strong>Ubicación clara</strong><small>Indica dónde necesita atención tu barrio.</small></div></li>
            <li><span><Check size={17} /></span><div><strong>Avance visible</strong><small>Consulta las novedades de tus reportes.</small></div></li>
          </ul>
          <p className="app-auth-disclosure">Proyecto académico con datos de demostración. No es un servicio oficial del municipio.</p>
        </section>

        <section className="app-auth-panel" aria-labelledby="login-title">
          <div className="app-auth-panel-heading">
            <span className="app-auth-eyebrow">Tu espacio ciudadano</span>
            <h2 id="login-title">Iniciar sesión</h2>
            <p>{language === 'es' ? 'Ingresa tus datos para continuar.' : 'Enter your details to continue.'}</p>
          </div>

          <form className="app-auth-form" onSubmit={handleLogin} aria-busy={isLoading}>
            <label htmlFor="email">{language === 'es' ? 'Correo electrónico' : 'Email address'}</label>
            <div className="app-auth-input-wrap"><Mail size={17} aria-hidden="true" /><input id="email" name="email" type="email" autoComplete="username" required inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="tu@correo.com" value={email} onChange={event => {setEmail(event.target.value);setSelectedRole(null);}} /></div>

            <label htmlFor="password">{language === 'es' ? 'Contraseña' : 'Password'}</label>
            <div className="app-auth-input-wrap"><LockKeyhole size={17} aria-hidden="true" /><input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={event => {setPassword(event.target.value);setSelectedRole(null);}} /><button className="app-password-toggle" type="button" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>

            {error && <p role="alert" className="app-auth-error">{error}</p>}
            <button disabled={isLoading} className="app-button primary app-auth-submit" type="submit">{isLoading ? 'Validando…' : language === 'es' ? 'Ingresar' : 'Sign in'}<ArrowRight size={17} /></button>
          </form>

          <div className="auth-demo-separator"><span>¿Solo quieres conocer el sistema?</span></div>
          <button className="auth-demo-toggle" type="button" aria-expanded={demoOpen} aria-controls="auth-demo-profiles" onClick={()=>setDemoOpen(value=>!value)}><Lightbulb size={16}/>{demoOpen?'Ocultar perfiles de prueba':'Probar una demostración'}<ArrowRight size={15}/></button>
          {demoOpen && <div className="app-demo-access" id="auth-demo-profiles">
            <div className="app-demo-heading"><span><Lightbulb size={16} /></span><div><strong>Accesos de demostración</strong><small>Selecciona un perfil para completar el formulario.</small></div></div>
            <div className="app-demo-roles" aria-label="Perfiles de demostración">
              {demoRoles.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" aria-pressed={selectedRole === id} onClick={() => selectDemoRole(id)} className="app-demo-role">
                  <Icon size={16} /><span>{label}</span>
                </button>
              ))}
            </div>
          </div>}
          <footer className="app-auth-form-footer">¿Aún no tienes una cuenta? <Link className="app-link" to="/register">Crear cuenta ciudadana</Link></footer>
        </section>
      </div>

      <footer className="app-auth-footer">cochaYa! <span>·</span> Prototipo académico de Cochabamba <span>·</span> 2026</footer>
    </main>
  );
}
