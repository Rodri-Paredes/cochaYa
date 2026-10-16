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

module.exports = {buildAdminChanges, reconcileAdminDraft, snapshotAdminBaseline};
