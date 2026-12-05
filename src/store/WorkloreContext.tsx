import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { WorkloreContext } from './context';
import type {
  OutboxItem,
  PrimaryTabId,
  ProjectSource,
  SourceVisibility,
  TaskFields,
  UserRole,
} from '../types';
import { projects } from '../domain/seed';
import { execute } from '../domain/commands';
import { projectView } from '../domain/access';
import { query } from '../domain/projections';
import type { Command, WorkspaceState } from '../domain/model';
import { loadWorkspace } from '../domain/persistence';
import { useNavigation } from '../ui/navigation';

export const STORAGE_KEY = 'worklore_workspace_v4';

function useWorkspace() {
  const [loaded] = useState(() =>
    loadWorkspace({ getItem: (key) => localStorage.getItem(key) }, STORAGE_KEY),
  );
  const [store, setStore] = useState<WorkspaceState>(loaded.state);
  const storeRef = useRef(store);
  const navigation = useNavigation();
  const activeProjectId = navigation.projectId;
  const activeTab = navigation.tab;
  const setActiveProjectId = (id: string) => navigation.navigate(id, activeTab);
  const setActiveTab = (tab: PrimaryTabId) => navigation.navigate(activeProjectId, tab);
  const [role, setRole] = useState<UserRole>('Manager');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('worklore_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [storageWarning, setStorageWarning] = useState(loaded.warning);
  useEffect(() => {
    try {
      localStorage.setItem('worklore_theme', theme);
    } catch {
      /* Workspace persistence shows a warning separately. */
    }
  }, [theme]);
  useEffect(() => {
    setNotice(null);
  }, [role, activeProjectId]);
  const actor = { projectId: activeProjectId, role };
  const update = (next: WorkspaceState) => {
    storeRef.current = next;
    setStore(next);
  };
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      setStorageWarning(
        'Browser storage is unavailable. Changes last only while this tab remains open.',
      );
    }
  }, [store]);
  const command = (action: Command) => {
    const result = execute(storeRef.current, actor, action);
    if (result.ok) update(result.state);
    setNotice({ ok: result.ok, message: result.message });
    return result;
  };
  const view = projectView(store, actor);
  return {
    navigation,
    projects,
    activeProject: projects.find((p) => p.id === activeProjectId) ?? projects[0],
    activeProjectId,
    setActiveProjectId,
    activeTab,
    setActiveTab,
    setWorkView: (view: 'proposals' | 'commitments' | 'history', filter?: string) =>
      navigation.navigate(activeProjectId, 'review', undefined, { view, filter }),
    openSection: (section: 'risks' | 'ask') =>
      navigation.navigate(activeProjectId, 'command', undefined, { section }),
    role,
    setRole,
    theme,
    toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    notice,
    setNotice,
    storageWarning,
    ...view,
    qaHistory: view.qaHistory.map((q) => ({
      ...query(store, actor, q.question),
      id: q.id,
      timestamp: q.timestamp,
    })),
    command,
    isSourceVisible: (s: ProjectSource | undefined) =>
      !!s && view.sources.some((r) => r.id === s.id),
    isTaskVisible: (r: { id: string }) => view.tasks.some((t) => t.id === r.id),
    isProposalVisible: (r: { id: string }) => view.proposals.some((t) => t.id === r.id),
    isAlertVisible: (r: { id: string }) => view.alerts.some((t) => t.id === r.id),
    isOutboxVisible: (r: { id: string }) => view.outbox.some((t) => t.id === r.id),
    addSource: (input: {
      title: string;
      kind: ProjectSource['kind'];
      visibility: SourceVisibility;
      content: string;
      isScannedUnsupported?: boolean;
    }) => {
      const r = command({ type: 'addSource', input });
      return { ...r, sourceId: r.recordId ?? '' };
    },
    confirmInitialDecision: (input: {
      sourceId: string;
      title: string;
      owner: string;
      dueDate: string;
      passage: string;
    }) => command({ type: 'baseline', input }),
    removeSource: (id: string) => command({ type: 'removeSource', id }),
    importTranscript: (input: {
      title: string;
      meetingDate: string;
      content: string;
      visibility?: SourceVisibility;
    }) => command({ type: 'transcript', input }).count ?? 0,
    editProposal: (id: string, values: Partial<TaskFields>, expectedRevision?: number) =>
      command({ type: 'edit', id, values, expectedRevision }),
    approveProposal: (id: string, note?: string, expectedRevision?: number) =>
      command({ type: 'approve', id, note, expectedRevision }),
    rejectProposal: (id: string, note: string, expectedRevision?: number) =>
      command({ type: 'reject', id, note, expectedRevision }),
    retryExecution: (id: string) => command({ type: 'retry', id }),
    syncTaskToPm: (id: string) => command({ type: 'sync', id }),
    pullPmProgress: (id: string) => command({ type: 'pull', id }),
    draftEmployeeOutbox: (id: string, action: string) =>
      command({ type: 'employeeDraft', id, action }),
    updateOutbox: (id: string, values: Partial<OutboxItem>) =>
      command({ type: 'updateOutbox', id, values }),
    markOutboxReady: (id: string) => command({ type: 'ready', id }),
    sendOutbox: (id: string, fail = false) => command({ type: 'send', id, fail }),
    draftOutboxFromAlert: (id: string, kind: 'Email' | 'Reminder') =>
      command({ type: 'alertDraft', id, kind }),
    askQuestion: (question: string) => {
      if (!question.trim()) return;
      const state = storeRef.current;
      const answer = query(state, actor, question.trim());
      update({
        ...state,
        qaByProject: {
          ...state.qaByProject,
          [activeProjectId]: [...(state.qaByProject[activeProjectId] ?? []), answer].slice(-20),
        },
      });
    },
    resetSample: () => command({ type: 'reset', confirmed: true }),
  };
}
// Context identity is owned by context.ts across provider hot reloads.
export type WorkloreContextValue = ReturnType<typeof useWorkspace>;
export function WorkloreProvider({ children }: { children: ReactNode }) {
  return <WorkloreContext.Provider value={useWorkspace()}>{children}</WorkloreContext.Provider>;
}
export function useWorklore() {
  const context = useContext(WorkloreContext);
  if (!context) throw new Error('WorkloreProvider is required.');
  return context;
}
