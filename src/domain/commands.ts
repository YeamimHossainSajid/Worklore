import type { InternalTask, Proposal, TaskFields, UncertaintyFlag } from '../types';
import { projectView } from './access';
import { createSeed } from './seed';
import { operations } from './operations';
import {
  isOpen,
  newId,
  stamp,
  validDate,
  type Actor,
  type Command,
  type Result,
  type WorkspaceState,
} from './model';

function flagsFor(values: Partial<TaskFields>, p: Proposal): UncertaintyFlag[] {
  return [
    ...p.uncertaintyFlags.filter((f) => f !== 'Missing Owner' && f !== 'Ambiguous Date'),
    ...(!values.owner?.trim() ? ['Missing Owner' as const] : []),
    ...(!validDate(values.dueDate) ? ['Ambiguous Date' as const] : []),
  ];
}

export function execute(state: WorkspaceState, actor: Actor, command: Command): Result {
  const fail = (message: string): Result => ({ state, ok: false, message });
  const handled = operations(state, actor, command);
  if (handled) return handled;
  if (actor.role !== 'Manager' && command.type !== 'edit')
    return fail('Manager review is required for this action.');
  const v = projectView(state, actor);
  if (command.type === 'reset') {
    if (!command.confirmed) return fail('Confirm reset of this project first.');
    const seed = createSeed();
    const merge = <T extends { projectId?: string }>(current: T[], sample: T[]) => [
      ...current.filter((r) => r.projectId !== actor.projectId),
      ...sample.filter((r) => r.projectId === actor.projectId),
    ];
    return {
      ok: true,
      message: 'This project was reset. Other projects are unchanged.',
      state: {
        ...state,
        sources: merge(state.sources, seed.sources),
        tasks: merge(state.tasks, seed.tasks),
        proposals: merge(state.proposals, seed.proposals),
        alerts: merge(state.alerts, seed.alerts),
        outbox: merge(state.outbox, seed.outbox),
        traces: merge(state.traces, seed.traces),
        employees: merge(state.employees, seed.employees),
        pmConnectors: merge(state.pmConnectors, seed.pmConnectors),
        qaByProject: { ...state.qaByProject, [actor.projectId]: [] },
      },
    };
  }
  if (command.type === 'removeSource') {
    if (!v.sources.some((src) => src.id === command.id)) return fail('Source is unavailable.');
    return {
      ok: true,
      message:
        'Source removed. Dependent records are no longer available; historical outcomes are retained.',
      state: {
        ...state,
        sources: state.sources.map((src) =>
          src.id === command.id
            ? { ...src, content: '', title: 'Removed source', removed: true, removedAt: stamp() }
            : src,
        ),
      },
    };
  }
  if (!['edit', 'approve', 'reject', 'retry'].includes(command.type))
    return fail('This action is not available yet.');
  if (!('id' in command)) return fail('Record required.');
  const found = v.proposals.find((p) => p.id === command.id);
  if (!found || found.redacted) return fail('Record is unavailable in this project or role.');
  if (actor.role !== 'Manager' && !isOpen(found))
    return fail('Members may edit current unfinalized drafts only.');
  const s = structuredClone(state);
  const p = s.proposals.find((p) => p.id === found.id)!;
  const task = s.tasks.find((t) => t.id === p.targetTaskId && t.projectId === actor.projectId);
  const done = (message: string, recordId = p.id): Result => ({
    state: s,
    ok: true,
    message,
    recordId,
  });
  if (
    'expectedRevision' in command &&
    command.expectedRevision !== undefined &&
    p.revision !== command.expectedRevision
  )
    return fail('This proposal has changed. Reopen it and review the latest revision.');

  if (command.type === 'edit' || command.type === 'retry') {
    const stalePending = isOpen(p) && !!task && task.version !== p.targetTaskVersionAtProposal;
    if (
      command.type === 'retry' &&
      (p.validity !== 'Current' ||
        (!stalePending && (p.proposalState !== 'Approved' || p.executionState !== 'Failed')))
    )
      return fail(
        'Only failed approved updates or stale pending proposals can be prepared for another review.',
      );
    const base = task?.fields ?? p.currentApprovedValues ?? {};
    const values = { ...p.proposedValues, ...(command.type === 'edit' ? command.values : {}) };
    const flags = flagsFor({ ...base, ...values }, p);
    const finalized = !isOpen(p);
    if (finalized || command.type === 'retry') {
      const existing = s.proposals.find((other) => other.amendsId === p.id && isOpen(other));
      if (existing)
        return fail(`An open amendment already exists: ${existing.id}. Review that amendment.`);
      const amendment: Proposal = {
        ...p,
        id: newId('PROP'),
        revision: 1,
        amendsId: p.id,
        operation: task ? 'update_task' : 'create_task',
        targetTaskVersionAtProposal: task?.version ?? null,
        currentApprovedValues: task ? { ...task.fields } : null,
        proposedValues: values,
        uncertaintyFlags: flags,
        proposalState: flags.length ? 'Needs Clarification' : 'Awaiting Review',
        executionState: flags.length ? 'Blocked' : 'Pending',
        validity: 'Current',
        reviewerName: undefined,
        reviewerRole: undefined,
        reviewedAt: undefined,
        reviewNote: undefined,
        executionError: undefined,
        supersededByDecisionId: undefined,
        supersedesDecisionId: task?.approvingDecisionId ?? undefined,
        revisionHistory: [],
        createdAt: stamp(),
        updatedAt: stamp(),
      };
      s.proposals.push(amendment);
      if (stalePending) {
        p.validity = 'Superseded';
        p.supersededByDecisionId = amendment.id;
      }
      return done(
        'New amendment prepared. Review the latest task values before approval.',
        amendment.id,
      );
    }
    p.revisionHistory = [
      ...(p.revisionHistory ?? []),
      { revision: p.revision, values: { ...p.proposedValues }, timestamp: p.updatedAt },
    ];
    p.revision += 1;
    p.proposedValues = values;
    p.uncertaintyFlags = flags;
    p.proposalState = flags.length ? 'Needs Clarification' : 'Awaiting Review';
    p.executionState = flags.length ? 'Blocked' : 'Pending';
    p.updatedAt = stamp();
    return done('Revision saved. Review the updated comparison before approving.');
  }
  if (!isOpen(p)) return fail('This decision is finalized. Create an amendment to change it.');
  if (command.type === 'reject') {
    if (!command.note.trim()) return fail('Add a reason before rejecting.');
    p.proposalState = 'Rejected';
    p.executionState = 'Blocked';
    p.validity = 'Rejected History';
    p.reviewNote = command.note.trim();
  } else if (command.type === 'approve') {
    const merged = {
      title: '',
      description: '',
      owner: null,
      dueDate: null,
      status: 'Not Started',
      ...task?.fields,
      ...p.proposedValues,
    } as TaskFields;
    if (!merged.title.trim() || flagsFor(merged, p).length)
      return fail('Resolve the missing owner, date, task match or risk before approval.');
    if (p.operation === 'update_task' && (!task || task.version !== p.targetTaskVersionAtProposal))
      return fail('The task has changed. Create a refreshed review before applying this proposal.');
    const taskId = task?.id ?? newId('TASK');
    const nextTask: InternalTask = {
      id: taskId,
      projectId: actor.projectId,
      version: (task?.version ?? 0) + 1,
      fields: merged,
      sourceId: p.sourceId,
      approvingDecisionId: p.id,
      lastUpdatedAt: stamp(),
      restricted:
        task?.restricted ||
        s.sources.find((src) => src.id === p.sourceId)?.visibility === 'Manager / Restricted',
      pmSync: {
        tool: task?.pmSync.tool ?? 'ClickUp',
        externalId: task?.pmSync.externalId ?? `DEMO-${taskId}`,
        status: 'Pending',
        externalProgress: task?.pmSync.externalProgress ?? 'To Do',
        lastSyncedAt: task?.pmSync.lastSyncedAt ?? '',
      },
    };
    s.tasks = task ? s.tasks.map((t) => (t.id === taskId ? nextTask : t)) : [...s.tasks, nextTask];
    const priorId = task?.approvingDecisionId;
    if (priorId) {
      const prior = s.proposals.find((item) => item.id === priorId);
      if (prior) {
        prior.validity = 'Superseded';
        prior.supersededByDecisionId = p.id;
      }
      p.supersedesDecisionId = priorId;
    }
    if (p.amendsId) {
      const amended = s.proposals.find((item) => item.id === p.amendsId);
      if (amended) {
        amended.validity = 'Superseded';
        amended.supersededByDecisionId = p.id;
      }
    }
    p.targetTaskId = taskId;
    p.proposalState = 'Approved';
    p.executionState = 'Applied';
    p.reviewNote = command.note;
  }
  p.reviewerName = 'Elena Vance';
  p.reviewerRole = actor.role;
  p.reviewedAt = stamp();
  p.updatedAt = stamp();
  s.traces.push({
    id: newId('TRC'),
    projectId: actor.projectId,
    label: `${p.id} · ${p.proposedValues.title ?? task?.fields.title ?? 'Task change'}`,
    sourceRef: p.sourceId,
    proposalRef: p.id,
    reviewerRef: 'Elena Vance (Manager)',
    outcomeRef:
      p.proposalState === 'Rejected'
        ? `Rejected: ${p.reviewNote}`
        : `Applied to ${p.targetTaskId} (local simulation)`,
    proposalState: p.proposalState,
    executionState: p.executionState,
    validity: p.validity,
    timestamp: stamp(),
  });
  return done(
    p.proposalState === 'Rejected'
      ? 'Proposal rejected; history retained.'
      : 'Approved and applied locally. Connector sync remains a separate simulation.',
  );
}
