export type UserRole = 'citizen' | 'technician' | 'admin';

export type IncidentStatus = 'pending' | 'in_progress' | 'resolved' | 'closed';

export type IncidentPriority = 'low' | 'medium' | 'high' | 'critical';

export type IncidentCategory = 'potholes' | 'street_lights' | 'green_areas' | 'garbage' | 'water' | 'infrastructure';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  address?: string;
  joinedAt: string;
  totalReports: number;
  resolvedReports: number;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  category: IncidentCategory;
  status: IncidentStatus;
  priority: IncidentPriority;
  location: Location;
  reportedBy: User;
  assignedTo?: User;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  images: string[];
  votes: number;
  comments: number;
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
  zone: string;
}

export interface Notification {
  id: string;
  type: 'incident_update' | 'new_assignment' | 'comment' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  incidentId?: string;
}

export interface Statistics {
  totalIncidents: number;
  pendingIncidents: number;
  resolvedIncidents: number;
  avgResponseTime: string;
  satisfiedCitizens: number;
  activeTechnicians: number;
}

export interface DashboardMetrics {
  incidentsByCategory: CategoryMetric[];
  incidentsByZone: ZoneMetric[];
  responseTimeTrend: TrendMetric[];
  monthlyReports: MonthlyMetric[];
}

export interface CategoryMetric {
  category: IncidentCategory;
  count: number;
  percentage: number;
}

export interface ZoneMetric {
  zone: string;
  count: number;
}

export interface TrendMetric {
  date: string;
  avgTime: number;
}

export interface MonthlyMetric {
  month: string;
  reported: number;
  resolved: number;
}
