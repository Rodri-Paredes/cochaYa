export type RealIncident = {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  latitude: number;
  longitude: number;
  createdAt: string;
  images: string[];
  history: {
    status: string;
    note: string;
    changedAt: string;
    changedBy?: { name: string };
    evidence: string[];
  }[];
};

export const incidentStatusLabels: Record<string, string> = {
  pending: 'Recibido',
  in_progress: 'En proceso',
  resolved: 'Finalizado por técnico',
  closed: 'Cierre validado',
  rejected: 'Rechazado',
  duplicate: 'Duplicado',
};

export const formatIncidentDate = (date: string) =>
  new Date(date).toLocaleString('es-BO', { timeZone: 'America/La_Paz' });

// Shared aliases keep status/date formatting consistent across citizen screens.
export const labels = incidentStatusLabels;
export const localDate = formatIncidentDate;
