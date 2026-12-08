const assert = require('node:assert/strict');
const test = require('node:test');
const {adminActionNote, buildAdminChanges, reconcileAdminDraft} = require('../adminChangeSet.cjs');

test('asignación y prioridad usan descripciones automáticas sin motivo escrito', () => {
  assert.equal(adminActionNote({assignedTo: 'tech-a', assignedTeam: null}, ''), 'Asignación de responsable');
  assert.equal(adminActionNote({priority: 'high'}, ''), 'Cambio de prioridad');
  assert.equal(adminActionNote({assignedTo: 'tech-a', priority: 'high'}, ''), 'Asignación y cambio de prioridad');
});

test('rechazar, cerrar y marcar duplicado requieren motivo explícito', () => {
  for (const status of ['rejected', 'closed', 'duplicate']) {
    assert.throws(() => adminActionNote({status}, ''), /motivo/);
    assert.equal(adminActionNote({status}, '  Motivo real  '), 'Motivo real');
  }
});

test('cambiar solo prioridad no vuelve a enviar el técnico o equipo actual', () => {
  const result = buildAdminChanges(
    {assignee: 'tech-a', team: 'team-a', priority: 'medium'},
    {assignee: 'tech-a', team: 'team-a', priority: 'high'},
  );
  assert.deepEqual(result, {assignmentChanged: false, priorityChanged: true, hasChanges: true, changes: {priority: 'high'}});
});

test('cambiar asignación individual a cuadrilla envía ambos campos y omite prioridad intacta', () => {
  const result = buildAdminChanges(
    {assignee: 'tech-a', team: '', priority: 'medium'},
    {assignee: 'tech-b', team: 'team-b', priority: 'medium'},
  );
  assert.deepEqual(result.changes, {assignedTo: 'tech-b', assignedTeam: 'team-b'});
  assert.equal(result.assignmentChanged, true);
  assert.equal(result.priorityChanged, false);
});

test('pasar de cuadrilla a asignación individual envía explícitamente equipo nulo', () => {
  const result = buildAdminChanges(
    {assignee: 'tech-a', team: 'team-a', priority: 'medium'},
    {assignee: 'tech-a', team: '', priority: 'medium'},
  );
  assert.deepEqual(result.changes, {assignedTo: 'tech-a', assignedTeam: null});
});

test('no genera una operación de gestión si no cambió prioridad ni asignación', () => {
  const result = buildAdminChanges(
    {assignee: 'tech-a', team: 'team-a', priority: 'medium'},
    {assignee: 'tech-a', team: 'team-a', priority: 'medium'},
  );
  assert.equal(result.hasChanges, false);
  assert.deepEqual(result.changes, {});
});

test('tras conflicto preserva solo cambios deliberados y adopta la nueva versión del resto', () => {
  const result = reconcileAdminDraft(
    {assignee: 'tech-a', team: 'team-a', priority: 'medium'},
    {assignee: 'tech-a', team: 'team-a', priority: 'high', reason: 'Elevar prioridad'},
    {assignedTo: {_id: 'tech-b'}, assignedTeam: {_id: 'team-b'}, priority: 'low'},
  );
  assert.deepEqual(result.baseline, {assignee: 'tech-b', team: 'team-b', priority: 'low'});
  assert.deepEqual(result.draft, {assignee: 'tech-b', team: 'team-b', priority: 'high', reason: 'Elevar prioridad'});
});

test('tras conflicto conserva la asignación que el administrador cambió y el motivo', () => {
  const result = reconcileAdminDraft(
    {assignee: 'tech-a', team: '', priority: 'medium'},
    {assignee: 'tech-b', team: 'team-b', priority: 'medium', reason: 'Reasignación solicitada'},
    {assignedTo: {_id: 'tech-c'}, assignedTeam: {_id: 'team-c'}, priority: 'medium'},
  );
  assert.deepEqual(result.baseline, {assignee: 'tech-c', team: 'team-c', priority: 'medium'});
  assert.deepEqual(result.draft, {assignee: 'tech-b', team: 'team-b', priority: 'medium', reason: 'Reasignación solicitada'});
});
