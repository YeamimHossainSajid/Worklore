import { SEED_EMPLOYEES } from '../data/projectAlphaSeed';
import type { Actor, WorkspaceState } from './model';
import { isOpen } from './model';
import type {
  ActivityTrace,
  DetectiveAlert,
  InternalTask,
  OutboxItem,
  ProjectSource,
  Proposal,
} from '../types';

type RecordRow =
  ProjectSource | InternalTask | Proposal | DetectiveAlert | OutboxItem | ActivityTrace;
export const refsIn = (text: string) =>
  text.match(/(?:SRC|TASK|PROP|DEC|DET|OUT|TRC)-[\w-]+/g) ?? [];
export function findRecord(s: WorkspaceState, id: string): RecordRow | undefined {
  return [...s.sources, ...s.tasks, ...s.proposals, ...s.alerts, ...s.outbox, ...s.traces].find(
    (r) => r.id === id,
  );
}
export function recordRefs(row: RecordRow): string[] {
  if ('content' in row) return [];
  if ('fields' in row) return [row.sourceId, row.approvingDecisionId].filter(Boolean) as string[];
  if ('proposedValues' in row)
    return [
      row.sourceId,
      row.priorEvidence?.sourceId,
      row.targetTaskId,
      row.supersedesDecisionId,
    ].filter(Boolean) as string[];
  if ('category' in row)
    return [row.sourceId, row.linkedTaskId, row.linkedProposalId].filter(Boolean) as string[];
  if ('recipient' in row)
    return [
      ...(row.sourceIds ?? []),
      ...row.citations.flatMap(refsIn),
      ...([row.linkedTaskId, row.linkedAlertId].filter(Boolean) as string[]),
    ];
  return [...refsIn(row.sourceRef), ...refsIn(row.proposalRef)];
}
export function canAccess(
  s: WorkspaceState,
  a: Actor,
  id: string,
  seen = new Set<string>(),
): boolean {
  if (s.employees.some((e) => e.id === id && e.projectId === a.projectId)) return true;
  if (seen.has(id)) return true;
  const row = findRecord(s, id);
  if (!row || row.projectId !== a.projectId) return false;
  seen.add(id);
  if (('removed' in row && row.removed) || ('redacted' in row && row.redacted)) return false;
  if (
    a.role === 'Member' &&
    (('restricted' in row && row.restricted) ||
      ('visibility' in row && row.visibility === 'Manager / Restricted'))
  )
    return false;
  return recordRefs(row).every((ref) => canAccess(s, a, ref, seen));
}
export function sourceDependencies(
  s: WorkspaceState,
  id: string,
  seen = new Set<string>(),
): string[] {
  if (seen.has(id)) return [];
  seen.add(id);
  const row = findRecord(s, id);
  if (!row) return [];
  if ('content' in row) return [id];
  return [...new Set(recordRefs(row).flatMap((ref) => sourceDependencies(s, ref, seen)))];
}

export function evidenceVersion(s: WorkspaceState, ids: string[]): string {
  const versions = new Map<string, unknown>();
  const visit = (id: string) => {
    if (versions.has(id)) return;
    const row = findRecord(s, id);
    if (!row) {
      versions.set(id, 'unavailable');
      return;
    }
    const version =
      'fields' in row
        ? [row.version, row.fields]
        : 'proposedValues' in row
          ? [row.revision, row.proposalState, row.executionState, row.validity]
          : 'content' in row
            ? [row.version, !!row.removed]
            : 'category' in row
              ? [!!row.dismissed]
              : null;
    versions.set(id, version);
    recordRefs(row).forEach(visit);
  };
  ids.forEach(visit);
  return JSON.stringify([...versions].sort(([a], [b]) => a.localeCompare(b)));
}

export function draftEvidenceVersion(s: WorkspaceState, a: Actor, draft: OutboxItem): string {
  const version = evidenceVersion(s, draft.citations.flatMap(refsIn));
  if (!draft.employeeId) return version;
  const employee = s.employees.find(
    (e) => e.id === draft.employeeId && e.projectId === a.projectId,
  );
  const assigned = s.tasks.filter(
    (t) => t.fields.owner === employee?.name && canAccess(s, a, t.id),
  );
  return JSON.stringify([version, employee?.name ?? null, assigned.map((t) => t.id).sort()]);
}

export function projectView(s: WorkspaceState, a: Actor) {
  const permitted = (r: { id: string }) => canAccess(s, a, r.id);
  const sources = s.sources.filter(permitted);
  const tasks = s.tasks.filter(permitted);
  const proposals = s.proposals.filter(permitted);
  const allAlerts = s.alerts.filter(permitted).map((r) => {
    const p = proposals.find((p) => p.id === r.linkedProposalId);
    const task = tasks.find((t) => t.id === r.linkedTaskId);
    if (r.category !== 'DEADLINE DRIFT' || !p || !task) return r;
    const due = 'dueDate' in p.proposedValues ? p.proposedValues.dueDate : task.fields.dueDate;
    return {
      ...r,
      title: `Proposed deadline change: ${task.fields.title}`,
      impact: `The approved due date is ${task.fields.dueDate ?? 'not set'}. Proposal revision ${p.revision} requests ${due ?? 'a missing date'}. This remains a proposal until approved.`,
      affectedOwner:
        ('owner' in p.proposedValues ? p.proposedValues.owner : task.fields.owner) ?? 'Unassigned',
    };
  });
  const alerts = allAlerts.filter((r) => {
    if (!permitted(r) || r.dismissed) return false;
    const p = proposals.find((p) => p.id === r.linkedProposalId);
    if (p && r.category === 'DEADLINE DRIFT') {
      const task = tasks.find((t) => t.id === r.linkedTaskId);
      return (
        isOpen(p) &&
        'dueDate' in p.proposedValues &&
        p.proposedValues.dueDate !== task?.fields.dueDate
      );
    }
    if (p && r.category === 'LEGAL RISK') return p.proposalState !== 'Rejected';
    if (p && r.category === 'EXECUTION BLOCKER')
      return (
        p.executionState === 'Failed' &&
        p.validity === 'Current' &&
        !proposals.some((other) => other.amendsId === p.id && isOpen(other))
      );
    return true;
  });
  const employees = s.employees
    .filter((e) => e.projectId === a.projectId)
    .map((e) => {
      const assigned = tasks.filter((t) => t.fields.owner === e.name);
      const relatedAlerts = alerts.filter((alert) => alert.affectedOwner.includes(e.name));
      const original = SEED_EMPLOYEES.find(
        (sample) => sample.id === e.id && sample.projectId === a.projectId,
      );
      return {
        id: e.id,
        projectId: e.projectId,
        name: e.name,
        role: e.role,
        department: e.department,
        joinedAt: e.joinedAt,
        ...(a.role === 'Manager' && original
          ? {
              sampleHistoricalProfile: {
                metrics: { ...original.metrics },
                impactBadge: original.impactBadge,
                valueSummary: refsIn(original.valueSummary).every((id) => canAccess(s, a, id))
                  ? original.valueSummary
                  : 'Original sample narrative is unavailable because its referenced evidence is no longer accessible.',
                timeline: original.timeline.filter(
                  (event) =>
                    (!event.refId || canAccess(s, a, event.refId)) &&
                    refsIn(`${event.title} ${event.detail}`).every((id) => canAccess(s, a, id)),
                ),
              },
            }
          : {}),
        metrics: {
          tasksAssigned: assigned.length,
          tasksCompleted: assigned.filter((t) => t.fields.status === 'Done').length,
          onTimeRatio: 'Not measured',
          blockersResolved: 0,
          complianceFlags: relatedAlerts.length,
        },
        valueSummary: `${assigned.length} visible assigned task${assigned.length === 1 ? '' : 's'}, including ${assigned.filter((t) => t.fields.status === 'Done').length} completed. These project records support a manager conversation, not an employee performance rating.`,
        timeline: e.timeline.filter((event) => !!event.refId && canAccess(s, a, event.refId)),
      };
    });
  return {
    sources,
    tasks,
    proposals,
    alerts,
    allAlerts,
    outbox: s.outbox.filter(permitted).map((o) => {
      const stale = o.state !== 'Sent' && o.evidenceVersion !== draftEvidenceVersion(s, a, o);
      return stale
        ? {
            ...o,
            stale,
            state: 'Draft' as const,
            reviewedAt: undefined,
            recipient: '',
            subject: 'Outdated draft · prepare a fresh version',
            body: '',
          }
        : { ...o, stale: false };
    }),
    traces: s.traces.filter(permitted),
    employees,
    pmConnectors: s.pmConnectors.filter((c) => c.projectId === a.projectId),
    qaHistory: (s.qaByProject[a.projectId] ?? []).filter(
      (q) =>
        q.role === a.role &&
        (q.sourceIds ?? []).every((id) => canAccess(s, a, id)) &&
        q.citations.every((c) => !!c.id && canAccess(s, a, c.id)),
    ),
  };
}
