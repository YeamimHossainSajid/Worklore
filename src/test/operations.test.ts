import { describe, expect, it } from 'vitest';
import { execute } from '../domain/commands';
import { createSeed } from '../domain/seed';
import { projectView } from '../domain/access';

const manager = { projectId: 'proj-alpha', role: 'Manager' as const };
describe('honest ingestion and communication', () => {
  it('PDF uploads are explicitly unsupported and contain no fabricated content', () => {
    const r = execute(createSeed(), manager, {
      type: 'addSource',
      input: { title: 'contract.pdf', kind: 'pdf', visibility: 'Project Members', content: '' },
    });
    expect(r.ok).toBe(true);
    const source = r.state.sources.find((s) => s.id === r.recordId)!;
    expect(source.ingestionStatus).toBe('Unsupported Scanned File');
    expect(source.content).toBe('');
  });
  it('extracts explicit ISO dates of any year and preserves original line positions', () => {
    const r = execute(createSeed(), manager, {
      type: 'transcript',
      input: {
        title: 'New year',
        meetingDate: '2026-12-04',
        content: 'Agenda\n\nNew task: "Prepare report" owner: Nadia Rahman due 2027-01-10',
      },
    });
    expect(r.count).toBe(1);
    const p = r.state.proposals.at(-1)!;
    expect(p.sourceLocator).toContain('line 3');
    expect(p.proposedValues.dueDate).toBe('2027-01-10');
    expect(p.proposedValues.owner).toBe('Nadia Rahman');
  });
  it('does not turn unrelated text into a task or infer an unknown owner', () => {
    const noTask = execute(createSeed(), manager, {
      type: 'transcript',
      input: {
        title: 'Notes',
        meetingDate: '2026-12-04',
        content: 'Nice weather. See you next week.',
      },
    });
    expect(noTask.ok).toBe(true);
    expect(noTask.count).toBe(0);
    const unknown = execute(createSeed(), manager, {
      type: 'transcript',
      input: {
        title: 'Notes',
        meetingDate: '2026-12-04',
        content: 'New task: "Report" owner: Unknown Person due 2027-02-30',
      },
    });
    expect(unknown.count).toBe(1);
    expect(unknown.state.proposals.at(-1)?.uncertaintyFlags).toEqual(
      expect.arrayContaining(['Missing Owner', 'Ambiguous Date']),
    );
  });
  it('cannot copy a restricted task into a public proposal', () => {
    const r = execute(
      createSeed(),
      { ...manager, role: 'Member' },
      {
        type: 'transcript',
        input: { title: 'Public', meetingDate: '2026-12-04', content: 'TASK-104 due 2027-01-10' },
      },
    );
    expect(r.ok).toBe(true);
    expect(r.count).toBe(0);
    expect(
      JSON.stringify(projectView(r.state, { ...manager, role: 'Member' }).proposals),
    ).not.toContain('SOC2');
  });
  it('seed names and citations agree with approved tasks', () => {
    const s = createSeed();
    expect(s.proposals.find((p) => p.id === 'DEC-001')?.proposedValues.owner).toBe(
      s.tasks.find((t) => t.id === 'TASK-101')?.fields.owner,
    );
    expect(s.sources[0].content).toContain('Nadia Rahman');
    expect(s.outbox.find((o) => o.id === 'OUT-03')?.body).not.toMatch(/Linear|LIN-401/);
  });
  it('requires a review, invalidates it on edit, and sends at most once', () => {
    let s = createSeed();
    expect(execute(s, manager, { type: 'send', id: 'OUT-02' }).ok).toBe(false);
    s = execute(s, manager, { type: 'ready', id: 'OUT-02' }).state;
    expect(s.outbox.find((o) => o.id === 'OUT-02')?.state).toBe('Ready to Send');
    s = execute(s, manager, {
      type: 'updateOutbox',
      id: 'OUT-02',
      values: { body: 'Edited message' },
    }).state;
    expect(s.outbox.find((o) => o.id === 'OUT-02')?.state).toBe('Draft');
    expect(execute(s, manager, { type: 'send', id: 'OUT-02' }).ok).toBe(false);
    s = execute(s, manager, { type: 'ready', id: 'OUT-02' }).state;
    s = execute(s, manager, { type: 'send', id: 'OUT-02' }).state;
    expect(s.outbox.find((o) => o.id === 'OUT-02')?.attempts).toHaveLength(1);
    expect(execute(s, manager, { type: 'send', id: 'OUT-02' }).ok).toBe(false);
  });
  it('blocks an outdated reminder after a task changes and can create a fresh draft', () => {
    let s = execute(createSeed(), manager, { type: 'ready', id: 'OUT-03' }).state;
    s = execute(s, manager, { type: 'approve', id: 'PROP-201' }).state;
    expect(execute(s, manager, { type: 'send', id: 'OUT-03' }).ok).toBe(false);
    const fresh = execute(s, manager, { type: 'taskDraft', id: 'TASK-101' });
    expect(fresh.ok).toBe(true);
    expect(fresh.state.outbox.at(-1)?.body).toContain('2026-12-20');
    expect(fresh.state.outbox.at(-1)?.recipient).toBe('Nadia Rahman');
  });
  it('scopes simulated progress pulls by connector, project and role', () => {
    const s = createSeed();
    expect(
      execute(s, { ...manager, projectId: 'proj-beta' }, { type: 'pull', id: 'PM-JIRA' }).ok,
    ).toBe(false);
    expect(execute(s, { ...manager, role: 'Member' }, { type: 'pull', id: 'PM-JIRA' }).ok).toBe(
      false,
    );
    const r = execute(s, manager, { type: 'pull', id: 'PM-CLICKUP' });
    expect(r.ok).toBe(true);
    expect(r.state.tasks.find((t) => t.id === 'TASK-101')).toEqual(
      s.tasks.find((t) => t.id === 'TASK-101'),
    );
    expect(r.state.tasks.find((t) => t.id === 'TASK-102')?.pmSync.lastSyncedAt).not.toBe(
      s.tasks.find((t) => t.id === 'TASK-102')?.pmSync.lastSyncedAt,
    );
  });
  it('rejects stale revision approval and repeated task creation', () => {
    let s = execute(createSeed(), manager, {
      type: 'edit',
      id: 'PROP-202',
      values: { owner: 'Nadia Rahman' },
    }).state;
    expect(execute(s, manager, { type: 'approve', id: 'PROP-202', expectedRevision: 1 }).ok).toBe(
      false,
    );
    s = execute(s, manager, { type: 'approve', id: 'PROP-202', expectedRevision: 2 }).state;
    const before = s.tasks.length;
    const twice = execute(s, manager, { type: 'approve', id: 'PROP-202', expectedRevision: 2 });
    expect(twice.ok).toBe(false);
    expect(twice.state.tasks).toHaveLength(before);
  });
});
