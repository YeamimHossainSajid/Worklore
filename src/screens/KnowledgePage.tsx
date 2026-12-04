import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Info,
  Lock,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  IngestionBadge,
  VisibilityBadge,
} from '../components/StateBadges';
import { useWorklore } from '../store/WorkloreContext';
import { ProjectSource, SourceVisibility } from '../types';

export const KnowledgePage: React.FC = () => {
  const {
    activeProject,
    role,
    sources,
    proposals,
    tasks,
    isSourceVisible,
    addSource,
    confirmInitialDecision,
    removeSource,
  } = useWorklore();

  const [peekSourceId, setPeekSourceId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<ProjectSource['kind']>('markdown');
  const [visibility, setVisibility] =
    useState<SourceVisibility>('Project Members');
  const [content, setContent] = useState('');
  const [isScanned, setIsScanned] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmOwner, setConfirmOwner] = useState('');
  const [confirmDueDate, setConfirmDueDate] = useState('2026-12-21');
  const [confirmPassage, setConfirmPassage] = useState('');

  const peekSource = sources.find((s) => s.id === peekSourceId) ?? null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTitle(file.name);
    if (file.name.toLowerCase().endsWith('.pdf')) {
      setKind('pdf');
      if (file.name.toLowerCase().includes('scan')) {
        setIsScanned(true);
        setContent('');
      } else {
        setIsScanned(false);
        setContent(
          `[Extracted selectable text from ${file.name}]\nOwner: Maya Lin\nDue Date: 2026-12-23`
        );
      }
    } else {
      setKind(file.name.endsWith('.md') ? 'markdown' : 'text');
      setIsScanned(false);
      setContent(await file.text());
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addSource({
      title,
      kind,
      visibility,
      content,
      isScannedUnsupported: isScanned,
    });
    setFeedback(res.message);
    setPeekSourceId(res.sourceId);
    setTitle('');
    setContent('');
    setIsScanned(false);
    setShowAdd(false);
  };

  const dependentProposals = peekSource
    ? proposals.filter((p) => p.sourceId === peekSource.id)
    : [];
  const dependentTasks = peekSource
    ? tasks.filter((t) => t.sourceId === peekSource.id)
    : [];

  return (
    <div className="stack-lg">
      {/* Notion Page Header */}
      <div className="notion-page-header">
        <div className="notion-title-row">
          <BookOpen size={28} />
          <h1 className="notion-page-title">Knowledge &amp; Sources</h1>
        </div>
        <p className="notion-page-subtitle">
          {activeProject.name}: Click any row to preview content in Side-Peek,
          confirm baseline decisions, or redact a source.
        </p>

        <div className="notion-props-strip">
          <span className="prop-chip">
            <strong className="mono">{sources.length}</strong> Sources
          </span>
          <span className="prop-chip">
            <strong className="mono">
              {sources.filter((s) => s.ingestionStatus === 'Ready' && !s.removed).length}
            </strong>{' '}
            Ready
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ marginLeft: 'auto' }}
            onClick={() => setShowAdd((v) => !v)}
          >
            <Plus size={13} /> {showAdd ? 'Close' : 'Add Source'}
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="callout stack-md">
          <div style={{ width: '100%' }} className="stack-md">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <strong>Add New Source (Text PDF, Markdown, Plain Text)</strong>
              <span className="badge badge-muted">No OCR / No Auto-Filing</span>
            </div>

            <div className="grid-2">
              <input
                type="text"
                placeholder="Source title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div className="grid-2">
                <select
                  value={kind}
                  onChange={(e) =>
                    setKind(e.target.value as ProjectSource['kind'])
                  }
                >
                  <option value="markdown">Policy / Markdown</option>
                  <option value="pdf">PDF (Text)</option>
                  <option value="transcript">Transcript</option>
                  <option value="text">Plain Text</option>
                </select>
                <select
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(e.target.value as SourceVisibility)
                  }
                >
                  <option value="Project Members">Project Members</option>
                  <option value="Manager / Restricted">
                    Manager / Restricted
                  </option>
                </select>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <label className="btn btn-sm">
                <Upload size={13} /> Choose .txt / .md / .pdf
                <input
                  type="file"
                  accept=".txt,.md,.pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  color: 'var(--text-secondary)',
                }}
              >
                <input
                  type="checkbox"
                  checked={isScanned}
                  onChange={(e) => setIsScanned(e.target.checked)}
                />
                Simulate scanned/unreadable PDF
              </label>
            </div>

            <textarea
              rows={4}
              value={content}
              disabled={isScanned}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                isScanned
                  ? 'Scanned PDF selected (no selectable text layer).'
                  : 'Paste source text...'
              }
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Source
              </button>
            </div>
          </div>
        </form>
      )}

      {feedback && (
        <div className="callout callout-amber">
          <span className="callout-icon">
            <Info size={16} />
          </span>
          <span style={{ fontSize: 13 }}>{feedback}</span>
        </div>
      )}

      {/* Notion Database Table of Sources */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">Sources Database</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Click any row to open Side-Peek
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Source Name</th>
                <th>Type</th>
                <th>Visibility</th>
                <th>Status</th>
                <th>Version</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((src) => {
                const permitted = isSourceVisible(src);
                return (
                  <tr
                    key={src.id}
                    className="clickable-row"
                    onClick={() => setPeekSourceId(src.id)}
                  >
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {permitted ? src.title : 'Restricted Source'}
                      </div>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        {src.id} · {permitted ? src.locator : 'Hidden'}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-muted">
                        {src.kind === 'pdf'
                          ? 'PDF'
                          : src.kind === 'transcript'
                            ? 'Transcript'
                            : 'Policy'}
                      </span>
                    </td>
                    <td>
                      <VisibilityBadge visibility={src.visibility} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <IngestionBadge status={src.ingestionStatus} />
                        {src.removed && (
                          <span className="badge badge-err">REDACTED</span>
                        )}
                      </div>
                    </td>
                    <td className="mono">{src.version}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notion Right Side-Peek Drawer */}
      {peekSource && (
        <div className="peek-backdrop" onClick={() => setPeekSourceId(null)}>
          <div className="peek-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className="mono" style={{ color: 'var(--text-muted)' }}>
                {peekSource.id} · {peekSource.version}
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPeekSourceId(null)}
              >
                <X size={14} />
              </button>
            </div>

            {!isSourceVisible(peekSource) ? (
              <div className="callout callout-purple">
                <span className="callout-icon">
                  <Lock size={17} />
                </span>
                <div>
                  <strong>Restricted Access:</strong> This source is marked{' '}
                  <code>Manager / Restricted</code>. Switch to{' '}
                  <strong>Manager</strong> to read or confirm decisions.
                </div>
              </div>
            ) : (
              <>
                <h2 style={{ margin: 0, fontSize: 20 }}>{peekSource.title}</h2>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <VisibilityBadge visibility={peekSource.visibility} />
                  <IngestionBadge status={peekSource.ingestionStatus} />
                </div>

                {peekSource.removed ? (
                  <div className="callout callout-red">
                    <span className="callout-icon">
                      <AlertTriangle size={16} />
                    </span>
                    <div style={{ fontSize: 13 }}>
                      <strong>Removed &amp; Redacted:</strong>{' '}
                      {dependentProposals.length} proposal(s) and{' '}
                      {dependentTasks.length} task(s) are blocked until
                      re-established.
                    </div>
                  </div>
                ) : peekSource.ingestionStatus !== 'Ready' ? (
                  <div className="callout callout-red">
                    <span className="callout-icon">
                      <AlertTriangle size={16} />
                    </span>
                    <div style={{ fontSize: 13 }}>
                      <strong>{peekSource.ingestionStatus}:</strong>{' '}
                      {peekSource.errorDetail}
                    </div>
                  </div>
                ) : (
                  <pre
                    style={{
                      margin: 0,
                      padding: 14,
                      background: 'var(--bg-callout-gray)',
                      border: '1px solid var(--border-hairline)',
                      borderRadius: 6,
                      whiteSpace: 'pre-wrap',
                      lineHeight: 1.6,
                      maxHeight: 240,
                      overflowY: 'auto',
                    }}
                  >
                    {peekSource.content}
                  </pre>
                )}

                {!peekSource.removed &&
                  peekSource.ingestionStatus === 'Ready' && (
                    <div className="stack-sm">
                      <strong style={{ fontSize: 13.5 }}>
                        Confirm Initial Approved Decision
                      </strong>
                      <input
                        type="text"
                        placeholder="Task title..."
                        value={confirmTitle}
                        onChange={(e) => setConfirmTitle(e.target.value)}
                        disabled={role !== 'Manager'}
                      />
                      <div className="grid-2">
                        <input
                          type="text"
                          placeholder="Owner..."
                          value={confirmOwner}
                          onChange={(e) => setConfirmOwner(e.target.value)}
                          disabled={role !== 'Manager'}
                        />
                        <input
                          type="date"
                          value={confirmDueDate}
                          onChange={(e) => setConfirmDueDate(e.target.value)}
                          disabled={role !== 'Manager'}
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Cited passage..."
                        value={confirmPassage}
                        onChange={(e) => setConfirmPassage(e.target.value)}
                        disabled={role !== 'Manager'}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={
                          role !== 'Manager' ||
                          !confirmTitle.trim() ||
                          !confirmOwner.trim()
                        }
                        onClick={() => {
                          confirmInitialDecision({
                            sourceId: peekSource.id,
                            title: confirmTitle,
                            owner: confirmOwner,
                            dueDate: confirmDueDate,
                            passage: confirmPassage,
                          });
                          setConfirmTitle('');
                          setConfirmOwner('');
                          setConfirmPassage('');
                        }}
                      >
                        <CheckCircle2 size={13} /> Confirm Decision
                      </button>
                    </div>
                  )}

                {!peekSource.removed && (
                  <div
                    style={{
                      paddingTop: 12,
                      borderTop: '1px solid var(--border-hairline)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Linked: {dependentProposals.length} proposal(s),{' '}
                      {dependentTasks.length} task(s)
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={role !== 'Manager'}
                      onClick={() => removeSource(peekSource.id)}
                    >
                      <Trash2 size={13} /> Remove &amp; Redact
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
