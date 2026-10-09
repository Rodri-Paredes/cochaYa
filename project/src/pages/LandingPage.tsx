import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import {
  MapPin, AlertCircle, BarChart3, Users, Zap, Shield,
  CheckCircle, ArrowRight, Globe,
  Building, Leaf, Lightbulb, Trash2, Droplets,
} from 'lucide-react'
import { Button } from '../components/ui/button'
import PublicDemoMap from '../components/common/PublicDemoMap'

// ──────────────────────────────────────────
// Animated counter
// ──────────────────────────────────────────
function AnimatedCounter({ end, suffix = '' }: { end: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = end / 60
    const interval = setInterval(() => {
      start += step
      if (start >= end) { setCount(end); clearInterval(interval) }
      else setCount(Math.floor(start))
    }, 25)
    return () => clearInterval(interval)
  }, [inView, end])

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>
}

// ──────────────────────────────────────────
// Feature Card
// ──────────────────────────────────────────
function FeatureCard({ icon, title, desc, color, index }: {
  icon: React.ReactNode; title: string; desc: string; color: string; index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-xl hover:border-blue-200 transition-all group"
    >
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${color} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
    </motion.div>
  )
}

// ──────────────────────────────────────────
// Main Landing Page
// ──────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <span>cocha<span className="text-blue-600">Ya!</span></span>
          </Link>

          <div className="hidden md:flex items-center gap-1 ml-4">
            {['Características', 'Mapa', 'Proceso', 'Acerca de'].map(item => (
              <a key={item} href={{"Características":"#caracteristicas","Mapa":"#mapa","Proceso":"#proceso","Acerca de":"#acerca"}[item]} className="px-3 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                {item}
              </a>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Iniciar Sesión</Button>
            </Link>
            <Link to="/register">
              <Button variant="default" size="sm">
                Crear cuenta
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50/30 to-emerald-50/20 -z-10" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-20 -left-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-semibold px-4 py-2 rounded-full mb-6 border border-blue-200"
              >
                <Zap className="w-4 h-4" />
                Plataforma Smart City para Cochabamba
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-tight mb-6"
              >
                La ciudad que{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500">
                  reportas
                </span>{' '}
                es la ciudad que{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-blue-600">
                  mejora
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg text-slate-600 mb-8 leading-relaxed max-w-lg"
              >
                Reporta problemas en los espacios públicos de Cochabamba con fotografía y ubicación. Consulta cómo avanza su atención desde una plataforma diseñada para ciudadanos, técnicos y administradores.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-3 mb-8"
              >
                <Link to="/login">
                  <Button variant="default" size="lg" className="w-full sm:w-auto">
                    <AlertCircle className="w-5 h-5" />
                    Reportar Incidencia
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    <MapPin className="w-5 h-5" />
                    Ver Mapa Ciudadano
                  </Button>
                </Link>
              </motion.div>

              <p className="text-sm text-slate-600">Proyecto académico · Reportes de demostración identificados como [DEMO]. No es un servicio municipal oficial.</p>
            </div>

            <motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}} transition={{duration:.6,delay:.2}} className="relative">
              <PublicDemoMap />
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-500"><MapPin className="h-4 w-4 text-blue-600" /> Mapa Leaflet con incidencias sintéticas de la base local</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="py-14 bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, opacity: Math.random() }}
            />
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            {[
              { end: 3, suffix: '', label: 'Roles de atención' },
              { end: 1, suffix: '', label: 'Historial por reporte' },
              { end: 2, suffix: '', label: 'Clientes web y móvil' },
              { end: 6, suffix: '', label: 'Estados de seguimiento' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <p className="text-3xl md:text-4xl font-black mb-2">
                  <AnimatedCounter end={stat.end} suffix={stat.suffix} />
                </p>
                <p className="text-blue-200 text-sm font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="caracteristicas" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-semibold px-4 py-2 rounded-full mb-4 border border-blue-200">
              <Globe className="w-4 h-4" />
              Funcionalidades principales
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
              Tecnología al servicio de tu ciudad
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-base">
              Sistema integral diseñado para modernizar la gestión municipal de Cochabamba
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <MapPin className="w-6 h-6 text-white" />, title: 'Geolocalización precisa', desc: 'Ubica incidencias directamente en el mapa de Cochabamba con GPS o selección manual del punto.', color: 'bg-blue-600' },
              { icon: <Zap className="w-6 h-6 text-white" />, title: 'Avisos de seguimiento', desc: 'Avisos persistidos sobre asignación, avances y resolución, disponibles desde tu cuenta.', color: 'bg-violet-600' },
              { icon: <BarChart3 className="w-6 h-6 text-white" />, title: 'Panel analítico', desc: 'Indicadores con filtros por período, categoría y estado para revisar el conjunto de reportes.', color: 'bg-emerald-600' },
              { icon: <Users className="w-6 h-6 text-white" />, title: 'Gestión de técnicos', desc: 'Asignación administrativa a técnicos y cuadrillas activas, con un responsable por incidencia.', color: 'bg-amber-500' },
              { icon: <Shield className="w-6 h-6 text-white" />, title: 'Control de calidad', desc: 'Sistema de validación y seguimiento para documentar la atención y la validación administrativa.', color: 'bg-red-500' },
              { icon: <Building className="w-6 h-6 text-white" />, title: 'Integración institucional', desc: 'Roles y permisos para coordinar el trabajo y consultar el historial de decisiones.', color: 'bg-slate-700' },
            ].map((f, i) => (
              <FeatureCard key={f.title} {...f} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Incident Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl font-black text-slate-900 mb-3">¿Qué puedes reportar?</h2>
            <p className="text-slate-600">Categorías de incidencias que puedes reportar en Cochabamba</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: <Building className="w-8 h-8" />, label: 'Baches', color: 'text-orange-500', bg: 'bg-orange-50 hover:bg-orange-100', count: '312' },
              { icon: <Lightbulb className="w-8 h-8" />, label: 'Luminarias', color: 'text-yellow-500', bg: 'bg-yellow-50 hover:bg-yellow-100', count: '187' },
              { icon: <Leaf className="w-8 h-8" />, label: 'Áreas Verdes', color: 'text-emerald-500', bg: 'bg-emerald-50 hover:bg-emerald-100', count: '98' },
              { icon: <Trash2 className="w-8 h-8" />, label: 'Basura', color: 'text-slate-500', bg: 'bg-slate-50 hover:bg-slate-100', count: '156' },
              { icon: <Droplets className="w-8 h-8" />, label: 'Inundaciones', color: 'text-blue-500', bg: 'bg-blue-50 hover:bg-blue-100', count: '67' },
              { icon: <AlertCircle className="w-8 h-8" />, label: 'Vandalismo', color: 'text-red-500', bg: 'bg-red-50 hover:bg-red-100', count: '45' },
            ].map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className={`${cat.bg} rounded-2xl p-5 text-center transition-all border border-transparent hover:border-current/20`}
              >
                <div className={`${cat.color} flex justify-center mb-3`}>{cat.icon}</div>
                <p className="font-bold text-slate-900 text-sm mb-1">{cat.label}</p>
                <p className="text-xs text-slate-500">Ver categorías al reportar</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="proceso" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl font-black text-slate-900 mb-3">¿Cómo funciona?</h2>
            <p className="text-slate-600">Un recorrido claro en tres pasos</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Reporta la incidencia', desc: 'Toma una foto, ubícala en el mapa y describe el problema. El sistema confirma el registro y le asigna un código.', icon: <AlertCircle className="w-6 h-6" /> },
              { step: '02', title: 'Se asigna y atiende', desc: 'Las autoridades revisan, priorizan y asignan la incidencia a un técnico o cuadrilla activa.', icon: <Users className="w-6 h-6" /> },
              { step: '03', title: 'Seguimiento y resolución', desc: 'Recibe notificaciones del avance y consulta la evidencia de resolución y cierre administrativo.', icon: <CheckCircle className="w-6 h-6" /> },
            ].map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative"
              >
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-blue-300 to-transparent z-10 -translate-y-1/2" style={{ width: '80%', left: '110%' }} />
                )}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white">
                      {step.icon}
                    </div>
                    <span className="text-4xl font-black text-slate-200">{step.step}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-700 to-emerald-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-40 h-40 rounded-full border border-white/30" />
          <div className="absolute bottom-10 right-10 w-60 h-60 rounded-full border border-white/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-white/10" />
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-black mb-6 leading-tight">
              Únete a la transformación digital de Cochabamba
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
              Crea tu cuenta y conoce el recorrido de un reporte, desde el registro hasta la atención y su historial.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 font-bold w-full sm:w-auto">
                  Crear cuenta gratuita
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="ghost" className="text-white hover:bg-white/10 border border-white/30 w-full sm:w-auto">
                  Consultar mis reportes
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer id="acerca" className="bg-slate-900 text-white py-14"><div className="max-w-7xl mx-auto px-6 space-y-5"><h2 className="text-2xl font-bold">cochaYa!</h2><p className="text-slate-300 max-w-2xl">Proyecto de grado para el reporte y seguimiento del mantenimiento de áreas públicas en Cochabamba. No representa un canal oficial del Gobierno Municipal.</p><nav className="flex flex-wrap gap-6"><Link to="/register">Crear cuenta</Link><Link to="/login">Iniciar sesión</Link><a href="#proceso">Cómo funciona</a></nav><p className="text-sm text-slate-400">Cochabamba, Bolivia · 2026</p></div></footer>
    </div>
  )
}
