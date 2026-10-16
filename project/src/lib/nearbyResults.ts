export type NearbyReport = {_id: string; title: string};

export function parseNearbyResults(value: unknown): NearbyReport[] {
  if (!Array.isArray(value) || value.some(item => !item || typeof item !== 'object' || Array.isArray(item))) {
    throw new Error('La respuesta de reportes cercanos no es válida. Vuelve a consultar.');
  }

  return value.map(item => {
    const report = item as {_id?: unknown; title?: unknown};
    if (typeof report._id !== 'string' || !report._id.trim() || typeof report.title !== 'string' || !report.title.trim()) {
      throw new Error('La respuesta de reportes cercanos no es válida. Vuelve a consultar.');
    }
    return {_id: report._id, title: report.title};
  });
}
