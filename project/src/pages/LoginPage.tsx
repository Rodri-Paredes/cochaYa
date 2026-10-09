import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Mail, Lock, User, Eye, EyeOff, ArrowRight, } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { cn } from '../lib/utils';
import { useLanguage } from '../context/LanguageContext';
import { login } from '../lib/api';

const roles = [
  {
    id: 'citizen',
    label: 'Ciudadano',
    description: 'Reportar y hacer seguimiento',
    icon: User,
  },
  {
    id: 'technician',
    label: 'Técnico',
    description: 'Gestionar tareas asignadas',
    icon: '🔧',
  },
  {
    id: 'admin',
    label: 'Administrador',
    description: 'Acceso completo al sistema',
    icon: '⚙️',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [email, setEmail] = useState('maria.garcia@email.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setIsLoading(true);
    try { const user = await login(email, password); navigate(user.role === 'admin' ? '/admin' : user.role === 'technician' ? '/technician' : '/dashboard'); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión'); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Background subtle decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      {/* Top Navbar Header */}
      <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md shadow-emerald-600/20">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900">
              cochaYa!
            </h1>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Prototipo académico de Cochabamba</p>
          </div>
        </Link>


      </div>

      {/* Main Form Content */}
      <div className="relative z-10 my-auto p-4 sm:p-6 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {language === 'es' ? 'Bienvenido a cochaYa!' : 'Welcome to cochaYa!'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              {language === 'es' ? 'Inicia sesión para reportar o administrar la ciudad' : 'Sign in to report or manage city issues'}
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
            {/* Role selector */}
            <div>
              <Label className="text-xs font-bold text-slate-700 mb-2.5 block uppercase tracking-wider">
                {language === 'es' ? 'Selecciona tu Rol de Demostración' : 'Select Demo Role'}
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setSelectedRole(role.id);
                      if (role.id === 'citizen') {
                        setEmail('maria.garcia@email.com');
                        setPassword('password123');
                      } else if (role.id === 'technician') {
                        setEmail('carlos.mendoza@cochacity.gov');
                        setPassword('password123');
                      } else if (role.id === 'admin') {
                        setEmail('admin@cochacity.bo');
                        setPassword('password123');
                      }
                    }}
                    className={cn(
                      'p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1',
                      selectedRole === role.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm font-bold ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    <span className="text-xl">
                      {typeof role.icon === 'string' ? role.icon : <role.icon className="w-5 h-5 text-emerald-600" />}
                    </span>
                    <span className="text-[11px] font-bold tracking-tight">{role.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Login form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
                  {language === 'es' ? 'Correo Electrónico' : 'Email Address'}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="usuario@cochacity.bo"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-11 bg-slate-50 border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
                  {language === 'es' ? 'Contraseña' : 'Password'}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-11 bg-slate-50 border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" disabled className="rounded border-slate-300 text-emerald-600" />
                  <span>{language === 'es' ? 'Recordarme (pendiente)' : 'Remember me'}</span>
                </label>
                <a href="/register" className="text-emerald-700 hover:underline font-bold">
                  {language === 'es' ? 'Crear cuenta ciudadana' : 'Crear cuenta ciudadana'}
                </a>
              </div>
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}

              <Button
                disabled={isLoading}
                type="submit"
                className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 mt-2"
              >
                {isLoading ? 'Validando…' : language === 'es' ? 'Ingresar a cochaYa!' : 'Sign In to cochaYa!'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>

            {/* Quick Demo Access info */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
              <p className="text-xs font-bold text-emerald-700 mb-0.5">💡 Modo Demostración</p>
              <p className="text-[11px] text-slate-600 font-medium">
                {language === 'es'
                  ? 'Haz clic en cualquier rol arriba para autocompletar credenciales de prueba e ingresar.'
                  : 'Click any role above to autofill test credentials and enter.'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="relative z-20 py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        <p>
          {language === 'es'
            ? '© 2026 cochaYa! — Prototipo académico de Cochabamba. Todos los derechos reservados.'
            : '© 2026 cochaYa! — Municipal Autonomous Government of Cochabamba. All rights reserved.'}
        </p>
      </div>
    </div>
  );
}
