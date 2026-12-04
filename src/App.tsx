import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Home,
  LayoutDashboard,
  Lock,
  Mail,
  Menu,
  Moon,
  Network,
  Search,
  Sun,
  Users,
} from 'lucide-react';
import { QuickFindModal } from './components/QuickFindModal';
import { CommandPage } from './screens/CommandPage';
import { GraphPage } from './screens/GraphPage';
import { KnowledgePage } from './screens/KnowledgePage';
import { LandingPage } from './screens/LandingPage';
import { OutboxMemoryPage } from './screens/OutboxMemoryPage';
import { PeopleHistoryPage } from './screens/PeopleHistoryPage';
import { ReviewTasksPage } from './screens/ReviewTasksPage';
import { useWorklore, WorkloreProvider } from './store/WorkloreContext';
import { PrimaryTabId, UserRole } from './types';

const PAGE_TREE: Array<{
  id: PrimaryTabId;
  icon: React.FC<{ size?: number }>;
  label: string;
}> = [
  { id: 'command', icon: LayoutDashboard, label: 'Command & Detective' },
  { id: 'knowledge', icon: BookOpen, label: 'Knowledge & Sources' },
  { id: 'graph', icon: Network, label: 'Knowledge Graph' },
  { id: 'review', icon: CheckSquare, label: 'Meeting Review & Tasks' },
  { id: 'people', icon: Users, label: 'People & History' },
  { id: 'outbox', icon: Mail, label: 'Outbox & Memory' },
];

const NotionWorkspace: React.FC = () => {
  const {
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
    proposals,
    alerts,
    outbox,
    isProposalVisible,
    isAlertVisible,
    isOutboxVisible,
  } = useWorklore();

  const [inWorkspace, setInWorkspace] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [quickFindOpen, setQuickFindOpen] = useState(false);

  const handleEnterWorkspace = (
    chosenRole?: UserRole,
    targetTab?: PrimaryTabId
  ) => {
    if (chosenRole) setRole(chosenRole);
    if (targetTab) setActiveTab(targetTab);
    setInWorkspace(true);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickFindOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openAlerts = alerts.filter(isAlertVisible).length;
  const pendingReviews = proposals
    .filter(isProposalVisible)
    .filter(
      (p) =>
        p.proposalState === 'Awaiting Review' ||
        p.proposalState === 'Needs Clarification' ||
        p.executionState === 'Failed'
    ).length;
  const queuedOutbox = outbox
    .filter(isOutboxVisible)
    .filter((o) => o.state !== 'Sent').length;

  const currentPage =
    PAGE_TREE.find((p) => p.id === activeTab) ?? PAGE_TREE[0];

  if (!inWorkspace) {
    return <LandingPage onEnterWorkspace={handleEnterWorkspace} />;
  }

  return (
    <div className="notion-shell">
      {/* Collapsible Left Sidebar (240px) */}
      <aside className={`notion-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div>
          <div className="ws-switcher">
            <span className="ws-icon">W</span>
            <select
              aria-label="Workspace Project Switcher"
              value={activeProjectId}
              onChange={(e) => setActiveProjectId(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                fontWeight: 600,
                fontSize: 13.5,
                padding: '2px 4px',
              }}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  Worklore · {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="sidebar-btn"
            onClick={() => setQuickFindOpen(true)}
            style={{ marginBottom: 6 }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Search size={14} /> Search
            </span>
            <span className="sidebar-count">⌘K</span>
          </button>

          <div className="sidebar-section-label">Workspace Pages</div>
          <nav className="stack-sm" style={{ gap: 2 }} aria-label="Workspace Pages">
            {PAGE_TREE.map((item) => {
              const Icon = item.icon;
              const count =
                item.id === 'command'
                  ? openAlerts
                  : item.id === 'review'
                    ? pendingReviews
                    : item.id === 'outbox'
                      ? queuedOutbox
                      : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-btn ${
                    activeTab === item.id ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon size={14} />
                    <span>{item.label}</span>
                  </span>
                  {count > 0 && <span className="sidebar-count">{count}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-hairline)',
            paddingTop: 10,
            fontSize: 11.5,
            color: 'var(--text-muted)',
            paddingLeft: 6,
          }}
        >
          <div>Worklore · AetherMind 2026</div>
          <div>UN SDG 8.2 · Sample / Simulated</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="notion-main-wrap">
        <header className="breadcrumb-bar">
          <div className="breadcrumb-left">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle Sidebar"
            >
              <Menu size={14} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setInWorkspace(false)}
              title="Back to Worklore Home"
            >
              <Home size={13} />
            </button>
            <span>{activeProject.name}</span>
            <span>/</span>
            <strong style={{ color: 'var(--text-primary)' }}>
              {currentPage.label}
            </strong>
          </div>

          <div className="breadcrumb-right">
            <div className="role-switch" role="group" aria-label="Demo Role">
              <button
                type="button"
                className={`role-btn ${role === 'Manager' ? 'active' : ''}`}
                onClick={() => setRole('Manager')}
              >
                Manager
              </button>
              <button
                type="button"
                className={`role-btn ${role === 'Member' ? 'active' : ''}`}
                onClick={() => setRole('Member')}
              >
                Member
              </button>
            </div>

            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleTheme}
              title="Toggle Light / Dark Mode"
            >
              {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>

            <span className="badge badge-priv">
              <Lock size={11} /> Self-Hosted · Local DB Only
            </span>
            <span className="badge badge-muted">Sample / Simulated</span>
          </div>
        </header>

        <main className="notion-canvas">
          {activeTab === 'command' && <CommandPage />}
          {activeTab === 'knowledge' && <KnowledgePage />}
          {activeTab === 'graph' && <GraphPage />}
          {activeTab === 'review' && <ReviewTasksPage />}
          {activeTab === 'people' && <PeopleHistoryPage />}
          {activeTab === 'outbox' && <OutboxMemoryPage />}
        </main>
      </div>

      <QuickFindModal
        open={quickFindOpen}
        onClose={() => setQuickFindOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <WorkloreProvider>
      <NotionWorkspace />
    </WorkloreProvider>
  );
}

export default App;
