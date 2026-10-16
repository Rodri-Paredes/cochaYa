import { lazy, Suspense } from 'react';
import ScreenBoundary from './components/common/ScreenBoundary';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { getSession } from './lib/api';
import { AnimatePresence } from 'framer-motion';
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const CatalogsPage = lazy(() => import('./pages/CatalogsPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const CitizenDashboard = lazy(() => import('./pages/CitizenDashboard'));
const ReportIncidentPage = lazy(() => import('./pages/ReportIncidentPage'));
const CityMapPage = lazy(() => import('./pages/CityMapPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const TechnicianPanel = lazy(() => import('./pages/TechnicianPanel'));
const ManagementAnalytics = lazy(() => import('./pages/ManagementAnalytics'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const MyReportsPage = lazy(() => import('./pages/MyReportsPage'));
import { Toaster } from './components/ui/toaster';

function AnimatedRoutes() {
  const location = useLocation();

  const session = getSession();
  if (!['/', '/login', '/register'].includes(location.pathname)) {
    if (!session) return <Navigate to="/login" replace />;
    const admin = ['/admin','/analytics','/catalogs'].includes(location.pathname);
    const technician = location.pathname === '/technician';
    if ((admin && session.role !== 'admin') || (technician && session.role !== 'technician')) return <Navigate to={session.role === 'citizen' ? '/dashboard' : session.role === 'admin' ? '/admin' : '/technician'} replace />;
  }
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Citizen routes */}
        <Route path="/dashboard" element={<CitizenDashboard />} />
        <Route path="/report" element={<ReportIncidentPage />} />
        <Route path="/my-reports" element={<MyReportsPage />} />
        <Route path="/map" element={<CityMapPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* Admin routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/catalogs" element={<CatalogsPage />} />
        <Route path="/analytics" element={<ManagementAnalytics />} />

        {/* Technician routes */}
        <Route path="/technician" element={<TechnicianPanel />} />
      </Routes>
    </AnimatePresence>
  );
}

import { LanguageProvider } from './context/LanguageContext';

function App() {
  return (
    <LanguageProvider>
      <Router>
        <ScreenBoundary>
          <Suspense fallback={<div role="status" aria-live="polite" className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-slate-600">Cargando cochaYa!…</div>}>
            <AnimatedRoutes />
          </Suspense>
        </ScreenBoundary>
        <Toaster />
      </Router>
    </LanguageProvider>
  );
}

export default App;
