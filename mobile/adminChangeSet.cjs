function snapshotAdminBaseline(report) {
  return {
    assignee: report?.assignedTo?._id || '',
    team: report?.assignedTeam?._id || '',
    priority: report?.priority || 'medium',
  };
}

function buildAdminChanges(baseline, draft) {
  const assignmentChanged = (draft.assignee || '') !== (baseline.assignee || '') ||
    (draft.team || '') !== (baseline.team || '');
  const priorityChanged = (draft.priority || 'medium') !== (baseline.priority || 'medium');
  const changes = {
    ...(assignmentChanged ? {assignedTo: draft.assignee || '', assignedTeam: draft.team || null} : {}),
    ...(priorityChanged ? {priority: draft.priority || 'medium'} : {}),
  };
  return {assignmentChanged, priorityChanged, hasChanges: assignmentChanged || priorityChanged, changes};
}

function adminActionNote(changes, reason) {
  if (changes.status) {
    const note = (reason || '').trim();
    if (note.length < 3) throw new Error('Escribe el motivo antes de guardar la decisión.');
    return note;
  }
  const assignment = changes.assignedTo !== undefined || changes.assignedTeam !== undefined;
  const priority = changes.priority !== undefined;
  if (assignment && priority) return 'Asignación y cambio de prioridad';
  if (assignment) return 'Asignación de responsable';
  if (priority) return 'Cambio de prioridad';
  throw new Error('No hay cambios para guardar.');
}

function reconcileAdminDraft(baseline, draft, report) {
  const changes = buildAdminChanges(baseline, draft);
  const refreshedBaseline = snapshotAdminBaseline(report);
  return {
    baseline: refreshedBaseline,
    draft: {
      assignee: changes.assignmentChanged ? draft.assignee || '' : refreshedBaseline.assignee,
      team: changes.assignmentChanged ? draft.team || '' : refreshedBaseline.team,
      priority: changes.priorityChanged ? draft.priority || 'medium' : refreshedBaseline.priority,
      reason: draft.reason || '',
    },
  };
}

module.exports = {adminActionNote, buildAdminChanges, reconcileAdminDraft, snapshotAdminBaseline};
