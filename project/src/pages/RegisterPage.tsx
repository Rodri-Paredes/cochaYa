import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, MapPin, UserPlus } from 'lucide-react';
import { api, saveSession, type SessionUser } from '../lib/api';
import BrandLink from '../components/common/BrandLink';
import '../styles/app-theme.css';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword,setShowPassword]=useState(false);
  const submitting=useRef(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(submitting.current)return;submitting.current=true;
    setBusy(true);
    setError('');
    try {
      saveSession(await api<SessionUser>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      }));
      navigate('/dashboard');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo crear la cuenta');
    } finally {
      submitting.current=false;
      setBusy(false);
    }
  };

  return (
    <main className="app-auth app-auth-register">
      <header className="app-auth-header">
        <BrandLink className="app-public-brand"/>
        <Link to="/" className="app-auth-back">Volver a la portada</Link>
      </header>

      <div className="app-auth-layout app-auth-layout-register">
        <section className="app-auth-story" aria-labelledby="register-story-title">
          <p className="app-auth-kicker"><span /> Cochabamba, Bolivia</p>
          <h1 id="register-story-title">Tu barrio también puede hacerse escuchar.</h1>
          <p className="app-auth-story-copy">Crea tu cuenta para compartir incidencias y consultar sus novedades desde un solo lugar.</p>
          <ul className="app-auth-benefits">
            <li><span><MapPin size={17} /></span><div><strong>Describe el lugar</strong><small>Ubica el problema en el mapa de la ciudad.</small></div></li>
            <li><span><Check size={17} /></span><div><strong>Consulta el avance</strong><small>Revisa los cambios de estado de tus reportes.</small></div></li>
          </ul>
          <p className="app-auth-disclosure">Proyecto académico con datos de demostración. No es un servicio oficial del municipio.</p>
        </section>

        <section className="app-auth-panel" aria-labelledby="register-title">
          <div className="app-auth-panel-heading">
            <span className="app-auth-eyebrow">Espacio ciudadano</span>
            <h2 id="register-title">Crear cuenta</h2>
            <p>Completa tus datos para comenzar.</p>
          </div>

          <form className="app-auth-form" onSubmit={handleRegister} aria-busy={busy}>
            <label htmlFor="register-name">Nombre</label>
            <div className="app-auth-input-wrap"><UserPlus size={17} aria-hidden="true" /><input id="register-name" name="name" required minLength={2} maxLength={100} placeholder="Tu nombre y apellidos" autoComplete="name" value={name} onChange={event => setName(event.target.value)} /></div>

            <label htmlFor="register-email">Correo electrónico</label>
            <div className="app-auth-input-wrap"><span className="app-auth-at" aria-hidden="true">@</span><input id="register-email" name="email" required type="email" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="tu@correo.com" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} /></div>

            <label htmlFor="register-password">Contraseña</label>
            <div className="app-auth-input-wrap"><span className="app-auth-password-mark" aria-hidden="true">••</span><input id="register-password" name="password" required type={showPassword?'text':'password'} autoComplete="new-password" aria-describedby="register-password-hint" minLength={8} maxLength={72} value={password} onChange={event => setPassword(event.target.value)} /><button type="button" className="app-password-toggle" aria-label={showPassword?'Ocultar contraseña':'Mostrar contraseña'} onClick={()=>setShowPassword(value=>!value)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>
            <p className={`app-auth-hint auth-password-hint${password.length>=8?' is-valid':''}`} id="register-password-hint" aria-live="polite"><Check size={14}/>{password.length>=8?'La contraseña cumple el mínimo de 8 caracteres.':'Usa al menos 8 caracteres.'}</p>

            {error && <p role="alert" className="app-auth-error">{error}</p>}
            <button disabled={busy} className="app-button primary app-auth-submit" type="submit">{busy ? 'Registrando…' : 'Crear cuenta'}<ArrowRight size={17} /></button>
          </form>

          <footer className="app-auth-form-footer">¿Ya tienes cuenta? <Link className="app-link" to="/login">Iniciar sesión</Link></footer>
        </section>
      </div>

      <footer className="app-auth-footer">cochaYa! <span>·</span> Prototipo académico de Cochabamba <span>·</span> 2026</footer>
    </main>
  );
}
