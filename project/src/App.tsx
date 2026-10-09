import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { getSession } from './lib/api';
import { AnimatePresence } from 'framer-motion';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import CatalogsPage from './pages/CatalogsPage';
import RegisterPage from './pages/RegisterPage';
import CitizenDashboard from './pages/CitizenDashboard';
import ReportIncidentPage from './pages/ReportIncidentPage';
import CityMapPage from './pages/CityMapPage';
import AdminDashboard from './pages/AdminDashboard';
import TechnicianPanel from './pages/TechnicianPanel';
import ManagementAnalytics from './pages/ManagementAnalytics';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import MyReportsPage from './pages/MyReportsPage';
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
        <AnimatedRoutes />
        <Toaster />
      </Router>
    </LanguageProvider>
  );
}

export default App;
