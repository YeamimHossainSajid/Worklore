import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_DETECTIVE_ALERTS,
  SEED_EMPLOYEES,
  SEED_OUTBOX,
  SEED_PM_CONNECTORS,
  SEED_PROJECTS,
  SEED_PROPOSALS,
  SEED_SOURCES,
  SEED_TASKS,
  SEED_TRACES,
} from '../data/projectAlphaSeed';
import {
  ActivityTrace,
  DetectiveAlert,
  EmployeeProfile,
  InternalTask,
  OutboxItem,
  PmConnector,
  PrimaryTabId,
  Project,
  ProjectSource,
  Proposal,
  ScopedAnswer,
  SourceVisibility,
  TaskFields,
  UncertaintyFlag,
  UserRole,
} from '../types';

const STORAGE_KEY = 'worklore_clean_v2';

interface StoreState {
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

const defaultState = (): StoreState => ({
  sources: SEED_SOURCES,
  tasks: SEED_TASKS,
  proposals: SEED_PROPOSALS,
  alerts: SEED_DETECTIVE_ALERTS,
  outbox: SEED_OUTBOX,
  traces: SEED_TRACES,
  pmConnectors: SEED_PM_CONNECTORS,
  employees: SEED_EMPLOYEES,
  qaByProject: {},
});

const loadState = (): StoreState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const def = defaultState();
    return {
      sources: parsed.sources ?? def.sources,
      tasks: parsed.tasks ?? def.tasks,
      proposals: parsed.proposals ?? def.proposals,
      alerts: parsed.alerts ?? def.alerts,
      outbox: parsed.outbox ?? def.outbox,
      traces: parsed.traces ?? def.traces,
      pmConnectors: parsed.pmConnectors ?? def.pmConnectors,
      employees: parsed.employees ?? def.employees,
      qaByProject: parsed.qaByProject ?? def.qaByProject,
    };
  } catch {
    return defaultState();
  }
};

const nowStamp = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

interface WorkloreContextValue {
  projects: Project[];
  activeProject: Project;
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;
  activeTab: PrimaryTabId;
  setActiveTab: (tab: PrimaryTabId) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  role: UserRole;
  setRole: (role: UserRole) => void;

  // Scoped records
  sources: ProjectSource[];
  tasks: InternalTask[];
  proposals: Proposal[];
  alerts: DetectiveAlert[];
  outbox: OutboxItem[];
  traces: ActivityTrace[];
  pmConnectors: PmConnector[];
  employees: EmployeeProfile[];
  qaHistory: ScopedAnswer[];

  // Visibility guards
  isSourceVisible: (s: ProjectSource | undefined) => boolean;
  isTaskVisible: (t: InternalTask) => boolean;
  isProposalVisible: (p: Proposal) => boolean;
  isAlertVisible: (a: DetectiveAlert) => boolean;
  isOutboxVisible: (o: OutboxItem) => boolean;

  // Actions
  addSource: (input: {
    title: string;
    kind: ProjectSource['kind'];
    visibility: SourceVisibility;
    content: string;
    isScannedUnsupported?: boolean;
  }) => { ok: boolean; sourceId: string; message: string };
  confirmInitialDecision: (input: {
    sourceId: string;
    title: string;
    owner: string;
    dueDate: string;
    passage: string;
  }) => void;
  removeSource: (sourceId: string) => void;

  importTranscript: (input: {
    title: string;
    meetingDate: string;
    content: string;
  }) => number;
  editProposal: (proposalId: string, updates: Partial<TaskFields>) => void;
  approveProposal: (proposalId: string, note?: string) => void;
  rejectProposal: (proposalId: string, note: string) => void;
  retryExecution: (proposalId: string) => void;
  syncTaskToPm: (taskId: string) => void;
  pullPmProgress: (connectorId: string) => void;
  draftEmployeeOutbox: (
    employeeId: string,
    actionKind: 'Commendation Email' | '1-on-1 Check-In Invite' | 'Task Load Rebalance' | 'Reconciliation Email'
  ) => void;

  updateOutbox: (id: string, updates: Partial<OutboxItem>) => void;
  markOutboxReady: (id: string) => void;
  sendOutbox: (id: string, simulateFail?: boolean) => void;
  draftOutboxFromAlert: (alertId: string, kind: 'Email' | 'Reminder') => void;

  askQuestion: (question: string) => void;
  resetSample: () => void;
}

const WorkloreContext = createContext<WorkloreContextValue | null>(null);

export const WorkloreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [projects] = useState<Project[]>(SEED_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>('proj-alpha');
  const [activeTab, setActiveTab] = useState<PrimaryTabId>('command');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('worklore_theme') === 'dark'
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  });
  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('worklore_theme', next);
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [role, setRole] = useState<UserRole>('Manager');
  const [store, setStore] = useState<StoreState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [store]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const sources = store.sources.filter((s) => s.projectId === activeProjectId);
  const tasks = store.tasks.filter((t) => t.projectId === activeProjectId);
  const proposals = store.proposals.filter(
    (p) => p.projectId === activeProjectId
  );
  const alerts = store.alerts.filter(
    (a) => a.projectId === activeProjectId && !a.dismissed
  );
  const outbox = store.outbox.filter((o) => o.projectId === activeProjectId);
  const traces = store.traces.filter((t) => t.projectId === activeProjectId);
  const qaHistory = store.qaByProject[activeProjectId] ?? [];

  const isSourceVisible = (s: ProjectSource | undefined) => {
    if (!s) return false;
    return role === 'Manager' || s.visibility !== 'Manager / Restricted';
  };

  const isTaskVisible = (t: InternalTask) => {
    if (role === 'Manager') return true;
    if (t.restricted) return false;
    const src = store.sources.find((s) => s.id === t.sourceId);
    return src ? src.visibility !== 'Manager / Restricted' : true;
  };

  const isProposalVisible = (p: Proposal) => {
    if (role === 'Manager') return true;
    const src = store.sources.find((s) => s.id === p.sourceId);
    return src ? src.visibility !== 'Manager / Restricted' : true;
  };

  const isAlertVisible = (a: DetectiveAlert) =>
    role === 'Manager' || !a.restricted;

  const isOutboxVisible = (o: OutboxItem) =>
    role === 'Manager' || !o.restricted;

  const addSource: WorkloreContextValue['addSource'] = ({
    title,
    kind,
    visibility,
    content,
    isScannedUnsupported,
  }) => {
    const id = `SRC-${String(store.sources.length + 1).padStart(2, '0')}`;
    const trimmed = content.trim();
    const scanned = Boolean(isScannedUnsupported);
    const ingestionStatus: ProjectSource['ingestionStatus'] = scanned
      ? 'Unsupported Scanned File'
      : trimmed.length === 0
        ? 'Error'
        : 'Ready';

    const errorDetail = scanned
      ? 'PDF contains rasterized images with no selectable text layer. Upload a text-based PDF, Markdown, or pasted text.'
      : trimmed.length === 0
        ? 'Source has no readable text content.'
        : undefined;

    const src: ProjectSource = {
      id,
      projectId: activeProjectId,
      title: title.trim() || `Untitled Source ${id}`,
      locator: `${id.toLowerCase()}.${kind === 'markdown' ? 'md' : kind === 'pdf' ? 'pdf' : 'txt'} · v1.0`,
      version: 'v1.0',
      uploadedAt: nowStamp(),
      uploadedBy:
        role === 'Manager' ? 'Elena Vance (Manager)' : 'Maya Lin (Member)',
      visibility,
      ingestionStatus,
      errorDetail,
      kind,
      content: trimmed,
    };

    setStore((prev) => ({ ...prev, sources: [src, ...prev.sources] }));

    return {
      ok: ingestionStatus === 'Ready',
      sourceId: id,
      message:
        ingestionStatus === 'Ready'
          ? `Added ${id} (${ingestionStatus}). Imported text is reference evidence until confirmed by a Manager.`
          : errorDetail ?? 'Ingestion error.',
    };
  };

  const confirmInitialDecision: WorkloreContextValue['confirmInitialDecision'] =
    ({ sourceId, title, owner, dueDate, passage }) => {
      if (role !== 'Manager') return;
      const src = store.sources.find((s) => s.id === sourceId);
      if (!src || src.removed || src.ingestionStatus !== 'Ready') return;

      const ts = nowStamp();
      const taskId = `TASK-${100 + store.tasks.length}`;
      const decId = `DEC-${String(store.proposals.length + 1).padStart(3, '0')}`;

      const newTask: InternalTask = {
        id: taskId,
        projectId: activeProjectId,
        version: 1,
        fields: {
          title: title.trim(),
          description: `Confirmed from ${src.title}`,
          owner: owner.trim() || null,
          dueDate: dueDate || null,
          status: 'Not Started',
        },
        lastUpdatedAt: ts,
        approvingDecisionId: decId,
        sourceId,
        restricted: src.visibility === 'Manager / Restricted',
        pmSync: {
          tool: 'ClickUp',
          externalId: `CLICKUP-#${110 + store.tasks.length}`,
          status: 'Synced',
          externalProgress: 'To Do',
          lastSyncedAt: ts,
        },
      };

      const newProp: Proposal = {
        id: decId,
        projectId: activeProjectId,
        revision: 1,
        sourceId,
        sourceLocator: src.locator,
        citedPassage: passage.trim() || src.content.slice(0, 140),
        operation: 'create_task',
        targetTaskId: taskId,
        targetTaskVersionAtProposal: null,
        currentApprovedValues: null,
        proposedValues: {
          title: newTask.fields.title,
          owner: newTask.fields.owner,
          dueDate: newTask.fields.dueDate,
          status: 'Not Started',
        },
        uncertaintyFlags: [],
        proposalState: 'Approved',
        executionState: 'Applied',
        validity: 'Current',
        reviewerName: 'Elena Vance',
        reviewerRole: 'Manager',
        reviewedAt: ts,
        reviewNote: 'Confirmed initial approved decision from source.',
        createdAt: ts,
        updatedAt: ts,
      };

      const newTrace: ActivityTrace = {
        id: `TRC-${String(store.traces.length + 1).padStart(3, '0')}`,
        projectId: activeProjectId,
        label: `${decId} · ${taskId} Initial Confirmation`,
        sourceRef: `${src.id} (${src.locator})`,
        proposalRef: `${decId} rev 1`,
        reviewerRef: 'Elena Vance (Manager)',
        outcomeRef: `Created ${taskId} v1`,
        proposalState: 'Approved',
        executionState: 'Applied',
        validity: 'Current',
        timestamp: ts,
        restricted: src.visibility === 'Manager / Restricted',
      };

      setStore((prev) => ({
        ...prev,
        tasks: [...prev.tasks, newTask],
        proposals: [newProp, ...prev.proposals],
        traces: [newTrace, ...prev.traces],
      }));
    };

  const removeSource = (sourceId: string) => {
    if (role !== 'Manager') return;
    const ts = nowStamp();
    setStore((prev) => ({
      ...prev,
      sources: prev.sources.map((s) =>
        s.id === sourceId ? { ...s, removed: true, removedAt: ts } : s
      ),
      proposals: prev.proposals.map((p) =>
        p.sourceId === sourceId
          ? {
              ...p,
              redacted: true,
              executionState: 'Blocked',
              uncertaintyFlags: Array.from(
                new Set<UncertaintyFlag>([...p.uncertaintyFlags, 'Source Removed'])
              ),
              executionError: `Source ${sourceId} removed/redacted. Blocked until rebuilt from supported evidence.`,
              updatedAt: ts,
            }
          : p
      ),
      tasks: prev.tasks.map((t) =>
        t.sourceId === sourceId
          ? {
              ...t,
              redacted: true,
              pmSync: { ...t.pmSync, status: 'Blocked' },
              lastUpdatedAt: ts,
            }
          : t
      ),
      traces: prev.traces.map((tr) =>
        tr.sourceRef.startsWith(sourceId)
          ? { ...tr, redacted: true, executionState: 'Blocked' }
          : tr
      ),
    }));
  };

  const importTranscript: WorkloreContextValue['importTranscript'] = ({
    title,
    meetingDate,
    content,
  }) => {
    const ts = nowStamp();
    const srcId = `SRC-${String(store.sources.length + 1).padStart(2, '0')}`;
    const newSource: ProjectSource = {
      id: srcId,
      projectId: activeProjectId,
      title: title.trim() || `Meeting Transcript (${meetingDate})`,
      locator: `transcript_${meetingDate}.txt`,
      version: 'v1.0',
      uploadedAt: ts,
      uploadedBy:
        role === 'Manager' ? 'Elena Vance (Manager)' : 'Maya Lin (Member)',
      visibility: 'Project Members',
      ingestionStatus: 'Ready',
      kind: 'transcript',
      content: content.trim(),
    };

    const lines = content
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const extracted: Proposal[] = [];

    lines.forEach((line, idx) => {
      const lower = line.toLowerCase();
      const existingTask = tasks.find((t) =>
        lower.includes(t.id.toLowerCase())
      );

      if (existingTask && (lower.includes('due') || lower.includes('move'))) {
        const dateMatch = line.match(/\b(2026-\d{2}-\d{2})\b/);
        const proposedDate = dateMatch ? dateMatch[1] : null;
        const flags: UncertaintyFlag[] = proposedDate
          ? []
          : ['Ambiguous Date'];

        extracted.push({
          id: `PROP-${210 + store.proposals.length + extracted.length}`,
          projectId: activeProjectId,
          revision: 1,
          sourceId: srcId,
          sourceLocator: `${newSource.locator} · line ${idx + 1}`,
          citedPassage: line,
          operation: 'update_task',
          targetTaskId: existingTask.id,
          targetTaskVersionAtProposal: existingTask.version,
          currentApprovedValues: {
            dueDate: existingTask.fields.dueDate,
            owner: existingTask.fields.owner,
            status: existingTask.fields.status,
          },
          proposedValues: {
            dueDate: proposedDate ?? existingTask.fields.dueDate,
          },
          uncertaintyFlags: flags,
          proposalState: flags.length ? 'Needs Clarification' : 'Awaiting Review',
          executionState: flags.length ? 'Blocked' : 'Pending',
          validity: 'Current',
          supersedesDecisionId: existingTask.approvingDecisionId ?? undefined,
          createdAt: ts,
          updatedAt: ts,
        });
      } else if (
        lower.includes('new task') ||
        lower.includes('action:') ||
        lower.includes('create task')
      ) {
        const dateMatch = line.match(/\b(2026-\d{2}-\d{2})\b/);
        const ownerMatch = line.match(/owner:\s*([A-Za-z ]+)/i);
        const owner = ownerMatch ? ownerMatch[1].trim() : null;
        const flags: UncertaintyFlag[] = [];
        if (!owner) flags.push('Missing Owner');
        if (!dateMatch) flags.push('Ambiguous Date');

        extracted.push({
          id: `PROP-${210 + store.proposals.length + extracted.length}`,
          projectId: activeProjectId,
          revision: 1,
          sourceId: srcId,
          sourceLocator: `${newSource.locator} · line ${idx + 1}`,
          citedPassage: line,
          operation: 'create_task',
          targetTaskId: null,
          targetTaskVersionAtProposal: null,
          currentApprovedValues: null,
          proposedValues: {
            title: line
              .replace(/^\[.*?\]\s*/, '')
              .replace(/new task:?/i, '')
              .slice(0, 72)
              .trim(),
            owner,
            dueDate: dateMatch ? dateMatch[1] : null,
            status: 'Not Started',
          },
          uncertaintyFlags: flags,
          proposalState: flags.length ? 'Needs Clarification' : 'Awaiting Review',
          executionState: flags.length ? 'Blocked' : 'Pending',
          validity: 'Current',
          createdAt: ts,
          updatedAt: ts,
        });
      }
    });

    if (extracted.length === 0 && lines.length > 0) {
      extracted.push({
        id: `PROP-${210 + store.proposals.length}`,
        projectId: activeProjectId,
        revision: 1,
        sourceId: srcId,
        sourceLocator: `${newSource.locator} · line 1`,
        citedPassage: lines[0],
        operation: 'create_task',
        targetTaskId: null,
        targetTaskVersionAtProposal: null,
        currentApprovedValues: null,
        proposedValues: {
          title: lines[0].slice(0, 68),
          owner: null,
          dueDate: null,
          status: 'Not Started',
        },
        uncertaintyFlags: ['Missing Owner', 'Ambiguous Date'],
        proposalState: 'Needs Clarification',
        executionState: 'Blocked',
        validity: 'Current',
        createdAt: ts,
        updatedAt: ts,
      });
    }

    setStore((prev) => ({
      ...prev,
      sources: [newSource, ...prev.sources],
      proposals: [...extracted, ...prev.proposals],
    }));

    return extracted.length;
  };

  const editProposal = (proposalId: string, updates: Partial<TaskFields>) => {
    const ts = nowStamp();
    setStore((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) => {
        if (p.id !== proposalId) return p;
        const nextProposed = { ...p.proposedValues, ...updates };
        let nextFlags = [...p.uncertaintyFlags];
        if (nextProposed.owner) {
          nextFlags = nextFlags.filter((f) => f !== 'Missing Owner');
        }
        if (nextProposed.dueDate) {
          nextFlags = nextFlags.filter((f) => f !== 'Ambiguous Date');
        }
        const nextState =
          nextFlags.length > 0 ? 'Needs Clarification' : 'Awaiting Review';

        return {
          ...p,
          revision: p.revision + 1,
          proposedValues: nextProposed,
          uncertaintyFlags: nextFlags,
          proposalState: nextState,
          executionState: nextFlags.length > 0 ? 'Blocked' : 'Pending',
          reviewerName: undefined,
          reviewerRole: undefined,
          reviewedAt: undefined,
          executionError: undefined,
          updatedAt: ts,
        };
      }),
    }));
  };

  const approveProposal = (proposalId: string, note?: string) => {
    if (role !== 'Manager') return;
    const prop = store.proposals.find((p) => p.id === proposalId);
    if (!prop || prop.uncertaintyFlags.length > 0 || prop.redacted) return;
    const ts = nowStamp();

    if (prop.operation === 'update_task' && prop.targetTaskId) {
      const targetTask = store.tasks.find((t) => t.id === prop.targetTaskId);
      const isStale =
        !targetTask ||
        (prop.targetTaskVersionAtProposal !== null &&
          targetTask.version !== prop.targetTaskVersionAtProposal);

      if (isStale) {
        const err = !targetTask
          ? `Task ${prop.targetTaskId} not found.`
          : `Stale task version: proposal targeted v${prop.targetTaskVersionAtProposal}, current is v${targetTask.version}.`;

        setStore((prev) => ({
          ...prev,
          proposals: prev.proposals.map((p) =>
            p.id === proposalId
              ? {
                  ...p,
                  proposalState: 'Approved',
                  executionState: 'Failed',
                  reviewerName: 'Elena Vance',
                  reviewerRole: 'Manager',
                  reviewedAt: ts,
                  reviewNote: note || 'Approved; execution failed on stale version.',
                  executionError: err,
                  updatedAt: ts,
                }
              : p
          ),
          traces: [
            {
              id: `TRC-${String(prev.traces.length + 1).padStart(3, '0')}`,
              projectId: activeProjectId,
              label: `${prop.id} · ${prop.targetTaskId} Update`,
              sourceRef: `${prop.sourceId} (${prop.sourceLocator})`,
              proposalRef: `${prop.id} rev ${prop.revision}`,
              reviewerRef: 'Elena Vance (Manager)',
              outcomeRef: err,
              proposalState: 'Approved',
              executionState: 'Failed',
              validity: 'Current',
              timestamp: ts,
            },
            ...prev.traces,
          ],
        }));
        return;
      }

      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === prop.targetTaskId
            ? {
                ...t,
                version: t.version + 1,
                fields: { ...t.fields, ...prop.proposedValues },
                lastUpdatedAt: ts,
                approvingDecisionId: prop.id,
                pmSync: {
                  ...t.pmSync,
                  status: 'Synced',
                  lastSyncedAt: ts,
                },
              }
            : t
        ),
        proposals: prev.proposals.map((p) => {
          if (p.id === proposalId) {
            return {
              ...p,
              proposalState: 'Approved',
              executionState: 'Applied',
              validity: 'Current',
              reviewerName: 'Elena Vance',
              reviewerRole: 'Manager',
              reviewedAt: ts,
              reviewNote: note || 'Approved and applied.',
              executionError: undefined,
              updatedAt: ts,
            };
          }
          if (prop.supersedesDecisionId && p.id === prop.supersedesDecisionId) {
            return {
              ...p,
              validity: 'Superseded',
              supersededByDecisionId: prop.id,
              updatedAt: ts,
            };
          }
          return p;
        }),
        traces: [
          {
            id: `TRC-${String(prev.traces.length + 1).padStart(3, '0')}`,
            projectId: activeProjectId,
            label: `${prop.id} · ${prop.targetTaskId} Updated`,
            sourceRef: `${prop.sourceId} (${prop.sourceLocator})`,
            proposalRef: `${prop.id} rev ${prop.revision}`,
            reviewerRef: 'Elena Vance (Manager)',
            outcomeRef: `Applied to ${prop.targetTaskId} (v${targetTask.version} -> v${targetTask.version + 1})`,
            proposalState: 'Approved',
            executionState: 'Applied',
            validity: 'Current',
            timestamp: ts,
          },
          ...prev.traces,
        ],
      }));
      return;
    }

    const newTaskId = `TASK-${100 + store.tasks.length}`;
    const newTask: InternalTask = {
      id: newTaskId,
      projectId: activeProjectId,
      version: 1,
      fields: {
        title: prop.proposedValues.title || 'Untitled Task',
        description: 'Created from approved meeting proposal.',
        owner: prop.proposedValues.owner ?? null,
        dueDate: prop.proposedValues.dueDate ?? null,
        status: prop.proposedValues.status || 'Not Started',
      },
      lastUpdatedAt: ts,
      approvingDecisionId: prop.id,
      sourceId: prop.sourceId,
      pmSync: {
        tool: 'ClickUp',
        externalId: `CLICKUP-#${110 + store.tasks.length}`,
        status: 'Synced',
        externalProgress: 'To Do',
        lastSyncedAt: ts,
      },
    };

    setStore((prev) => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
      proposals: prev.proposals.map((p) =>
        p.id === proposalId
          ? {
              ...p,
              targetTaskId: newTaskId,
              proposalState: 'Approved',
              executionState: 'Applied',
              validity: 'Current',
              reviewerName: 'Elena Vance',
              reviewerRole: 'Manager',
              reviewedAt: ts,
              reviewNote: note || 'Approved and task created.',
              updatedAt: ts,
            }
          : p
      ),
      traces: [
        {
          id: `TRC-${String(prev.traces.length + 1).padStart(3, '0')}`,
          projectId: activeProjectId,
          label: `${prop.id} · ${newTaskId} Created`,
          sourceRef: `${prop.sourceId} (${prop.sourceLocator})`,
          proposalRef: `${prop.id} rev ${prop.revision}`,
          reviewerRef: 'Elena Vance (Manager)',
          outcomeRef: `Created ${newTaskId} v1 (${newTask.pmSync.externalId})`,
          proposalState: 'Approved',
          executionState: 'Applied',
          validity: 'Current',
          timestamp: ts,
        },
        ...prev.traces,
      ],
    }));
  };

  const rejectProposal = (proposalId: string, note: string) => {
    if (role !== 'Manager') return;
    const prop = store.proposals.find((p) => p.id === proposalId);
    if (!prop) return;
    const ts = nowStamp();

    setStore((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) =>
        p.id === proposalId
          ? {
              ...p,
              proposalState: 'Rejected',
              executionState: 'Blocked',
              validity: 'Rejected History',
              reviewerName: 'Elena Vance',
              reviewerRole: 'Manager',
              reviewedAt: ts,
              reviewNote: note.trim() || 'Rejected by Manager.',
              updatedAt: ts,
            }
          : p
      ),
      traces: [
        {
          id: `TRC-${String(prev.traces.length + 1).padStart(3, '0')}`,
          projectId: activeProjectId,
          label: `${prop.id} · Rejected`,
          sourceRef: `${prop.sourceId} (${prop.sourceLocator})`,
          proposalRef: `${prop.id} rev ${prop.revision}`,
          reviewerRef: 'Elena Vance (Manager)',
          outcomeRef: `Rejected: ${note.trim() || 'Declined'}`,
          proposalState: 'Rejected',
          executionState: 'Blocked',
          validity: 'Rejected History',
          timestamp: ts,
        },
        ...prev.traces,
      ],
    }));
  };

  const retryExecution = (proposalId: string) => {
    if (role !== 'Manager') return;
    const prop = store.proposals.find((p) => p.id === proposalId);
    if (!prop || prop.proposalState !== 'Approved' || !prop.targetTaskId) return;
    const targetTask = store.tasks.find((t) => t.id === prop.targetTaskId);
    if (!targetTask) return;
    const ts = nowStamp();

    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === prop.targetTaskId
          ? {
              ...t,
              version: t.version + 1,
              fields: { ...t.fields, ...prop.proposedValues },
              lastUpdatedAt: ts,
              approvingDecisionId: prop.id,
              pmSync: { ...t.pmSync, status: 'Synced', lastSyncedAt: ts },
            }
          : t
      ),
      proposals: prev.proposals.map((p) =>
        p.id === proposalId
          ? {
              ...p,
              targetTaskVersionAtProposal: targetTask.version,
              executionState: 'Applied',
              executionError: undefined,
              updatedAt: ts,
            }
          : p
      ),
      traces: [
        {
          id: `TRC-${String(prev.traces.length + 1).padStart(3, '0')}`,
          projectId: activeProjectId,
          label: `${prop.id} · Retry Applied`,
          sourceRef: `${prop.sourceId} (${prop.sourceLocator})`,
          proposalRef: `${prop.id} rev ${prop.revision}`,
          reviewerRef: 'Elena Vance (Manager)',
          outcomeRef: `Rebased to v${targetTask.version} and applied (-> v${targetTask.version + 1})`,
          proposalState: 'Approved',
          executionState: 'Applied',
          validity: 'Current',
          timestamp: ts,
        },
        ...prev.traces,
      ],
    }));
  };

  const syncTaskToPm = (taskId: string) => {
    if (role !== 'Manager') return;
    const ts = nowStamp();
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              pmSync: {
                ...t.pmSync,
                status: 'Synced',
                lastSyncedAt: ts,
                syncError: undefined,
              },
            }
          : t
      ),
    }));
  };

  const pullPmProgress = (connectorId: string) => {
    const ts = nowStamp();
    setStore((prev) => ({
      ...prev,
      pmConnectors: prev.pmConnectors.map((c) =>
        c.id === connectorId ? { ...c, lastSyncAt: ts } : c
      ),
      tasks: prev.tasks.map((t) =>
        t.id === 'TASK-101'
          ? {
              ...t,
              pmSync: {
                ...t.pmSync,
                externalProgress: 'In Review',
                lastSyncedAt: ts,
              },
            }
          : t
      ),
    }));
  };

  const draftEmployeeOutbox = (
    employeeId: string,
    actionKind:
      | 'Commendation Email'
      | '1-on-1 Check-In Invite'
      | 'Task Load Rebalance'
      | 'Reconciliation Email'
  ) => {
    const emp = store.employees.find((e) => e.id === employeeId);
    if (!emp) return;
    const ts = nowStamp();
    const newItem: OutboxItem = {
      id: `OUT-${String(store.outbox.length + 1).padStart(2, '0')}`,
      projectId: activeProjectId,
      kind: actionKind === 'Commendation Email' || actionKind === 'Reconciliation Email' ? 'Email' : 'Reminder',
      recipient: emp.name,
      recipientRole: 'Member',
      subject: `[${actionKind}] ${emp.name}: ${emp.impactBadge}`,
      body: `Hi ${emp.name},\n\nGenerated from your Worklore Lifecycle Ledger (${ts}):\n${emp.valueSummary}\n\nNext Step: ${actionKind}.`,
      citations: [emp.id, ...emp.timeline.map((t) => t.refId || t.id).slice(0, 2)],
      state: 'Draft',
      restricted: emp.metrics.complianceFlags > 0,
    };
    setStore((prev) => ({ ...prev, outbox: [newItem, ...prev.outbox] }));
    setActiveTab('outbox');
  };

  const updateOutbox = (id: string, updates: Partial<OutboxItem>) => {
    setStore((prev) => ({
      ...prev,
      outbox: prev.outbox.map((o) => (o.id === id ? { ...o, ...updates } : o)),
    }));
  };

  const markOutboxReady = (id: string) => {
    setStore((prev) => ({
      ...prev,
      outbox: prev.outbox.map((o) =>
        o.id === id ? { ...o, state: 'Ready to Send', errorDetail: undefined } : o
      ),
    }));
  };

  const sendOutbox = (id: string, simulateFail = false) => {
    if (role !== 'Manager') return;
    const ts = nowStamp();
    setStore((prev) => ({
      ...prev,
      outbox: prev.outbox.map((o) =>
        o.id === id
          ? simulateFail
            ? {
                ...o,
                state: 'Failed',
                errorDetail: 'Simulated relay timeout. Click Retry to resend.',
              }
            : { ...o, state: 'Sent', sentAt: ts, errorDetail: undefined }
          : o
      ),
    }));
  };

  const draftOutboxFromAlert = (
    alertId: string,
    kind: 'Email' | 'Reminder'
  ) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) return;
    const existing = outbox.find(
      (o) => o.linkedAlertId === alertId && o.kind === kind
    );
    if (existing) {
      setActiveTab('outbox');
      return;
    }

    const newItem: OutboxItem = {
      id: `OUT-${String(store.outbox.length + 1).padStart(2, '0')}`,
      projectId: activeProjectId,
      kind,
      recipient: alert.affectedOwner,
      recipientRole: alert.restricted ? 'Manager' : 'Member',
      subject: `[${alert.category}] ${alert.title}`,
      body: `Hi ${alert.affectedOwner},\n\n${alert.impact}\n\nCited evidence (${alert.sourceId} · ${alert.sourceLocator}): "${alert.citedLine}"`,
      citations: [alert.sourceId, alert.id],
      linkedTaskId: alert.linkedTaskId,
      linkedAlertId: alert.id,
      state: 'Draft',
      restricted: alert.restricted,
    };

    setStore((prev) => ({ ...prev, outbox: [newItem, ...prev.outbox] }));
    setActiveTab('outbox');
  };

  const askQuestion = (question: string) => {
    const q = question.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    const ts = nowStamp();

    let res: ScopedAnswer;

    if (
      (lower.includes('bdt 100') ||
        lower.includes('100') ||
        lower.includes('petty cash') ||
        lower.includes('soc2')) &&
      role === 'Member'
    ) {
      res = {
        id: `QA-${Date.now()}`,
        question: q,
        timestamp: ts,
        status: 'Restricted Access',
        answer:
          'Restricted Access: Matching records belong to a Manager / Restricted source (SRC-03) and cannot be disclosed in the Member view.',
        citations: [],
      };
    } else if (
      lower.includes('bdt 100') ||
      lower.includes('100') ||
      lower.includes('petty cash')
    ) {
      res = {
        id: `QA-${Date.now()}`,
        question: q,
        timestamp: ts,
        status: 'Answered',
        answer:
          'DET-01 flagged a BDT 100.00 shortfall in ENG-SEC-Q4 (BDT 4,200.00 logged vs BDT 4,100.00 voucher on INV-2026-091). Payment approval is paused and OUT-01 is Ready to Send to Elena Vance.',
        citations: [
          { label: 'SRC-03 §1', tab: 'knowledge' },
          { label: 'DET-01', tab: 'command' },
          { label: 'OUT-01', tab: 'outbox' },
        ],
      };
    } else if (lower.includes('blocked') || lower.includes('unapplied')) {
      const blocked = proposals.filter(
        (p) =>
          (p.executionState === 'Failed' || p.executionState === 'Blocked') &&
          isProposalVisible(p)
      );
      res = {
        id: `QA-${Date.now()}`,
        question: q,
        timestamp: ts,
        status: 'Answered',
        answer: `${blocked.length} item(s) are blocked or unapplied: ${blocked
          .map((b) => `${b.id} (${b.executionState}: ${b.executionError || b.reviewNote || 'Pending resolution'})`)
          .join('; ')}.`,
        citations: [{ label: 'Review & Approvals', tab: 'review' }],
      };
    } else if (
      lower.includes('what changed') ||
      lower.includes('deadline') ||
      lower.includes('dec 20')
    ) {
      res = {
        id: `QA-${Date.now()}`,
        question: q,
        timestamp: ts,
        status: 'Answered',
        answer:
          'DEC-002 updated TASK-102 (API Schema Freeze) from Dec 14 to Dec 16 (superseding DEC-001B). PROP-201 proposes moving TASK-101 from Dec 18 to Dec 20 for two GDPR checks and is Awaiting Review.',
        citations: [
          { label: 'DEC-002', tab: 'outbox' },
          { label: 'PROP-201', tab: 'review' },
          { label: 'SRC-02', tab: 'knowledge' },
        ],
      };
    } else {
      res = {
        id: `QA-${Date.now()}`,
        question: q,
        timestamp: ts,
        status: 'Insufficient Evidence',
        answer:
          'Insufficient Evidence: No approved record, permitted source, or activity trace in this project supports an answer to that question.',
        citations: [],
      };
    }

    setStore((prev) => ({
      ...prev,
      qaByProject: {
        ...prev.qaByProject,
        [activeProjectId]: [res, ...(prev.qaByProject[activeProjectId] ?? [])],
      },
    }));
  };

  const resetSample = () => {
    const def = defaultState();
    setStore(def);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <WorkloreContext.Provider
      value={{
        projects,
        activeProject,
        activeProjectId,
        setActiveProjectId,
        activeTab,
        setActiveTab,
        theme,
        toggleTheme,
        role,
        setRole,
        sources,
        tasks,
        proposals,
        alerts,
        outbox,
        traces,
        pmConnectors: store.pmConnectors,
        employees: store.employees.filter((e) => e.projectId === activeProjectId),
        qaHistory,
        isSourceVisible,
        isTaskVisible,
        isProposalVisible,
        isAlertVisible,
        isOutboxVisible,
        addSource,
        confirmInitialDecision,
        removeSource,
        importTranscript,
        editProposal,
        approveProposal,
        rejectProposal,
        retryExecution,
        syncTaskToPm,
        pullPmProgress,
        draftEmployeeOutbox,
        updateOutbox,
        markOutboxReady,
        sendOutbox,
        draftOutboxFromAlert,
        askQuestion,
        resetSample,
      }}
    >
      {children}
    </WorkloreContext.Provider>
  );
};

export const useWorklore = () => {
  const ctx = useContext(WorkloreContext);
  if (!ctx) throw new Error('useWorklore must be used inside WorkloreProvider');
  return ctx;
};
