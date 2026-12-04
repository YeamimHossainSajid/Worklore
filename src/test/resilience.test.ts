import { describe, expect, it } from 'vitest';
import { execute } from '../domain/commands';
import { createSeed } from '../domain/seed';
import { isOpen } from '../domain/model';
import { projectView } from '../domain/access';
import { loadWorkspace } from '../domain/persistence';

const manager = { projectId: 'proj-alpha', role: 'Manager' as const };
describe('revision and evidence freshness', () => {
  it('refreshes a pending proposal after a concurrent approved amendment', () => {
    let s = createSeed();
    const other = execute(s, manager, {
      type: 'edit',
      id: 'DEC-001',
      values: { dueDate: '2026-12-21' },
    });
    s = execute(other.state, manager, { type: 'approve', id: other.recordId! }).state;
    expect(execute(s, manager, { type: 'approve', id: 'PROP-201' }).ok).toBe(false);
    const refresh = execute(s, manager, { type: 'retry', id: 'PROP-201' });
    expect(refresh.ok).toBe(true);
    expect(refresh.state.tasks).toEqual(s.tasks);
    expect(isOpen(refresh.state.proposals.find((p) => p.id === 'PROP-201')!)).toBe(false);
    const fresh = refresh.state.proposals.find((p) => p.id === refresh.recordId)!;
    expect(fresh.currentApprovedValues?.dueDate).toBe('2026-12-21');
    expect(execute(refresh.state, manager, { type: 'approve', id: fresh.id }).ok).toBe(true);
  });
  it('resolves a failed historical decision after its new amendment is approved', () => {
    const retry = execute(createSeed(), manager, { type: 'retry', id: 'DEC-003' });
    const approved = execute(retry.state, manager, { type: 'approve', id: retry.recordId! });
    expect(approved.ok).toBe(true);
    expect(approved.state.proposals.find((p) => p.id === 'DEC-003')?.executionState).toBe('Failed');
    expect(approved.state.proposals.find((p) => p.id === 'DEC-003')?.validity).toBe('Superseded');
    expect(projectView(approved.state, manager).alerts.some((a) => a.id === 'DET-03')).toBe(false);
    expect(execute(approved.state, manager, { type: 'sync', id: 'TASK-103' }).ok).toBe(true);
  });
  it('invalidates a multi-task people draft when its evidence changes', () => {
    const draft = execute(createSeed(), manager, {
      type: 'employeeDraft',
      id: 'EMP-01',
      action: 'Commendation Email',
    });
    const reviewed = execute(draft.state, manager, { type: 'ready', id: draft.recordId! });
    const changed = execute(reviewed.state, manager, { type: 'approve', id: 'PROP-201' });
    expect(execute(changed.state, manager, { type: 'send', id: draft.recordId! }).ok).toBe(false);
  });
  it('restores a valid persisted workspace with all local decisions', () => {
    const s = execute(createSeed(), manager, { type: 'approve', id: 'PROP-201' }).state;
    const loaded = loadWorkspace({ getItem: () => JSON.stringify(s) }, 'example');
    expect(loaded.warning).toBe('');
    expect(loaded.state).toEqual(s);
  });
});
