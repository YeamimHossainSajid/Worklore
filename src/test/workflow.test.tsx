import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WorkloreProvider, useWorklore } from '../store/WorkloreContext';

const mount = () => renderHook(() => useWorklore(), { wrapper: WorkloreProvider });

describe('review integrity regressions', () => {
  it('answers reflect the approved deadline instead of the seeded pending change', () => {
    const { result } = mount();
    act(() => result.current.approveProposal('PROP-201'));
    act(() => result.current.askQuestion('What changed about the deadline?'));
    const answer = result.current.qaHistory.at(-1)!;
    expect(answer.answer).toContain('2026-12-20');
    expect(answer.answer).not.toMatch(/awaiting review/i);
  });

  it('editing an approved decision creates an amendment and keeps its history immutable', () => {
    const { result } = mount();
    const original = structuredClone(result.current.proposals.find((p) => p.id === 'DEC-001'));
    act(() => result.current.editProposal('DEC-001', { dueDate: '2026-12-25' }));
    expect(result.current.proposals.find((p) => p.id === 'DEC-001')).toEqual(original);
    expect(
      result.current.proposals.some(
        (p) => p.id !== 'DEC-001' && p.proposedValues.dueDate === '2026-12-25',
      ),
    ).toBe(true);
  });

  it('retrying a stale decision requires a new review and does not overwrite the task', () => {
    const { result } = mount();
    const original = structuredClone(result.current.tasks.find((t) => t.id === 'TASK-103'));
    act(() => result.current.retryExecution('DEC-003'));
    expect(result.current.tasks.find((t) => t.id === 'TASK-103')).toEqual(original);
    expect(
      result.current.proposals.some(
        (p) =>
          p.id !== 'DEC-003' &&
          p.targetTaskId === 'TASK-103' &&
          p.proposalState === 'Awaiting Review',
      ),
    ).toBe(true);
  });

  it('cannot approve a proposal after clearing its owner', () => {
    const { result } = mount();
    act(() => result.current.editProposal('PROP-201', { owner: null }));
    act(() => result.current.approveProposal('PROP-201'));
    expect(result.current.proposals.find((p) => p.id === 'PROP-201')?.executionState).not.toBe(
      'Applied',
    );
  });
});
