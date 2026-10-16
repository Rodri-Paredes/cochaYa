type OpenNoticeOptions = {
  expectedIncidentId: string;
  loadIncident: () => Promise<unknown>;
  markRead?: () => Promise<unknown>;
  navigate: () => void;
};

export async function openAuthorizedNotice({expectedIncidentId, loadIncident, markRead, navigate}: OpenNoticeOptions): Promise<void> {
  const incident = await loadIncident();
  if (!incident || typeof incident !== 'object' ||
      typeof (incident as {_id?: unknown})._id !== 'string' ||
      (incident as {_id: string})._id !== expectedIncidentId) {
    throw new Error('No se confirmó la incidencia. El aviso sigue disponible; inténtalo nuevamente.');
  }
  if (markRead) await markRead();
  navigate();
}
