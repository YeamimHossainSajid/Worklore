import type { WorkspaceState } from './model';
import { createSeed } from './seed';

const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown) => Array.isArray(v) && v.every((s) => typeof s === 'string');
const fields = (v: unknown) =>
  object(v) &&
  ['title', 'description', 'status'].every((k) => v[k] === undefined || typeof v[k] === 'string') &&
  ['owner', 'dueDate'].every(
    (k) => v[k] === undefined || v[k] === null || typeof v[k] === 'string',
  );
function validState(value: unknown): value is WorkspaceState {
  if (!object(value) || value.schema !== 4 || !object(value.qaByProject)) return false;
  const collections = [
    'sources',
    'tasks',
    'proposals',
    'alerts',
    'outbox',
    'traces',
    'employees',
    'pmConnectors',
  ];
  if (
    !collections.every(
      (key) =>
        Array.isArray(value[key]) &&
        value[key].every(
          (r: unknown) => object(r) && typeof r.id === 'string' && typeof r.projectId === 'string',
        ),
    )
  )
    return false;
  const rows = (key: string) => value[key] as Record<string, unknown>[];
  const hasStrings = (r: Record<string, unknown>, keys: string[]) =>
    keys.every((k) => typeof r[k] === 'string');
  const optionalStrings = (r: Record<string, unknown>, keys: string[]) =>
    keys.every((k) => r[k] === undefined || typeof r[k] === 'string');
  return (
    rows('sources').every(
      (r) =>
        hasStrings(r, [
          'title',
          'content',
          'visibility',
          'kind',
          'ingestionStatus',
          'locator',
          'version',
          'uploadedAt',
          'uploadedBy',
        ]) && optionalStrings(r, ['errorDetail', 'removedAt', 'meetingDate', 'transcriptionOf']),
    ) &&
    rows('tasks').every(
      (r) =>
        fields(r.fields) &&
        object(r.fields) &&
        hasStrings(r.fields, ['title', 'description', 'status']) &&
        Number.isInteger(r.version) &&
        hasStrings(r, ['lastUpdatedAt']) &&
        object(r.pmSync) &&
        hasStrings(r.pmSync, [
          'tool',
          'externalId',
          'status',
          'externalProgress',
          'lastSyncedAt',
        ]) &&
        optionalStrings(r.pmSync, ['syncError']),
    ) &&
    rows('proposals').every(
      (r) =>
        fields(r.proposedValues) &&
        (r.currentApprovedValues === null || fields(r.currentApprovedValues)) &&
        Number.isInteger(r.revision) &&
        strings(r.uncertaintyFlags) &&
        hasStrings(r, [
          'sourceId',
          'sourceLocator',
          'citedPassage',
          'operation',
          'proposalState',
          'executionState',
          'validity',
          'createdAt',
          'updatedAt',
        ]) &&
        optionalStrings(r, [
          'reviewedAt',
          'reviewNote',
          'reviewerName',
          'reviewerRole',
          'executionError',
          'amendsId',
          'supersedesDecisionId',
          'supersededByDecisionId',
        ]) &&
        (!r.priorEvidence ||
          (object(r.priorEvidence) &&
            hasStrings(r.priorEvidence, ['sourceId', 'locator', 'excerpt']))) &&
        (!r.revisionHistory ||
          (Array.isArray(r.revisionHistory) &&
            r.revisionHistory.every(
              (h) =>
                object(h) &&
                fields(h.values) &&
                typeof h.timestamp === 'string' &&
                Number.isInteger(h.revision),
            ))),
    ) &&
    rows('alerts').every((r) =>
      hasStrings(r, [
        'title',
        'impact',
        'sourceId',
        'sourceLocator',
        'citedLine',
        'affectedOwner',
        'category',
        'severity',
        'detectedAt',
      ]),
    ) &&
    rows('outbox').every(
      (r) =>
        hasStrings(r, ['recipient', 'subject', 'body', 'state', 'kind', 'recipientRole']) &&
        optionalStrings(r, [
          'sentAt',
          'reviewedAt',
          'errorDetail',
          'evidenceVersion',
          'employeeId',
          'employeeAction',
        ]) &&
        strings(r.citations) &&
        (!r.sourceIds || strings(r.sourceIds)) &&
        (!r.attempts ||
          (Array.isArray(r.attempts) &&
            r.attempts.every((a) => object(a) && hasStrings(a, ['timestamp', 'outcome'])))),
    ) &&
    rows('traces').every((r) =>
      hasStrings(r, [
        'label',
        'sourceRef',
        'proposalRef',
        'reviewerRef',
        'outcomeRef',
        'executionState',
        'timestamp',
        'proposalState',
        'validity',
      ]),
    ) &&
    rows('employees').every(
      (r) =>
        hasStrings(r, ['name', 'role', 'department', 'joinedAt']) &&
        Array.isArray(r.timeline) &&
        r.timeline.every(
          (t) => object(t) && hasStrings(t, ['id', 'date', 'title', 'detail', 'category']),
        ),
    ) &&
    rows('pmConnectors').every(
      (r) =>
        hasStrings(r, ['tool', 'connectionStatus', 'workspaceName', 'lastSyncAt', 'tierLabel']) &&
        strings(r.webhookEvents),
    ) &&
    Object.values(value.qaByProject).every(
      (list) =>
        Array.isArray(list) &&
        list.every(
          (q) =>
            object(q) &&
            hasStrings(q, ['id', 'question', 'answer', 'timestamp', 'role']) &&
            strings(q.sourceIds) &&
            Array.isArray(q.citations) &&
            q.citations.every(
              (c) => object(c) && hasStrings(c, ['id', 'kind', 'tab', 'projectId', 'label']),
            ),
        ),
    )
  );
}

export function loadWorkspace(storage: Pick<Storage, 'getItem'>, key: string) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return { state: createSeed(), warning: '' };
    const parsed: unknown = JSON.parse(raw);
    if (!validState(parsed))
      return {
        state: createSeed(),
        warning: 'Saved demo data was invalid or outdated. The sample was recovered.',
      };
    return { state: parsed, warning: '' };
  } catch {
    return {
      state: createSeed(),
      warning:
        'Saved demo data could not be read. The sample was recovered; storage may be unavailable.',
    };
  }
}
