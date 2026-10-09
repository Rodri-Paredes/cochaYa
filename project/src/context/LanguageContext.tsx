import React, { createContext, useContext, useState } from 'react';

type Language = 'es' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  es: {
    // General & Navigation
    'app.name': 'cochaYa!',
    'app.subtitle': 'Mantenimiento Inteligente Cochabamba',
    'nav.dashboard': 'Panel Principal',
    'nav.report': 'Reportar Incidente',
    'nav.my_reports': 'Mis Reportes',
    'nav.city_map': 'Mapa de la Ciudad',
    'nav.notifications': 'Notificaciones',
    'nav.profile': 'Perfil',
    'nav.admin': 'Panel de Administración',
    'nav.technician': 'Panel Técnico',
    'nav.logout': 'Cerrar Sesión',
    'nav.login': 'Iniciar Sesión',
    'nav.get_started': 'Comenzar',

    // Roles
    'role.citizen': 'Ciudadano',
    'role.technician': 'Técnico',
    'role.admin': 'Administrador',

    // Statuses
    'status.all': 'Todos',
    'status.pending': 'Pendiente',
    'status.in_progress': 'En Progreso',
    'status.resolved': 'Resuelto',
    'status.closed': 'Cerrado',

    // Priorities
    'priority.low': 'Baja',
    'priority.medium': 'Media',
    'priority.high': 'Alta',
    'priority.critical': 'Crítica',
    'priority.low_desc': 'Inconveniente menor',
    'priority.medium_desc': 'Requiere atención',
    'priority.high_desc': 'Problema importante',
    'priority.critical_desc': 'Urgente / Riesgo de seguridad',

    // Categories
    'cat.all': 'Todas las Categorías',
    'cat.potholes': 'Baches y Pavimento',
    'cat.potholes_desc': 'Daños en vía, grietas y baches',
    'cat.street_lights': 'Alumbrado Público',
    'cat.street_lights_desc': 'Luminarias rotas o sin servicio',
    'cat.green_areas': 'Áreas Verdes y Parques',
    'cat.green_areas_desc': 'Parques, jardines y vegetación',
    'cat.garbage': 'Basura y Limpieza',
    'cat.garbage_desc': 'Acumulación de residuos y limpieza',
    'cat.water': 'Fugas de Agua y Drenaje',
    'cat.water_desc': 'Fugas, inundaciones y alcantarillado',
    'cat.infrastructure': 'Infraestructura Urbana',
    'cat.infrastructure_desc': 'Puentes, aceras y construcciones',

    // Search & Placeholders
    'search.placeholder': 'Buscar incidentes, ubicaciones, categorías...',
    'search.reports': 'Buscar en mis reportes...',
    'demo.access': '💡 Acceso a Demostración',
    'demo.access.sub': 'Selecciona un rol o inicia sesión para presentar en vivo.',

    // Common Buttons
    'btn.save': 'Guardar',
    'btn.cancel': 'Cancelar',
    'btn.submit': 'Enviar Reporte',
    'btn.submitting': 'Enviando Reporte...',
    'btn.export': 'Exportar',
    'btn.assign': 'Asignar',
    'btn.view_all': 'Ver Todo',
    'btn.back': 'Volver',
    'btn.use_location': 'Usar Mi Ubicación',
    'btn.add_photo': 'Agregar Foto',
    'btn.view_details': 'Ver Detalles',
    'btn.directions': 'Cómo Llegar',
    'btn.filters': 'Filtros',
    'btn.list': 'Lista',
    'btn.edit_profile': 'Editar Perfil',
    'btn.delete_account': 'Eliminar Cuenta',
    'btn.mark_all_read': 'Marcar todo como leído',
    'btn.configure': 'Configurar',
    'btn.submit_another': 'Enviar Otro Reporte',

    // Report Incident Page
    'report.title': 'Reportar Incidente',
    'report.subtitle': 'Ayúdanos a mejorar Cochabamba reportando problemas urbanos',
    'report.select_category': 'Selecciona una Categoría',
    'report.incident_details': 'Detalles del Incidente',
    'report.field_title': 'Título del Incidente',
    'report.field_title_ph': 'Descripción breve del problema (ej. Bache profundo en Av. América)',
    'report.field_desc': 'Descripción Detallada',
    'report.field_desc_ph': 'Proporciona información sobre el estado del incidente, referencia exacta...',
    'report.priority_level': 'Nivel de Prioridad',
    'report.location': 'Ubicación',
    'report.address': 'Dirección / Zona',
    'report.location_selected': 'Ubicación seleccionada en el mapa',
    'report.photos': 'Fotografías del Incidente',
    'report.preview': 'Vista Previa del Reporte',
    'report.preview_title_ph': 'Título del Incidente',
    'report.preview_desc_ph': 'La descripción aparecerá aquí...',
    'report.tips_title': 'Consejos para un buen reporte',
    'report.tip_1': 'Sé específico con la dirección o puntos de referencia.',
    'report.tip_2': 'Adjunta fotos claras que muestren el daño.',
    'report.tip_3': 'Indica la urgencia real para facilitar el trabajo de cuadrilla.',
    'report.success_title': '¡Reporte Enviado con Éxito!',
    'report.success_desc': 'Tu reporte ha sido registrado en el sistema. Recibirás actualizaciones de su progreso.',
    'report.ref_id': 'Código de Seguimiento',

    // My Reports Page
    'my_reports.title': 'Mis Reportes',
    'my_reports.subtitle': 'Seguimiento en tiempo real de tus incidencias reportadas',
    'my_reports.total_reports': 'reportes en total',
    'my_reports.empty_title': 'No se encontraron reportes',
    'my_reports.empty_desc': 'No tienes reportes con los filtros seleccionados actualmente.',
    'my_reports.create_new': 'Crear Nuevo Reporte',

    // City Map Page
    'map.title': 'Mapa Urbano de Incidentes',
    'map.showing': 'incidentes mostrados en tiempo real',
    'map.legend': 'Leyenda de Estados',

    // Notifications Page
    'notif.title': 'Notificaciones',
    'notif.unread': 'mensajes sin leer',
    'notif.all': 'Todas',
    'notif.unread_btn': 'Sin leer',
    'notif.all_caught_up': '¡Estás al día!',
    'notif.no_notif': 'Sin notificaciones',
    'notif.read_all_desc': 'Has leído todas tus notificaciones.',
    'notif.empty_desc': 'Tus notificaciones aparecerán aquí.',
    'notif.settings_title': 'Configuración de Notificaciones',
    'notif.settings_desc': 'Personaliza cómo y cuándo recibes las alertas del municipio.',

    // Profile Page
    'profile.title': 'Perfil de Usuario',
    'profile.subtitle': 'Gestiona tu cuenta y preferencias',
    'profile.joined': 'Registrado en',
    'profile.personal_info': 'Información Personal',
    'profile.email': 'Correo Electrónico',
    'profile.phone': 'Teléfono de Contacto',
    'profile.address': 'Dirección Principal',
    'profile.stats.reports': 'Reportes Enviados',
    'profile.stats.resolved': 'Casos Resueltos',
    'profile.stats.votes': 'Votos de Apoyo',
    'profile.stats.comments': 'Comentarios',
    'profile.nav_notif': 'Preferencias de Alertas',
    'profile.nav_notif_desc': 'Gestiona tus alertas de mantenimiento',
    'profile.nav_privacy': 'Privacidad y Seguridad',
    'profile.nav_privacy_desc': 'Controla tus datos y accesos',
    'profile.danger_zone': 'Zona de Riesgo',
    'profile.delete_desc': 'Eliminar permanentemente tu cuenta y tu historial de reportes.',

    // Landing Page
    'landing.hero.tag': 'Plataforma Smart City para Cochabamba',
    'landing.hero.title': 'Monitoreo Inteligente de Mantenimiento Público',
    'landing.hero.subtitle': 'Reporta problemas urbanos, sigue el progreso en tiempo real y colabora para hacer de Cochabamba una mejor ciudad.',
    'landing.hero.start': 'Reportar Incidente',
    'landing.hero.dashboard': 'Ver Panel Principal',
  },
  en: {
    // General & Navigation
    'app.name': 'cochaYa!',
    'app.subtitle': 'Smart Maintenance Cochabamba',
    'nav.dashboard': 'Dashboard',
    'nav.report': 'Report Incident',
    'nav.my_reports': 'My Reports',
    'nav.city_map': 'City Map',
    'nav.notifications': 'Notifications',
    'nav.profile': 'Profile',
    'nav.admin': 'Admin Dashboard',
    'nav.technician': 'Technician Panel',
    'nav.logout': 'Logout',
    'nav.login': 'Sign In',
    'nav.get_started': 'Get Started',

    // Roles
    'role.citizen': 'Citizen',
    'role.technician': 'Technician',
    'role.admin': 'Administrator',

    // Statuses
    'status.all': 'All',
    'status.pending': 'Pending',
    'status.in_progress': 'In Progress',
    'status.resolved': 'Resolved',
    'status.closed': 'Closed',

    // Priorities
    'priority.low': 'Low',
    'priority.medium': 'Medium',
    'priority.high': 'High',
    'priority.critical': 'Critical',
    'priority.low_desc': 'Minor inconvenience',
    'priority.medium_desc': 'Needs attention',
    'priority.high_desc': 'Important issue',
    'priority.critical_desc': 'Urgent / Safety risk',

    // Categories
    'cat.all': 'All Categories',
    'cat.potholes': 'Potholes & Pavement',
    'cat.potholes_desc': 'Road damage, cracks, and surface issues',
    'cat.street_lights': 'Street Lighting',
    'cat.street_lights_desc': 'Broken or malfunctioning lighting',
    'cat.green_areas': 'Green Areas & Parks',
    'cat.green_areas_desc': 'Parks, gardens, and vegetation',
    'cat.garbage': 'Garbage & Sanitation',
    'cat.garbage_desc': 'Waste collection and cleanliness',
    'cat.water': 'Water Leaks & Drainage',
    'cat.water_desc': 'Leaks, flooding, and drainage',
    'cat.infrastructure': 'Urban Infrastructure',
    'cat.infrastructure_desc': 'Bridges, sidewalks, buildings',

    // Search & Placeholders
    'search.placeholder': 'Search incidents, locations, categories...',
    'search.reports': 'Search my reports...',
    'demo.access': '💡 Demo Presentation Access',
    'demo.access.sub': 'Select any role above or sign in to present live.',

    // Common Buttons
    'btn.save': 'Save',
    'btn.cancel': 'Cancel',
    'btn.submit': 'Submit Report',
    'btn.submitting': 'Submitting Report...',
    'btn.export': 'Export',
    'btn.assign': 'Assign',
    'btn.view_all': 'View All',
    'btn.back': 'Back',
    'btn.use_location': 'Use Current Location',
    'btn.add_photo': 'Add Photo',
    'btn.view_details': 'View Details',
    'btn.directions': 'Get Directions',
    'btn.filters': 'Filters',
    'btn.list': 'List',
    'btn.edit_profile': 'Edit Profile',
    'btn.delete_account': 'Delete Account',
    'btn.mark_all_read': 'Mark all as read',
    'btn.configure': 'Configure',
    'btn.submit_another': 'Submit Another Report',

    // Report Incident Page
    'report.title': 'Report Incident',
    'report.subtitle': 'Help us improve Cochabamba by reporting urban maintenance issues',
    'report.select_category': 'Select Category',
    'report.incident_details': 'Incident Details',
    'report.field_title': 'Title',
    'report.field_title_ph': 'Brief description of the issue (e.g. Deep pothole on Av. América)',
    'report.field_desc': 'Description',
    'report.field_desc_ph': 'Provide detailed information about the incident...',
    'report.priority_level': 'Priority Level',
    'report.location': 'Location',
    'report.address': 'Address / Zone',
    'report.location_selected': 'Location selected on map',
    'report.photos': 'Photos',
    'report.preview': 'Report Preview',
    'report.preview_title_ph': 'Incident Title',
    'report.preview_desc_ph': 'Description will appear here...',
    'report.tips_title': 'Tips for better reports',
    'report.tip_1': 'Be specific about the location',
    'report.tip_2': 'Add clear photos showing the issue',
    'report.tip_3': 'Include the real severity of the problem',
    'report.success_title': 'Report Submitted!',
    'report.success_desc': 'Your incident has been reported successfully. We will keep you updated on its progress.',
    'report.ref_id': 'Reference Code',

    // My Reports Page
    'my_reports.title': 'My Reports',
    'my_reports.subtitle': 'Track the progress of your submitted urban incidents',
    'my_reports.total_reports': 'total reports',
    'my_reports.empty_title': 'No reports found',
    'my_reports.empty_desc': 'You have not submitted any reports matching the current filters.',
    'my_reports.create_new': 'Create New Report',

    // City Map Page
    'map.title': 'Urban Incident Map',
    'map.showing': 'incidents shown in real-time',
    'map.legend': 'Status Legend',

    // Notifications Page
    'notif.title': 'Notifications',
    'notif.unread': 'unread messages',
    'notif.all': 'All',
    'notif.unread_btn': 'Unread',
    'notif.all_caught_up': 'All caught up!',
    'notif.no_notif': 'No notifications',
    'notif.read_all_desc': 'You have read all your notifications.',
    'notif.empty_desc': 'Your notifications will appear here.',
    'notif.settings_title': 'Notification Settings',
    'notif.settings_desc': 'Customize how and when you receive municipal notifications.',

    // Profile Page
    'profile.title': 'User Profile',
    'profile.subtitle': 'Manage your account and preferences',
    'profile.joined': 'Joined',
    'profile.personal_info': 'Personal Information',
    'profile.email': 'Email Address',
    'profile.phone': 'Phone Number',
    'profile.address': 'Primary Address',
    'profile.stats.reports': 'Reports Filed',
    'profile.stats.resolved': 'Issues Resolved',
    'profile.stats.votes': 'Community Votes',
    'profile.stats.comments': 'Comments',
    'profile.nav_notif': 'Notification Preferences',
    'profile.nav_notif_desc': 'Manage maintenance alerts',
    'profile.nav_privacy': 'Privacy & Security',
    'profile.nav_privacy_desc': 'Control your data and access',
    'profile.danger_zone': 'Danger Zone',
    'profile.delete_desc': 'Permanently delete your account and report history.',

    // Landing Page
    'landing.hero.tag': 'Smart City Platform for Cochabamba',
    'landing.hero.title': 'Intelligent Public Maintenance Monitoring',
    'landing.hero.subtitle': 'Report maintenance issues, track progress in real-time, and help make Cochabamba a better city for everyone.',
    'landing.hero.start': 'Start Reporting',
    'landing.hero.dashboard': 'View Dashboard',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('es');

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('cochacity_lang', lang);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'es' ? 'en' : 'es');
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['es'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
