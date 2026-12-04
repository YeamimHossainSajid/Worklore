import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { execute } from '../domain/commands';
import { createSeed } from '../domain/seed';
import { projectView } from '../domain/access';
import { loadWorkspace } from '../domain/persistence';
import { STORAGE_KEY } from '../store/WorkloreContext';

const manager = { projectId: 'proj-alpha', role: 'Manager' as const };
beforeEach(() => window.history.replaceState(null, '', '/'));
describe('independent review regressions', () => {
  it.each([
    'Do not move TASK-101 to 2027-05-01',
    'Compare TASK-101 and TASK-102 due 2027-05-01',
    'TASK-101 due 2027-05-011',
    'We discussed TASK-101',
  ])('does not turn ambiguous text into an approval-ready change: %s', (content) => {
    const result = execute(createSeed(), manager, {
      type: 'transcript',
      input: { title: 'Notes', content, meetingDate: '2026-12-04' },
    });
    const added = result.state.proposals.filter((p) => p.sourceId === result.recordId);
    expect(added.every((p) => p.proposalState === 'Needs Clarification')).toBe(true);
    expect(result.state.tasks).toEqual(createSeed().tasks);
  });
  it('keeps pending deadline signals and generated messages consistent with edited values', () => {
    let state = execute(createSeed(), manager, {
      type: 'edit',
      id: 'PROP-201',
      values: { dueDate: '2026-12-25' },
    }).state;
    const alert = projectView(state, manager).alerts.find((a) => a.id === 'DET-04')!;
    expect(alert.impact).toContain('2026-12-25');
    expect(alert.impact).not.toContain('2026-12-20');
    const draft = execute(state, manager, { type: 'alertDraft', id: alert.id, kind: 'Email' });
    expect(draft.state.outbox.at(-1)?.body).toContain('2026-12-25');
    state = execute(state, manager, {
      type: 'edit',
      id: 'PROP-201',
      values: { dueDate: '2026-12-18' },
    }).state;
    expect(projectView(state, manager).alerts.some((a) => a.id === 'DET-04')).toBe(false);
  });
  it('invalidates people drafts when a newly assigned task changes the summary', () => {
    const draft = execute(createSeed(), manager, {
      type: 'employeeDraft',
      id: 'EMP-01',
      action: 'Check-in',
    });
    let state = execute(draft.state, manager, { type: 'ready', id: draft.recordId! }).state;
    state = execute(state, manager, {
      type: 'edit',
      id: 'PROP-202',
      values: { owner: 'Nadia Rahman' },
    }).state;
    state = execute(state, manager, { type: 'approve', id: 'PROP-202' }).state;
    expect(execute(state, manager, { type: 'send', id: draft.recordId! }).ok).toBe(false);
    expect(projectView(state, manager).outbox.find((o) => o.id === draft.recordId)?.stale).toBe(
      true,
    );
  });
  it('does not clear unresolved sync failure when pulling other Jira progress', () => {
    const state = createSeed();
    const result = execute(state, manager, { type: 'pull', id: 'PM-JIRA' });
    expect(result.ok).toBe(true);
    expect(result.state.tasks.find((t) => t.id === 'TASK-103')).toEqual(
      state.tasks.find((t) => t.id === 'TASK-103'),
    );
    expect(result.message).toMatch(/1.*skipped/i);
  });
  it('hides obsolete unsent message copy and offers a current replacement', async () => {
    let state = execute(createSeed(), manager, { type: 'ready', id: 'OUT-03' }).state;
    state = execute(state, manager, { type: 'approve', id: 'PROP-201' }).state;
    const stale = projectView(state, manager).outbox.find((o) => o.id === 'OUT-03')!;
    expect(stale.state).not.toBe('Ready to Send');
    expect(stale.body).not.toContain('2026-12-18');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.history.replaceState(
      null,
      '',
      '/#/workspace?project=proj-alpha&tab=outbox&kind=outbox&id=OUT-03',
    );
    render(<App />);
    expect(screen.queryByLabelText('Message')).not.toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Prepare fresh draft' }));
    expect((screen.getByLabelText('Message') as HTMLTextAreaElement).value).toContain('2026-12-20');
  });
  it('distinguishes proposed graph supersession from an applied decision', async () => {
    window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=graph');
    render(<App />);
    await userEvent
      .setup()
      .click(
        screen.getByRole('button', { name: /PROP-201.*Finalize Q4 Compliance Audit Checklist/ }),
      );
    expect(screen.getByText(/would be superseded by/)).toBeVisible();
    expect(screen.queryByText(/^Incoming · superseded by$/)).not.toBeInTheDocument();
  });
  it('recovers malformed source metadata and an empty stored value visibly', () => {
    const state = createSeed();
    (state.sources[0] as unknown as { uploadedAt: number }).uploadedAt = 12;
    expect(loadWorkspace({ getItem: () => JSON.stringify(state) }, 'test').warning).toMatch(
      /invalid|recover/i,
    );
    expect(loadWorkspace({ getItem: () => '' }, 'test').warning).toMatch(/recover/i);
  });
  it('retains the entered meeting date as source provenance', () => {
    const result = execute(createSeed(), manager, {
      type: 'transcript',
      input: {
        title: 'Older meeting',
        content: 'TASK-101 due 2027-05-01',
        meetingDate: '2026-11-30',
      },
    });
    expect(result.state.sources.find((s) => s.id === result.recordId)).toMatchObject({
      meetingDate: '2026-11-30',
    });
  });
  it('keeps manual PDF transcription provenance visible after saving', async () => {
    window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=knowledge');
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add source' }));
    await user.upload(
      screen.getByLabelText('Upload source file'),
      new File(['pdf'], 'signed-record.pdf', { type: 'application/pdf' }),
    );
    await user.click(screen.getByRole('button', { name: 'Use pasted text' }));
    await user.type(screen.getByLabelText('Source text'), 'Verified manual passage.');
    await user.click(screen.getByRole('button', { name: 'Save source' }));
    expect(screen.getByText(/Manual transcription of signed-record.pdf/)).toBeVisible();
  });
});
