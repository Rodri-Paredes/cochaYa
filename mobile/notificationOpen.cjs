async function completeNotificationOpen({incidentId, notificationId, openIncident, markRead, refresh}) {
  const incident = await openIncident(incidentId);
  if (incident === undefined) return false;
  if (!incident || typeof incident !== 'object' || typeof incident._id !== 'string' || incident._id !== String(incidentId)) {
    throw new Error('No se confirmó la incidencia vinculada a este aviso. Inténtalo nuevamente.');
  }
  if (notificationId) await markRead(notificationId);
  await refresh();
  return true;
}

async function openNotificationIncident({responseId, incidentId, notificationId, handledResponses, openIncident, markRead, refresh}) {
  if (handledResponses.has(responseId)) return false;
  handledResponses.add(responseId);
  try {
    const completed = await completeNotificationOpen({incidentId, notificationId, openIncident, markRead, refresh});
    if (!completed) handledResponses.delete(responseId);
    return completed;
  } catch (error) {
    handledResponses.delete(responseId);
    throw error;
  }
}

module.exports = {completeNotificationOpen, openNotificationIncident};
