import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Cpu,
  Database,
  Lock,
  Mail,
  Moon,
  Network,
  Scale,
  Send,
  Server,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { PrimaryTabId, UserRole } from '../types';

interface LandingPageProps {
  onEnterWorkspace: (role?: UserRole, targetTab?: PrimaryTabId) => void;
}

type PreviewTab = 'detective' | 'diff' | 'graph' | 'outbox';

const TEN_WINNING_FEATURES: Array<{
  num: string;
  Icon: React.FC<{ size?: number }>;
  title: string;
  desc: string;
  wide: boolean;
}> = [
  {
    num: '01',
    Icon: Brain,
    title: 'Three-Layer Institutional Memory & Source-Linked RAG',
    desc: 'Answers from current approved truth with exact passage citations, strictly separating raw files from approved company state.',
    wide: false,
  },
  {
    num: '02',
    Icon: Network,
    title: 'Live Company Knowledge Graph',
    desc: 'Visual map linking People, Projects, Documents, Decisions, Tasks, and Risks with role-based access boundaries.',
    wide: false,
  },
  {
    num: '03',
    Icon: Bot,
    title: 'Collaborating Multi-Agent Workforce & Reusable Skills',
    desc: 'Meeting, Company Detective, Contract/Finance Analyst, and Chief-of-Staff agents operating under explicit company rules.',
    wide: false,
  },
  {
    num: '04',
    Icon: ShieldAlert,
    title: 'Company Detective: Anomaly, Finance & Legal Radar',
    desc: 'Identifies BDT 100 variances, contractual SLA exposure, and scope drift automatically before financial or legal damage occurs.',
    wide: true,
  },
  {
    num: '05',
    Icon: Scale,
    title: 'Baseline-vs-Proposal Diff Engine',
    desc: 'Side-by-side comparison of current approved records against new meeting proposals (Dec 18 to Dec 20).',
    wide: false,
  },
  {
    num: '06',
    Icon: CheckSquare,
    title: 'Human-in-the-Loop Approval Gate & Revision Control',
    desc: 'Mandatory manager sign-off. Edits create new revisions, and missing owners block execution until resolved.',
    wide: false,
  },
  {
    num: '07',
    Icon: Mail,
    title: 'Free-Tier Jira & ClickUp Sync + One-Click Outbox',
    desc: 'Pulls progress from ClickUp and Jira Cloud free tiers, pushes approved changes only, and dispatches cited emails and reminders.',
    wide: false,
  },
  {
    num: '08',
    Icon: ClipboardList,
    title: 'Day-1-to-Date Employee Value Intelligence',
    desc: 'Chronological onboarding, delivery, and compliance ledger with evidence-based impact briefs requiring Manager review.',
    wide: false,
  },
  {
    num: '09',
    Icon: Lock,
    title: 'Permission-Aware Isolation & Checkpointed Audit Trail',
    desc: 'Manager vs. Member redaction across graph and Q&A, plus full Source to Proposal to Approval to Execution audit traces.',
    wide: true,
  },
  {
    num: '10',
    Icon: Cpu,
    title: 'Hybrid Model Routing & Self-Hosted Local AI',
    desc: 'Keeps sensitive HR, legal, and financial workloads 100% local inside your company database with deterministic routing.',
    wide: false,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterWorkspace,
}) => {
  const { theme, toggleTheme } = useWorklore();
  const [previewTab, setPreviewTab] = useState<PreviewTab>('detective');
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);
  const [companyName, setCompanyName] = useState('Acme Enterprise');
  const [email, setEmail] = useState('elena@worklore.example');

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMode(null);
    onEnterWorkspace('Manager', 'command');
  };

  return (
    <div className="landing-shell">
      {/* Sticky Top Navbar (64px) */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                flexShrink: 0,
              }}
            >
              <span className="ws-icon" style={{ width: 26, height: 26 }}>
                W
              </span>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 16,
                  letterSpacing: '-0.02em',
                }}
              >
                Worklore
              </span>
            </div>

            <nav className="landing-links" aria-label="Landing Sections">
              <a href="#why-worklore" className="landing-link">
                Why Worklore
              </a>
              <a href="#features-10" className="landing-link">
                Core Features
              </a>
              <a href="#self-hosted-security" className="landing-link">
                Self-Hosted Security
              </a>
              <a href="#live-preview" className="landing-link">
                Live Preview
              </a>
            </nav>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleTheme}
              title="Toggle Light / Dark Mode"
            >
              {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ border: 'none', background: 'transparent' }}
              onClick={() => setAuthMode('login')}
            >
              Log in
            </button>
            <button
              type="button"
              className="landing-btn-solid"
              onClick={() => setAuthMode('register')}
            >
              Register Company
            </button>
          </div>
        </div>
      </header>

      <main className="landing-container">
        {/* Section 1: Editorial Hero + Self-Hosted Trust Strip + Interactive Product Window */}
        <section className="hero-section">
          <div className="hero-eyebrow">
            <span>Self-Hosted Company AI Operating System</span>
            <span>·</span>
            <span className="mono">Built for AetherMind 2026</span>
          </div>

          <h1 className="hero-title">
            Run your company on approved truth. Fully self-hosted inside your
            infrastructure.
          </h1>

          <p className="hero-sub">
            <strong>Worklore</strong> is the private Company AI Operating System
            that turns meetings, contracts, and daily operations into verified
            decisions, automated tasks, risk alerts, and institutional memory,
            while keeping every record inside your company database.
          </p>

          <div
            style={{
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              className="landing-btn-solid"
              style={{ padding: '10px 18px', fontSize: 14 }}
              onClick={() => onEnterWorkspace('Manager', 'command')}
            >
              Enter Workspace <ArrowRight size={15} style={{ marginLeft: 4 }} />
            </button>
            <button
              type="button"
              className="btn"
              style={{ padding: '10px 18px', fontSize: 14 }}
              onClick={() => setAuthMode('register')}
            >
              Register Company
            </button>
          </div>

          {/* Self-Hosted Zero-Exfiltration Trust Strip */}
          <div
            className="bento-3"
            style={{ width: '100%', marginTop: 28, textAlign: 'left' }}
          >
            <div className="callout">
              <span className="callout-icon">
                <Server size={18} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                  100% Self-Hosted Deployment
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Runs on your company&apos;s own servers or private VPC.
                </div>
              </div>
            </div>
            <div className="callout">
              <span className="callout-icon">
                <Database size={18} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                  Zero Data Leaves Your Database
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Documents, transcripts, financials, and vector memory stay
                  strictly inside your private infrastructure.
                </div>
              </div>
            </div>
            <div className="callout">
              <span className="callout-icon">
                <Lock size={18} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                  Hybrid / Local Model Routing
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Process sensitive HR, legal, and financial records on local
                  models (Ollama / on-prem) with zero external retention.
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 4-Tab Notion Preview Window */}
          <div id="live-preview" className="preview-frame">
            <div className="preview-chrome">
              <div className="preview-tabs">
                {(
                  [
                    ['detective', '1. Company Detective (BDT 100 Catch)'],
                    ['diff', '2. Baseline Diff & Approval'],
                    ['graph', '3. Live Knowledge Graph'],
                    ['outbox', '4. One-Click Outbox'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`preview-tab ${
                      previewTab === id ? 'active' : ''
                    }`}
                    onClick={() => setPreviewTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="badge badge-priv">
                SELF-HOSTED · AIR-GAPPED DB
              </span>
            </div>

            <div style={{ padding: 22 }}>
              {previewTab === 'detective' && (
                <div className="stack-sm">
                  <div className="callout callout-red">
                    <span className="callout-icon">
                      <AlertTriangle size={18} />
                    </span>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          alignItems: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className="badge badge-err">FINANCIAL RISK</span>
                        <strong>
                          BDT 100 Unapproved Petty Cash Discrepancy
                        </strong>
                        <span
                          className="mono"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          DET-01 · Owner: Elena Vance
                        </span>
                      </div>
                      <div style={{ fontSize: 13, marginTop: 4 }}>
                        ENG-SEC-Q4 ledger logged{' '}
                        <span className="mono">BDT 4,200.00</span> against a{' '}
                        <span className="mono">BDT 4,100.00</span> voucher.
                        Payment hold applied automatically.
                      </div>
                    </div>
                  </div>
                  <div className="callout callout-amber">
                    <span className="callout-icon">
                      <Scale size={18} />
                    </span>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          alignItems: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className="badge badge-err">LEGAL RISK</span>
                        <strong>
                          Contractual SLA Exposure on Legacy CSV Exporter
                        </strong>
                      </div>
                      <div style={{ fontSize: 13, marginTop: 4 }}>
                        Partner SLA Addendum (§4.2) protects 312 active daily
                        jobs through <span className="mono">2027-03-31</span>.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === 'diff' && (
                <div className="grid-2">
                  <div className="callout">
                    <div>
                      <div
                        className="mono"
                        style={{ color: 'var(--text-muted)', marginBottom: 4 }}
                      >
                        PROP-201 · rev 1 · NEEDS REVIEW
                      </div>
                      <strong>Finalize Q4 Compliance Audit Checklist</strong>
                      <div style={{ fontSize: 13, marginTop: 6 }}>
                        Due Date:{' '}
                        <span
                          className="mono"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          2026-12-18
                        </span>{' '}
                        → <strong className="mono">2026-12-20</strong>
                      </div>
                      <div
                        style={{
                          fontSize: 12.5,
                          color: 'var(--text-muted)',
                          marginTop: 4,
                        }}
                      >
                        &ldquo;Legal requested two additional GDPR data-flow
                        checks.&rdquo;
                      </div>
                    </div>
                  </div>
                  <div className="callout callout-amber">
                    <div>
                      <span className="badge badge-warn">MISSING OWNER</span>
                      <div style={{ fontWeight: 600, marginTop: 6 }}>
                        Prepare Partner Onboarding Runbook
                      </div>
                      <div style={{ fontSize: 12.5, marginTop: 4 }}>
                        Execution is blocked until an explicit owner is assigned
                        by a reviewer.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === 'graph' && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                    padding: '8px 4px',
                  }}
                >
                  {[
                    { type: 'SOURCE', title: 'SRC-02 Sync', sub: 'Transcript' },
                    {
                      type: 'DECISION',
                      title: 'PROP-201',
                      sub: 'Dec 18 to Dec 20',
                    },
                    { type: 'TASK', title: 'TASK-101', sub: 'JIRA-ALPHA-12' },
                    {
                      type: 'PERSON',
                      title: 'Maya Lin',
                      sub: 'Assigned Owner',
                    },
                    { type: 'OUTBOX', title: 'OUT-03', sub: 'READY TO SEND' },
                  ].map((node, i, arr) => (
                    <React.Fragment key={node.title}>
                      <div
                        style={{
                          border: '1px solid var(--border-strong)',
                          borderRadius: 8,
                          padding: '10px 14px',
                          background: 'var(--bg-sidebar)',
                          minWidth: 145,
                        }}
                      >
                        <div
                          className="mono"
                          style={{ fontSize: 10, color: 'var(--accent)' }}
                        >
                          {node.type}
                        </div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                          {node.title}
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            color: 'var(--text-muted)',
                          }}
                        >
                          {node.sub}
                        </div>
                      </div>
                      {i < arr.length - 1 && (
                        <ArrowRight size={15} color="var(--text-muted)" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {previewTab === 'outbox' && (
                <div className="callout callout-blue">
                  <div style={{ flex: 1 }} className="stack-sm">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <div>
                        <span className="badge badge-warn">READY TO SEND</span>{' '}
                        <strong style={{ marginLeft: 6 }}>
                          To: Elena Vance (Manager)
                        </strong>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onEnterWorkspace('Manager', 'outbox')}
                      >
                        <Send size={12} /> Open in Outbox
                      </button>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                      Subject: [Financial Risk] BDT 100 Petty Cash Variance in
                      ENG-SEC-Q4
                    </div>
                    <div
                      style={{ fontSize: 13, color: 'var(--text-secondary)' }}
                    >
                      Cited: <span className="mono">SRC-03 §1</span>,{' '}
                      <span className="mono">DET-01</span>. Ready for one-click
                      dispatch.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Core Architecture ("Why Worklore") */}
        <section id="why-worklore" className="landing-section">
          <h2 className="section-heading">Architectural differentiation</h2>
          <p className="section-sub">
            Standard AI tools generate passive summaries. Worklore enforces
            decision truth, financial and legal safety, and sovereign privacy.
          </p>

          <div className="grid-2">
            <div className="bento-card">
              <span
                className="mono"
                style={{ fontSize: 11.5, color: 'var(--accent)' }}
              >
                01 · ZERO DECISION DRIFT
              </span>
              <h3 style={{ margin: 0, fontSize: 16.5 }}>
                Baseline-vs-Proposal Diffing
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                }}
              >
                Worklore compares every new proposal side-by-side against your
                current approved baseline (
                <span className="mono">Dec 18 to Dec 20</span>) to catch silent
                scope, owner, and deadline drift before tasks change.
              </p>
            </div>

            <div className="bento-card">
              <span
                className="mono"
                style={{ fontSize: 11.5, color: 'var(--accent)' }}
              >
                02 · PROACTIVE AUDIT
              </span>
              <h3 style={{ margin: 0, fontSize: 16.5 }}>
                Proactive Company Detective
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                }}
              >
                Cross-audits meetings, budgets, and contracts automatically,
                flagging even a <strong className="mono">BDT 100</strong>{' '}
                unapproved variance or a subtle NDA/SLA violation before money
                or compliance is breached.
              </p>
            </div>

            <div className="bento-card">
              <span
                className="mono"
                style={{ fontSize: 11.5, color: 'var(--accent)' }}
              >
                03 · GROUNDED RECALL
              </span>
              <h3 style={{ margin: 0, fontSize: 16.5 }}>
                Three-Layer Memory (Raw != Approved != AI Attempts)
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                }}
              >
                Prevents AI hallucinations by strictly separating rejected
                suggestions and failed runs from authoritative company policy.
              </p>
            </div>

            <div className="bento-card">
              <span
                className="mono"
                style={{ fontSize: 11.5, color: 'var(--accent)' }}
              >
                04 · DATA SOVEREIGNTY
              </span>
              <h3 style={{ margin: 0, fontSize: 16.5 }}>
                Sovereign Self-Hosted Architecture
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                }}
              >
                Enterprise governance packaged into a lightweight, self-hosted
                operating system where no data leaves your company database.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Platform Capabilities Bento Grid */}
        <section id="features-10" className="landing-section">
          <h2 className="section-heading">Platform capabilities</h2>
          <p className="section-sub">
            Built as one integrated, permission-aware Company AI Operating
            System.
          </p>

          <div className="bento-pillars">
            {TEN_WINNING_FEATURES.map((feat) => {
              const Icon = feat.Icon;
              return (
                <div
                  key={feat.num}
                  className={`bento-card ${feat.wide ? 'bento-wide' : ''}`}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Icon size={20} />
                    <span
                      className="mono"
                      style={{ fontSize: 11.5, color: 'var(--text-muted)' }}
                    >
                      {feat.num}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 15.5 }}>{feat.title}</h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 4: Bottom CTA & Minimal Footer */}
        <section id="self-hosted-security" className="landing-section">
          <div
            className="callout"
            style={{
              padding: '28px 32px',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 18,
            }}
          >
            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>
                Your data never leaves your server. Your decisions never slip
                through the cracks.
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: 'var(--text-secondary)',
                }}
              >
                Enter the interactive <strong>Project Alpha</strong> workspace
                to test the Company Detective, Knowledge Graph, and Approval
                loop.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                onClick={() => onEnterWorkspace('Manager', 'command')}
              >
                Enter Workspace
              </button>
              <button
                type="button"
                className="landing-btn-solid"
                onClick={() => setAuthMode('register')}
              >
                Register Company
              </button>
            </div>
          </div>

          <footer
            style={{
              marginTop: 42,
              paddingTop: 20,
              borderTop: '1px solid var(--border-hairline)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              fontSize: 12.5,
              color: 'var(--text-muted)',
            }}
          >
            <div>
              <strong>Worklore</strong>: The Company AI Operating System for
              Approved Decisions &amp; Automated Execution
            </div>
            <div>
              Built for AetherMind 2026 (Industry &amp; Enterprise Automation ·
              UN SDG 8.2)
            </div>
          </footer>
        </section>
      </main>

      {/* Minimal Notion-Style Auth Modal */}
      {authMode && (
        <div className="modal-backdrop" onClick={() => setAuthMode(null)}>
          <div
            className="cmdk-modal"
            style={{ maxWidth: 420, padding: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="ws-icon">W</span>
                <strong style={{ fontSize: 16 }}>
                  {authMode === 'login'
                    ? 'Log in to Worklore'
                    : 'Register Self-Hosted Workspace'}
                </strong>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAuthMode(null)}
              >
                <X size={13} />
              </button>
            </div>

            <div className="stack-sm" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className="btn"
                style={{ width: '100%', padding: '8px 12px' }}
                onClick={() => {
                  setAuthMode(null);
                  onEnterWorkspace('Manager', 'command');
                }}
              >
                Instant Demo Login (Project Alpha)
              </button>
              <div className="grid-2">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setAuthMode(null);
                    onEnterWorkspace('Manager', 'command');
                  }}
                >
                  <CheckCircle2 size={13} /> Continue as Manager
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setAuthMode(null);
                    onEnterWorkspace('Member', 'command');
                  }}
                >
                  Continue as Member
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAuthSubmit}
              className="stack-sm"
              style={{
                paddingTop: 12,
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              {authMode === 'register' && (
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company name..."
                />
              )}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work email..."
              />
              <button
                type="submit"
                className="landing-btn-solid"
                style={{ width: '100%' }}
              >
                {authMode === 'login'
                  ? 'Enter Project Alpha'
                  : 'Create Private Workspace'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
