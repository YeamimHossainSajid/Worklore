import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WorkloreProvider, useWorklore, STORAGE_KEY } from '../store/WorkloreContext';
import { createSeed } from '../domain/seed';
import { execute } from '../domain/commands';
import { projectView } from '../domain/access';
import { query } from '../domain/projections';

const manager = { projectId: 'proj-alpha', role: 'Manager' as const };
const member = { ...manager, role: 'Member' as const };
describe('access and derived state', () => {
  it('Beta answers never contain Alpha records', () => {
    const answer = query(
      createSeed(),
      { ...manager, projectId: 'proj-beta' },
      'What changed about the deadline?',
    );
    expect(answer.status).toBe('Insufficient Evidence');
    expect(answer.answer).not.toContain('TASK-101');
  });
  it('switching to Member removes restricted answers and every dependent record', () => {
    const { result } = renderHook(() => useWorklore(), { wrapper: WorkloreProvider });
    act(() => result.current.askQuestion('Show financial risks'));
    act(() => result.current.setRole('Member'));
    expect(
      JSON.stringify({
        answers: result.current.qaHistory,
        tasks: result.current.tasks,
        alerts: result.current.alerts,
        outbox: result.current.outbox,
        people: result.current.employees,
      }),
    ).not.toMatch(/BDT|SOC2 Penetration/);
  });
  it('a public proposal with restricted prior evidence remains restricted', () => {
    const s = createSeed();
    s.proposals.find((p) => p.id === 'PROP-201')!.priorEvidence = {
      sourceId: 'SRC-03',
      locator: 'section 1',
      excerpt: 'BDT 100',
    };
    expect(projectView(s, member).proposals.some((p) => p.id === 'PROP-201')).toBe(false);
  });
  it('removing evidence hides descendants and cached answers without rewriting outcomes', () => {
    let s = createSeed();
    s = execute(s, manager, { type: 'approve', id: 'PROP-201', expectedRevision: 1 }).state;
    s.qaByProject['proj-alpha'] = [query(s, manager, 'What changed?')];
    const historical = structuredClone(s.traces);
    const result = execute(s, manager, { type: 'removeSource', id: 'SRC-02' });
    expect(result.ok).toBe(true);
    const v = projectView(result.state, manager);
    expect(v.tasks.some((t) => t.id === 'TASK-101')).toBe(false);
    expect(v.outbox.some((o) => o.id === 'OUT-03')).toBe(false);
    expect(v.qaHistory).toHaveLength(0);
    expect(result.state.traces).toEqual(historical);
    expect(result.state.sources.find((r) => r.id === 'SRC-02')?.content).toBe('');
  });
  it('active alerts resolve after approval and rejected proposals are not blockers', () => {
    const state = execute(createSeed(), manager, { type: 'approve', id: 'PROP-201' }).state;
    expect(projectView(state, manager).alerts.some((a) => a.id === 'DET-04')).toBe(false);
    const answer = query(state, manager, 'What is blocked?');
    expect(answer.answer).toContain('TASK-104');
    expect(answer.answer).not.toContain('PROP-204');
  });
  it('malformed persisted state recovers visibly without crashing', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schema: 4, sources: [null], tasks: {} }));
    const { result } = renderHook(() => useWorklore(), { wrapper: WorkloreProvider });
    expect(result.current.tasks.length).toBeGreaterThan(0);
    expect(result.current.storageWarning).toMatch(/invalid|recover/i);
  });
  it('reset is confirmed, manager-only and project-scoped', () => {
    const s = createSeed();
    s.sources.push({ ...s.sources[0], id: 'BETA-SRC', projectId: 'proj-beta', title: 'Keep me' });
    expect(execute(s, manager, { type: 'reset' }).ok).toBe(false);
    expect(execute(s, member, { type: 'reset', confirmed: true }).ok).toBe(false);
    const reset = execute(s, manager, { type: 'reset', confirmed: true });
    expect(reset.ok).toBe(true);
    expect(reset.state.sources.find((r) => r.id === 'BETA-SRC')?.title).toBe('Keep me');
  });
  it('blocked browser storage still renders a usable session with a warning', () => {
    const storage = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage denied', 'SecurityError');
    });
    try {
      const { result } = renderHook(() => useWorklore(), { wrapper: WorkloreProvider });
      expect(result.current.tasks.length).toBeGreaterThan(0);
      expect(result.current.storageWarning).toMatch(/unavailable/i);
    } finally {
      storage.mockRestore();
    }
  });
});
