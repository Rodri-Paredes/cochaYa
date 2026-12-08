function parseNearbyResults(value) {
  if (!Array.isArray(value) || value.some(item => !item || typeof item !== 'object' || Array.isArray(item) || typeof item._id !== 'string' || !item._id.trim() || typeof item.title !== 'string' || !item.title.trim())) {
    throw new Error('La respuesta de reportes cercanos no es válida. Vuelve a consultar.');
  }
  return value.map(({_id, title, status, createdAt}) => ({
    _id, title,
    ...(typeof status === 'string' && status ? {status} : {}),
    ...(typeof createdAt === 'string' && Number.isFinite(Date.parse(createdAt)) ? {createdAt} : {}),
  }));
}

function createNearbySearchController(onChange) {
  let generation = 0;
  const emptyState = () => ({items: [], loading: false, searched: false, error: ''});

  return {
    invalidate() {
      generation += 1;
      onChange(emptyState());
    },

    async search(criteria, load) {
      const requestId = ++generation;
      onChange({...emptyState(), loading: true});
      try {
        const items = parseNearbyResults(await load(criteria));
        if (requestId !== generation) return false;
        onChange({items, loading: false, searched: true, error: ''});
        return true;
      } catch (error) {
        if (requestId !== generation) return false;
        const message = error instanceof Error ? error.message : 'No se pudieron consultar reportes cercanos.';
        onChange({
          ...emptyState(),
          error: message,
        });
        throw error instanceof Error ? error : new Error(message);
      }
    },
  };
}

module.exports = {createNearbySearchController, parseNearbyResults};
