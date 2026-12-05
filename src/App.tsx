import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCheck,
  CircleHelp,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Network,
  Search,
  Settings2,
  Sun,
  Users,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
  ArrowRight,
} from 'lucide-react';
import { WorkloreProvider, useWorklore } from './store/WorkloreContext';
import type { UserRole } from './types';
import type { RecordKind } from './domain/model';
import { isOpen } from './domain/model';
import { Empty, Modal } from './ui/primitives';
import { RecordDialog } from './ui/RecordDialog';
import { AppSelect } from './ui/Select';
import { LandingPage } from './screens/LandingPage';
import { CommandPage } from './screens/CommandPage';
import { KnowledgePage } from './screens/KnowledgePage';
import { ReviewTasksPage } from './screens/ReviewTasksPage';
import { GraphPage } from './screens/GraphPage';
import { PeopleHistoryPage } from './screens/PeopleHistoryPage';
import { OutboxMemoryPage } from './screens/OutboxMemoryPage';

const pages = [
  { id: 'command', label: 'Overview', icon: LayoutDashboard },
  { id: 'knowledge', label: 'Sources', icon: BookOpen },
  { id: 'review', label: 'Proposals & commitments', icon: CheckCheck },
  { id: 'graph', label: 'Knowledge graph', icon: Network },
  { id: 'people', label: 'People & history', icon: Users },
  { id: 'outbox', label: 'Outbox & memory', icon: Mail },
] as const;

function Workspace() {
  const w = useWorklore();
  const [mobileNav, setMobileNav] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [demo, setDemo] = useState(false);
  const [account, setAccount] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [reset, setReset] = useState(false);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', w.theme);
  }, [w.theme]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k' &&
        w.navigation.workspace
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [w.navigation.workspace]);
  if (!w.navigation.workspace) return <LandingPage />;
  const pending = w.proposals.filter(isOpen).length;
  const nav = (
    <nav aria-label="Workspace pages">
      {pages.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          aria-label={label}
          title={
            id === 'knowledge'
              ? `${w.sources.length} available sources`
              : collapsed
                ? label
                : undefined
          }
          className={`nav-item ${id === w.activeTab ? 'active' : ''}`}
          aria-current={id === w.activeTab ? 'page' : undefined}
          onClick={() => {
            w.setActiveTab(id);
            setMobileNav(false);
          }}
        >
          <Icon size={19} aria-hidden="true" />
          <span>{label}</span>
          {id === 'knowledge' && (
            <span className="nav-count" aria-hidden="true">
              {w.sources.length}
            </span>
          )}
          {id === 'review' && pending > 0 && (
            <span className="nav-count" aria-hidden="true">
              {pending}
            </span>
          )}
        </button>
      ))}
    </nav>
  );
  const Page = {
    command: CommandPage,
    knowledge: KnowledgePage,
    review: ReviewTasksPage,
    graph: GraphPage,
    people: PeopleHistoryPage,
    outbox: OutboxMemoryPage,
  }[w.activeTab];
  return (
    <div className={`workspace ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Skip to content
      </a>
      <aside className="sidebar">
        <div className="sidebar-scroll">
          <button className="brand" onClick={w.navigation.home} aria-label="Worklore home">
            <span className="brand-mark">
              w<span>•</span>
            </span>
            <span className="brand-name">worklore</span>
          </button>
          <div className="workspace-label">
            <span className="workspace-monogram">A</span>
            <div>
              <strong>Acme workspace</strong>
              <span>Sample company</span>
            </div>
          </div>
          <p className="nav-section-label">WORKSPACE</p>
          {nav}
        </div>
        <div className="sidebar-bottom">
          <button className="nav-item" aria-label="Demo" title="Demo" onClick={() => setDemo(true)}>
            <CircleHelp size={18} aria-hidden="true" />
            <span>Demo & sample data</span>
          </button>
          <button
            className="nav-item"
            aria-label="Settings"
            title="Settings"
            onClick={() => setSettings(true)}
          >
            <Settings2 size={18} aria-hidden="true" />
            <span>Settings</span>
          </button>
          <button
            className="sidebar-person"
            aria-label="Account"
            title="Account"
            onClick={() => setAccount(true)}
          >
            <span className="avatar small">{w.role === 'Manager' ? 'EV' : 'NR'}</span>
            <div>
              <strong>{w.role === 'Manager' ? 'Elena Vance' : 'Nadia Rahman'}</strong>
              <span>{w.role} preview</span>
            </div>
          </button>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div className="row">
            <button
              className="icon-button sidebar-toggle"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </button>
            <button
              className="icon-button mobile-only"
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={21} />
            </button>
            <button
              className="workspace-search"
              aria-label="Search workspace"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={18} aria-hidden="true" />
              <span>Search workspace</span>
              <kbd>Ctrl K</kbd>
            </button>
          </div>
          <div className="topbar-controls">
            <label className="header-select">
              <span>Project</span>
              <AppSelect
                label="Project"
                value={w.activeProjectId}
                onValueChange={w.setActiveProjectId}
                options={w.projects.map((p) => ({ value: p.id, label: p.name }))}
              />
            </label>
            <label className="header-select">
              <span>Preview role</span>
              <AppSelect
                label="Preview role"
                value={w.role}
                onValueChange={(value) => w.setRole(value as UserRole)}
                options={['Manager', 'Member']}
              />
            </label>
            <button
              className="icon-button"
              aria-label={w.theme === 'light' ? 'Use dark theme' : 'Use light theme'}
              onClick={w.toggleTheme}
            >
              {w.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </header>
        <div className="demo-bar">
          <strong>Local demo</strong>
          <span className="demo-bar-detail">
            Sample data · Simulated AI, integrations and permissions
          </span>
          <button onClick={() => setDemo(true)}>
            What’s real here? <ArrowUpRight size={12} />
          </button>
        </div>
        <main
          id="main-content"
          tabIndex={-1}
          className={`page-content${w.activeTab === 'graph' ? ' graph-page-content' : ''}`}
        >
          {w.storageWarning && (
            <div role="status" className="callout warning">
              {w.storageWarning}
            </div>
          )}
          <Page key={`${w.activeTab}:${w.activeProjectId}:${w.role}`} />
          <footer className="workspace-footer">
            <span>Worklore</span>
            <span>
              {w.activeProject.code} / {w.role.toUpperCase()} PREVIEW
            </span>
          </footer>
        </main>
      </div>
      {w.notice && !w.navigation.record && (
        <div
          className={`toast ${w.notice.ok ? '' : 'error'}`}
          role={w.notice.ok ? 'status' : 'alert'}
        >
          <span>{w.notice.message}</span>
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => w.setNotice(null)}
          >
            <X size={17} />
          </button>
        </div>
      )}
      <Modal
        open={mobileNav}
        onClose={() => setMobileNav(false)}
        title="Workspace navigation"
        className="navigation-modal"
      >
        {nav}
        <button
          className="button secondary"
          onClick={() => {
            setMobileNav(false);
            setDemo(true);
          }}
        >
          Demo & sample data
        </button>
        <button
          className="button secondary"
          onClick={() => {
            setMobileNav(false);
            setSettings(true);
          }}
        >
          Settings
        </button>
        <button
          className="button secondary"
          onClick={() => {
            setMobileNav(false);
            setAccount(true);
          }}
        >
          Account
        </button>
      </Modal>
      <SearchDialog
        key={`${w.activeProjectId}:${w.role}`}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
      <RecordDialog />
      <Modal
        open={settings}
        onClose={() => setSettings(false)}
        title="Settings"
        description="Adjust your local workspace."
      >
        <div className="detail-stack">
          <div className="setting-row">
            <h3>Appearance</h3>
            <p>Choose the theme that is most comfortable for you.</p>
            <button className="button secondary" onClick={w.toggleTheme}>
              {w.theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
              {w.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            </button>
          </div>
          <div className="setting-row desktop-only">
            <h3>Navigation</h3>
            <p>Keep labels visible or collapse the sidebar to give your work more room.</p>
            <button className="button secondary" onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? 'Show navigation labels' : 'Use compact sidebar'}
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        open={account}
        onClose={() => setAccount(false)}
        title="Account"
        description="Local demo identity"
      >
        <div className="detail-stack">
          <div className="row">
            <UserRound size={24} />
            <div>
              <h2>{w.role === 'Manager' ? 'Elena Vance' : 'Nadia Rahman'}</h2>
              <p className="muted">{w.role} preview · Acme workspace</p>
            </div>
          </div>
          <p>
            No account or sign-in is connected. Use Preview role in the header to explore each role.
            Authentication and server permissions are planned.
          </p>
          <button
            className="button secondary"
            onClick={() => {
              setAccount(false);
              w.navigation.home();
            }}
          >
            Return to introduction
          </button>
        </div>
      </Modal>
      <Modal
        open={demo}
        onClose={() => {
          setDemo(false);
          setReset(false);
        }}
        title="About this prototype"
        description="AetherMind 2026 · Industry track · Frontend mockup"
      >
        <div className="detail-stack">
          <h2>Explore confidently. Know the boundaries.</h2>
          <div className="setting-row">
            <strong>Working in this demo</strong>
            <p>
              Local text uploads, review decisions, revisions, task updates, source links, graph
              navigation, draft editing, activity history, responsive layouts and browser
              persistence.
            </p>
          </div>
          <div className="setting-row">
            <strong>Simulated or planned</strong>
            <p>
              AI reasoning, private model deployment, authentication, permission enforcement on a
              server, PDF / OCR, email delivery and real Jira / ClickUp API connections. The role
              selector is a UI preview, not a security boundary.
            </p>
          </div>
          <div className="setting-row">
            <strong>Your local data</strong>
            <p>
              Workspace changes are stored in this browser. Use sample material. Clearing browser
              storage clears your local changes; no account is created.
            </p>
          </div>
          <div className="setting-row">
            <strong>Presentation path</strong>
            <p>
              Review the deadline proposal → approve it → inspect the updated task → create a fresh
              reminder → review and simulate sending. Then try a missing owner, failed update,
              Member preview and empty Beta project.
            </p>
          </div>
          <div className="danger-zone">
            <h3>Reset {w.activeProject.name}</h3>
            <p>
              Restore this project’s original sample (or empty Beta). This clears its local
              additions and review history. Other projects stay unchanged.
            </p>
            {w.role !== 'Manager' ? (
              <p>A Manager preview is required to reset a project.</p>
            ) : !reset ? (
              <button className="button secondary" onClick={() => setReset(true)}>
                Reset this project…
              </button>
            ) : (
              <div className="row wrap">
                <button className="button secondary" onClick={() => setReset(false)}>
                  Keep my changes
                </button>
                <button
                  className="button danger"
                  onClick={() => {
                    w.command({ type: 'reset', confirmed: true });
                    setDemo(false);
                    setReset(false);
                  }}
                >
                  Confirm project reset
                </button>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const w = useWorklore();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);
  useEffect(() => {
    document.getElementById(`search-result-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  const all: Array<{ id: string; title: string; kind: RecordKind }> = [
    ...w.sources.map((r) => ({ id: r.id, title: r.title, kind: 'source' as const })),
    ...w.tasks.map((r) => ({ id: r.id, title: r.fields.title, kind: 'task' as const })),
    ...w.proposals.map((r) => ({
      id: r.id,
      title:
        r.proposedValues.title ??
        w.tasks.find((t) => t.id === r.targetTaskId)?.fields.title ??
        'Decision',
      kind: 'proposal' as const,
    })),
    ...w.alerts.map((r) => ({ id: r.id, title: r.title, kind: 'alert' as const })),
    ...w.employees.map((r) => ({ id: r.id, title: r.name, kind: 'person' as const })),
    ...w.outbox.map((r) => ({ id: r.id, title: r.subject, kind: 'outbox' as const })),
    ...w.traces.map((r) => ({ id: r.id, title: r.label, kind: 'trace' as const })),
  ];
  const shortcuts = [
    ...pages
      .filter((p) => p.id !== 'review')
      .map((p) => ({
        id: `page-${p.id}`,
        title: p.label,
        kind: 'Go to' as const,
        run: () => w.setActiveTab(p.id),
      })),
    ...(['proposals', 'commitments', 'history'] as const).map((view) => ({
      id: `view-${view}`,
      title:
        view === 'history'
          ? 'Decision history'
          : view === 'proposals'
            ? 'Proposals'
            : 'Commitments',
      kind: 'Go to' as const,
      run: () => w.setWorkView(view),
    })),
    {
      id: 'risks',
      title: 'Risk signals',
      kind: 'Go to' as const,
      run: () => w.openSection('risks'),
    },
  ];
  const needle = query.trim().toLowerCase();
  const results = [
    ...(needle
      ? all.filter((r) => `${r.id} ${r.title}`.toLowerCase().includes(needle))
      : all.slice(0, 6)),
    ...shortcuts.filter((r) => !needle || r.title.toLowerCase().includes(needle)),
    ...(needle
      ? [
          {
            id: 'ask',
            title: `Ask company memory: ${query.trim()}`,
            kind: 'Ask' as const,
            run: () => {
              w.askQuestion(query);
              w.openSection('ask');
            },
          },
        ]
      : []),
  ];
  const choose = (r: (typeof results)[number]) => {
    onClose();
    if ('run' in r) r.run();
    else w.navigation.openRecord({ projectId: w.activeProjectId, kind: r.kind, id: r.id });
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Search workspace"
      description={`${w.activeProject.name} · Only records available to your preview role`}
      className="search-modal"
      initialFocus={input}
    >
      <div className="search-input">
        <Search size={20} aria-hidden="true" />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={true}
          aria-controls="workspace-search-results"
          aria-activedescendant={results.length ? `search-result-${active}` : undefined}
          aria-label="Find a record"
          placeholder="Search a name, task, source or decision ID…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              if (results.length)
                setActive(
                  (current) =>
                    (current + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length,
                );
            }
            if (e.key === 'Enter' && results[active]) {
              e.preventDefault();
              choose(results[active]);
            }
          }}
        />
      </div>
      <div className="search-results-label">
        {query.trim() ? `${results.length} results` : 'Records & shortcuts'}
      </div>
      <div
        className="search-results"
        id="workspace-search-results"
        role="listbox"
        aria-label="Matching records"
      >
        {results.map((r, index) => (
          <button
            key={`${r.kind}:${r.id}`}
            id={`search-result-${index}`}
            role="option"
            aria-selected={active === index}
            onMouseMove={() => setActive(index)}
            onClick={() => choose(r)}
          >
            <span className="search-kind">{r.kind}</span>
            <div>
              <span className="tiny">{r.id}</span>
              <strong>{r.title}</strong>
            </div>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        ))}
        {!results.length && (
          <Empty
            title="No matching records"
            text="Try another term, or check the project and role selected."
          />
        )}
      </div>
      <div className="search-footer">
        <span>↑ ↓ to move · Enter to open</span>
        <span>Esc to close</span>
      </div>
    </Modal>
  );
}

export default function App() {
  return (
    <WorkloreProvider>
      <Workspace />
    </WorkloreProvider>
  );
}
