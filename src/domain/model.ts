import type {
  ActivityTrace,
  DetectiveAlert,
  EmployeeProfile,
  InternalTask,
  OutboxItem,
  PmConnector,
  ProjectSource,
  Proposal,
  ScopedAnswer,
  TaskFields,
  UserRole,
} from '../types';

export interface Actor {
  projectId: string;
  role: UserRole;
}
export interface WorkspaceState {
  schema: 4;
  sources: ProjectSource[];
  tasks: InternalTask[];
  proposals: Proposal[];
  alerts: DetectiveAlert[];
  outbox: OutboxItem[];
  traces: ActivityTrace[];
  pmConnectors: PmConnector[];
  employees: EmployeeProfile[];
  qaByProject: Record<string, ScopedAnswer[]>;
}
export type RecordKind = 'source' | 'proposal' | 'task' | 'alert' | 'outbox' | 'person' | 'trace';
export interface Destination {
  projectId: string;
  kind: RecordKind;
  id: string;
  locator?: string;
}
export interface Result {
  state: WorkspaceState;
  ok: boolean;
  message: string;
  recordId?: string;
  count?: number;
}
export type Command =
  | { type: 'edit'; id: string; values: Partial<TaskFields>; expectedRevision?: number }
  | { type: 'approve'; id: string; expectedRevision?: number; note?: string }
  | { type: 'reject'; id: string; note: string; expectedRevision?: number }
  | { type: 'retry'; id: string }
  | { type: 'removeSource'; id: string }
  | {
      type: 'addSource';
      input: {
        title: string;
        kind: ProjectSource['kind'];
        visibility: ProjectSource['visibility'];
        content: string;
        isScannedUnsupported?: boolean;
        transcriptionOf?: string;
      };
    }
  | {
      type: 'baseline';
      input: { sourceId: string; title: string; owner: string; dueDate: string; passage: string };
    }
  | {
      type: 'transcript';
      input: {
        title: string;
        meetingDate: string;
        content: string;
        visibility?: ProjectSource['visibility'];
      };
    }
  | { type: 'sync'; id: string }
  | { type: 'pull'; id: string }
  | { type: 'employeeDraft'; id: string; action: string }
  | { type: 'alertDraft'; id: string; kind: 'Email' | 'Reminder' }
  | { type: 'taskDraft'; id: string }
  | { type: 'updateOutbox'; id: string; values: Partial<OutboxItem> }
  | { type: 'ready'; id: string }
  | { type: 'send'; id: string; fail?: boolean }
  | { type: 'reset'; confirmed?: boolean };

export const stamp = () => new Date().toISOString();
export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
export const isOpen = (p: Proposal) =>
  p.validity === 'Current' &&
  (p.proposalState === 'Awaiting Review' ||
    p.proposalState === 'Needs Clarification' ||
    p.proposalState === 'Draft');
export const validDate = (value: string | null | undefined) =>
  !!value &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
