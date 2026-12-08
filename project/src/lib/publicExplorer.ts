import {isInCochabamba} from './cochabambaBounds.ts';

export type PublicIncident = {
  id: string;
  title: string;
  category: string;
  categoryName: string;
  status: string;
  latitude: number;
  longitude: number;
};

export type PublicIncidentFilters = {
  query?: string;
  category?: string;
  status?: string;
};

const knownCategoryNames: Record<string, string> = {
  potholes: 'Baches y calzadas',
  street_lights: 'Alumbrado público',
  green_areas: 'Áreas verdes',
  garbage: 'Basura y limpieza',
  water: 'Agua',
  infrastructure: 'Infraestructura',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function parsePublicIncidents(payload: unknown): PublicIncident[] {
  if (!isRecord(payload) || !Array.isArray(payload.items)) {
    throw new Error('La respuesta del mapa no tiene el formato esperado.');
  }

  return payload.items.flatMap((value) => {
    if (!isRecord(value)) return [];
    const {id, title, category, categoryName, status, latitude, longitude} = value;
    if (
      typeof id !== 'string' || !id ||
      typeof title !== 'string' || !title.trim() ||
      typeof category !== 'string' || !category ||
      typeof categoryName !== 'string' || !categoryName ||
      typeof status !== 'string' || !status ||
      typeof latitude !== 'number' || typeof longitude !== 'number' ||
      !isInCochabamba(latitude, longitude)
    ) return [];

    // Whitelist the public map contract; discard unexpected API fields.
    return [{id, title: title.trim(), category, categoryName, status, latitude, longitude}];
  });
}

export function normalizePublicSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es').trim();
}

export function publicCategoryName(item: PublicIncident): string {
  return knownCategoryNames[item.category] || item.categoryName;
}

export function filterPublicIncidents(items: PublicIncident[], filters: PublicIncidentFilters): PublicIncident[] {
  const query = normalizePublicSearch(filters.query || '');
  return items.filter((item) => {
    const matchesText = !query || normalizePublicSearch(`${item.title} ${publicCategoryName(item)} ${item.categoryName}`).includes(query);
    const matchesCategory = !filters.category || publicCategoryName(item) === filters.category;
    const matchesStatus = !filters.status || item.status === filters.status;
    return matchesText && matchesCategory && matchesStatus;
  });
}
