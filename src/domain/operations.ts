import type { OutboxItem, Proposal } from '../types';
import { draftEvidenceVersion, projectView, sourceDependencies } from './access';
import { extractProposals } from './ingestion';
import {
  newId,
  stamp,
  validDate,
  type Actor,
  type Command,
  type Result,
  type WorkspaceState,
} from './model';

export function operations(state: WorkspaceState, actor: Actor, cmd: Command): Result | null {
  const s = structuredClone(state);
  const v = projectView(s, actor);
  const fail = (message: string): Result => ({ state, ok: false, message });
  const done = (message: string, recordId?: string, count?: number): Result => ({
    state: s,
    ok: true,
    message,
    recordId,
    count,
  });
  if (cmd.type === 'addSource' || cmd.type === 'transcript') {
    const input = cmd.input;
    if (!input.title.trim()) return fail('Give this source a title.');
    if (input.content.length > 100_000)
      return fail('This demo accepts up to 100,000 characters per source.');
    const pdf = cmd.type === 'addSource' && cmd.input.kind === 'pdf';
    if (!pdf && !input.content.trim()) return fail('Add source text first.');
    if (cmd.type === 'transcript' && !validDate(cmd.input.meetingDate))
      return fail('Enter a valid meeting date.');
    if (actor.role === 'Member' && input.visibility === 'Manager / Restricted')
      return fail('Only a Manager can add restricted sources.');
    const source = {
      id: newId('SRC'),
      projectId: actor.projectId,
      title: input.title.trim(),
      locator: `${input.title.trim()} · lines 1–${input.content.split('\n').length}`,
      version: 'v1.0',
      uploadedAt: stamp(),
      uploadedBy: actor.role === 'Manager' ? 'Elena Vance' : 'Nadia Rahman',
      visibility: input.visibility ?? 'Project Members',
      ingestionStatus: pdf ? ('Unsupported Scanned File' as const) : ('Ready' as const),
      kind: cmd.type === 'transcript' ? ('transcript' as const) : cmd.input.kind,
      content: pdf ? '' : input.content,
      meetingDate: cmd.type === 'transcript' ? cmd.input.meetingDate : undefined,
      transcriptionOf: cmd.type === 'addSource' ? cmd.input.transcriptionOf : undefined,
      errorDetail: pdf
        ? 'PDF parsing and OCR are not implemented in this demo. Paste a verified transcription or upload TXT / Markdown.'
        : undefined,
    };
    s.sources.push(source);
    const proposals = cmd.type === 'transcript' ? extractProposals(s, actor, source) : [];
    s.proposals.push(...proposals);
    return done(
      cmd.type === 'transcript'
        ? `Transcript saved. ${proposals.length} explicit task proposal(s) prepared by the demo parser; review each one. No implicit commitments were invented.`
        : pdf
          ? 'PDF recorded as unsupported. No text or proposals were fabricated.'
          : 'Source saved. Open it to prepare a baseline proposal.',
      source.id,
      proposals.length,
    );
  }
  if (actor.role !== 'Manager') return null;
  if (cmd.type === 'baseline') {
    const i = cmd.input;
    const source = v.sources.find(
      (src) => src.id === i.sourceId && src.ingestionStatus === 'Ready',
    );
    if (!source || !i.passage.trim() || !source.content.includes(i.passage.trim()))
      return fail('Select an exact passage from an available source.');
    if (!i.title.trim() || !i.owner.trim() || !validDate(i.dueDate))
      return fail('Title, explicit owner and a valid due date are required.');
    const p: Proposal = {
      id: newId('PROP'),
      projectId: actor.projectId,
      revision: 1,
      sourceId: source.id,
      sourceLocator: `${source.title} · selected passage`,
      citedPassage: i.passage.trim(),
      operation: 'create_task',
      targetTaskId: null,
      targetTaskVersionAtProposal: null,
      currentApprovedValues: null,
      proposedValues: {
        title: i.title.trim(),
        owner: i.owner.trim(),
        dueDate: i.dueDate,
        status: 'Not Started',
      },
      uncertaintyFlags: [],
      proposalState: 'Awaiting Review',
      executionState: 'Pending',
      validity: 'Current',
      createdAt: stamp(),
      updatedAt: stamp(),
    };
    s.proposals.push(p);
    return done('Baseline proposal prepared. Approve it in Review & tasks.', p.id);
  }
  if (cmd.type === 'sync' || cmd.type === 'pull') {
    const connector =
      cmd.type === 'pull'
        ? v.pmConnectors.find((c) => c.id === cmd.id)
        : v.pmConnectors.find((c) => c.tool === v.tasks.find((t) => t.id === cmd.id)?.pmSync.tool);
    if (!connector || connector.connectionStatus === 'Disconnected')
      return fail('No simulated connector is available for this project.');
    const matchingTasks = v.tasks.filter((t) =>
      cmd.type === 'sync' ? t.id === cmd.id : t.pmSync.tool === connector.tool,
    );
    if (!matchingTasks.length) return fail('No available tasks match this connector.');
    const tasks = matchingTasks.filter(
      (t) =>
        !v.proposals.some(
          (p) =>
            p.targetTaskId === t.id && p.executionState === 'Failed' && p.validity === 'Current',
        ),
    );
    const skipped = matchingTasks.length - tasks.length;
    if (!tasks.length) return fail('Review the failed update before syncing this task.');
    s.tasks = s.tasks.map((t) => {
      if (!tasks.some((match) => match.id === t.id)) return t;
      const progress =
        cmd.type === 'pull' && t.pmSync.externalProgress === 'In Review'
          ? ('Done' as const)
          : t.pmSync.externalProgress;
      const changed = progress === 'Done' && t.fields.status !== 'Done';
      return {
        ...t,
        version: t.version + (changed ? 1 : 0),
        fields: changed ? { ...t.fields, status: 'Done' } : t.fields,
        lastUpdatedAt: changed ? stamp() : t.lastUpdatedAt,
        pmSync: {
          ...t.pmSync,
          status: 'Synced',
          syncError: undefined,
          externalProgress: progress,
          lastSyncedAt: stamp(),
        },
      };
    });
    s.pmConnectors = s.pmConnectors.map((c) =>
      c.id === connector.id ? { ...c, lastSyncAt: stamp() } : c,
    );
    return done(
      `${connector.tool} ${cmd.type === 'pull' ? 'progress pull' : 'sync'} simulated for ${tasks.length} task(s). ${skipped} task(s) skipped because a failed update requires review. No external API was called.`,
    );
  }
  if (cmd.type === 'taskDraft' || cmd.type === 'alertDraft' || cmd.type === 'employeeDraft') {
    let draft: OutboxItem;
    const common = {
      id: newId('OUT'),
      projectId: actor.projectId,
      recipientRole: 'Member',
      state: 'Draft' as const,
      attempts: [],
    };
    if (cmd.type === 'taskDraft') {
      const task = v.tasks.find((t) => t.id === cmd.id);
      if (!task) return fail('Task is unavailable.');
      draft = {
        ...common,
        kind: 'Reminder',
        recipient: task.fields.owner ?? '',
        subject: `Task reminder: ${task.fields.title}`,
        body: `Hi ${task.fields.owner ?? 'team'},\n\n${task.id} (${task.pmSync.externalId}) is ${task.fields.status.toLowerCase()}. Its approved due date is ${task.fields.dueDate}. Please confirm the next step.\n\nBased on approved task version ${task.version}.`,
        citations: [task.id],
        sourceIds: sourceDependencies(s, task.id),
        linkedTaskId: task.id,
        taskVersion: task.version,
        restricted: task.restricted,
      };
    } else if (cmd.type === 'alertDraft') {
      const alert = v.alerts.find((a) => a.id === cmd.id);
      if (!alert) return fail('This alert has resolved or is unavailable.');
      const task = v.tasks.find((t) => t.id === alert.linkedTaskId);
      draft = {
        ...common,
        kind: cmd.kind,
        recipient: alert.affectedOwner,
        subject: `Follow up: ${alert.title}`,
        body: `${alert.impact}\n\nPlease review the cited evidence and confirm the next action. This is a flagged issue, not a verified legal or financial conclusion.`,
        citations: [alert.id],
        sourceIds: sourceDependencies(s, alert.id),
        linkedAlertId: alert.id,
        linkedTaskId: task?.id,
        taskVersion: task?.version,
        restricted: alert.restricted,
      };
    } else {
      const employee = v.employees.find((e) => e.id === cmd.id);
      if (!employee) return fail('Person is unavailable.');
      const tasks = v.tasks.filter((t) => t.fields.owner === employee.name);
      const refs = tasks.map((t) => t.id);
      if (!refs.length)
        return fail('There is not enough visible project evidence to draft this message.');
      draft = {
        ...common,
        kind: 'Email',
        recipient: employee.name,
        employeeId: employee.id,
        employeeAction: cmd.action,
        subject: `${cmd.action}: ${employee.name}`,
        body: `Hi ${employee.name},\n\n${employee.valueSummary}\n\nLet us discuss ${cmd.action.toLowerCase()} using the linked project records. Please add your context before we decide on any action.`,
        citations: refs,
        sourceIds: [...new Set(refs.flatMap((id) => sourceDependencies(s, id)))],
      };
    }
    draft.evidenceVersion = draftEvidenceVersion(s, actor, draft);
    s.outbox.push(draft);
    return done(
      'Draft prepared. Review the recipient, evidence and text before simulated sending.',
      draft.id,
    );
  }
  if (cmd.type === 'updateOutbox' || cmd.type === 'ready' || cmd.type === 'send') {
    const item = v.outbox.find((o) => o.id === cmd.id);
    if (!item) return fail('Draft is unavailable.');
    const o = s.outbox.find((o) => o.id === cmd.id)!;
    if (o.state === 'Sent')
      return fail('This message was already sent in the simulation. Its history is immutable.');
    const task = v.tasks.find((t) => t.id === o.linkedTaskId);
    const stale =
      (!!o.linkedTaskId && (!task || task.version !== o.taskVersion)) ||
      o.evidenceVersion !== draftEvidenceVersion(s, actor, o);
    if (cmd.type === 'updateOutbox') {
      for (const key of ['recipient', 'subject', 'body'] as const)
        if (cmd.values[key] !== undefined) o[key] = cmd.values[key]!;
      o.state = 'Draft';
      o.reviewedAt = undefined;
      o.errorDetail = undefined;
      return done('Draft updated. Review is required again.', o.id);
    }
    if (stale)
      return fail(
        'Supporting evidence changed after this draft was created. Prepare a fresh draft from the current task, person or risk signal.',
      );
    if (!o.recipient.trim() || !o.subject.trim() || !o.body.trim())
      return fail('Recipient, subject and body are required.');
    if (cmd.type === 'ready') {
      o.state = 'Ready to Send';
      o.reviewedAt = stamp();
      o.errorDetail = undefined;
      return done('Draft reviewed and ready for simulated sending.', o.id);
    }
    if (o.state !== 'Ready to Send' || !o.reviewedAt)
      return fail('Review this draft before sending.');
    o.state = cmd.fail ? 'Failed' : 'Sent';
    o.errorDetail = cmd.fail ? 'Simulated delivery failure. Review and retry.' : undefined;
    o.sentAt = cmd.fail ? undefined : stamp();
    o.attempts = [
      ...(o.attempts ?? []),
      { timestamp: stamp(), outcome: cmd.fail ? 'Failed' : 'Sent' },
    ];
    return done(
      cmd.fail
        ? 'Delivery failure simulated. Nothing was sent externally.'
        : 'Marked sent in this local simulation. No email was delivered.',
      o.id,
    );
  }
  return null;
}
