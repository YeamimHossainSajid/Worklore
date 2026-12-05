import { useEffect, useState } from 'react';
import { FileText, LockKeyhole, Plus, Search, Upload } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { readLocalFile } from '../domain/ingestion';
import { AppSelect } from '../ui/Select';
import { sourcePreview } from '../ui/sourcePreview';
import type { ProjectSource, SourceVisibility } from '../types';
import { Badge, Empty, Field, Modal, PageHead, RecordLink, dateLabel } from '../ui/primitives';

export function KnowledgePage() {
  const w = useWorklore();
  const [adding, setAdding] = useState(false);
  const routedForm = w.navigation.section === 'meeting-notes' && !w.navigation.record;
  const [mode, setMode] = useState<'source' | 'transcript'>(
    w.navigation.section === 'meeting-notes' ? 'transcript' : 'source',
  );
  useEffect(() => {
    if (routedForm) {
      setMode('transcript');
    }
  }, [routedForm]);
  const closeAdding = () => {
    setAdding(false);
    if (w.navigation.section) w.navigation.navigate(w.activeProjectId, 'knowledge');
  };
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [kind, setKind] = useState<ProjectSource['kind']>('text');
  const [visibility, setVisibility] = useState<SourceVisibility>('Project Members');
  const [date, setDate] = useState('2026-12-04');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pdfName, setPdfName] = useState('');
  const [transcriptionOf, setTranscriptionOf] = useState<string | undefined>();
  const sources = w.sources.filter((s) =>
    `${s.title} ${s.id}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHead
        title="Sources"
        text="Add evidence and prepare a reviewed proposal."
        action={
          <button className="button primary" onClick={() => setAdding(true)}>
            <Plus size={17} /> Add source
          </button>
        }
      />
      <section className="panel">
        <div className="toolbar">
          <div className="input-icon">
            <Search size={17} />
            <input
              aria-label="Filter sources"
              placeholder="Find a source…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="muted">{sources.length} available sources</span>
        </div>
        <div className="source-grid">
          {sources.map((s) => (
            <article className="source-card" key={s.id}>
              <div className="row between">
                <span className="icon-tile">
                  <FileText size={21} />
                </span>
                <Badge tone={s.ingestionStatus === 'Ready' ? 'good' : 'warn'}>
                  {s.ingestionStatus === 'Ready' ? 'Ready' : 'Needs transcription'}
                </Badge>
              </div>
              <span className="tiny">
                {s.id} · {s.kind.toUpperCase()}
              </span>
              <h3>
                <RecordLink id={s.id} kind="source" className="card-title">
                  {s.title}
                </RecordLink>
              </h3>
              <p className="source-preview">
                <span className="source-preview-label">
                  {s.ingestionStatus === 'Ready' ? 'Excerpt' : 'Text unavailable'}
                </span>
                <span className="source-preview-text">
                  {s.ingestionStatus === 'Ready'
                    ? sourcePreview(s.content) || 'No readable text in this source.'
                    : 'PDF text is not available in this demo. Add a verified transcription to continue.'}
                </span>
              </p>
              <div className="source-meta">
                <span>{dateLabel(s.uploadedAt)}</span>
                <span>
                  {s.visibility === 'Manager / Restricted' && <LockKeyhole size={13} />}
                  {s.visibility === 'Manager / Restricted' ? 'Manager only' : 'Project members'}
                </span>
              </div>
            </article>
          ))}
        </div>
        {!sources.length && (
          <Empty
            title={search ? 'No matching sources' : 'A clear paper trail starts here'}
            text={
              search
                ? 'Try a title or source ID.'
                : 'Upload TXT or Markdown, or paste a transcript. Your sample projects remain separate.'
            }
            action={
              !search && (
                <button className="button primary" onClick={() => setAdding(true)}>
                  Add the first source
                </button>
              )
            }
          />
        )}
        <div className="panel-footer">
          TXT and Markdown are read locally. PDF / OCR and AI extraction are planned capabilities,
          not active integrations.
        </div>
      </section>
      <Modal
        open={adding || routedForm}
        onClose={closeAdding}
        title="Add knowledge"
        description="Your source stays in this browser. Use non-sensitive demo material."
      >
        <div className="segmented" aria-label="Source type">
          <button
            className={mode === 'source' ? 'selected' : ''}
            onClick={() => {
              setMode('source');
              setKind('text');
              setTranscriptionOf(undefined);
            }}
          >
            Document / text
          </button>
          <button
            className={mode === 'transcript' ? 'selected' : ''}
            onClick={() => {
              setMode('transcript');
              setKind('transcript');
              setTranscriptionOf(undefined);
            }}
          >
            Meeting transcript
          </button>
        </div>
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const result =
              mode === 'source'
                ? w.command({
                    type: 'addSource',
                    input: { title, content, kind, visibility, transcriptionOf },
                  })
                : w.command({
                    type: 'transcript',
                    input: { title, content, meetingDate: date, visibility },
                  });
            if (result.ok) {
              setAdding(false);
              setTitle('');
              setContent('');
              setKind('text');
              setMode('source');
              setTranscriptionOf(undefined);
              setPdfName('');
              setError('');
              w.navigation.navigate(
                w.activeProjectId,
                'knowledge',
                result.recordId
                  ? {
                      projectId: w.activeProjectId,
                      kind: 'source',
                      id: result.recordId,
                    }
                  : undefined,
              );
            } else setError(result.message);
          }}
        >
          {mode === 'source' && (
            <label className="upload-area">
              <Upload size={24} />
              <strong>Choose a local file</strong>
              <span>TXT, MD or PDF · Up to 1 MB</span>
              <input
                type="file"
                accept=".txt,.md,.pdf"
                aria-label="Upload source file"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setBusy(true);
                  setError('');
                  try {
                    const result = await readLocalFile(file);
                    setTitle(file.name);
                    setContent(result.content);
                    setKind(result.kind);
                    setPdfName(result.unsupported ? file.name : '');
                    setTranscriptionOf(undefined);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Unable to read file.');
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
          )}
          <Field label="Source title">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekly delivery sync"
            />
          </Field>
          <div className="form-grid">
            <Field label="Visibility">
              <AppSelect
                value={visibility}
                onValueChange={(value) => setVisibility(value as SourceVisibility)}
                options={
                  w.role === 'Manager'
                    ? ['Project Members', 'Manager / Restricted']
                    : ['Project Members']
                }
              />
            </Field>
            {mode === 'transcript' && (
              <Field label="Meeting date">
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </Field>
            )}
          </div>
          {kind === 'pdf' ? (
            <div className="callout warning">
              This PDF will be recorded as unsupported. Its filename will never be treated as
              evidence. Switch to pasted text to add a verified transcription.
              <button
                className="text-link"
                type="button"
                onClick={() => {
                  setKind('text');
                  setTranscriptionOf(pdfName || title);
                }}
              >
                Use pasted text
              </button>
            </div>
          ) : (
            <Field
              label={mode === 'transcript' ? 'Transcript text' : 'Source text'}
              hint="Original lines and wording are preserved."
            >
              <textarea
                required
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  mode === 'transcript'
                    ? 'TASK-101 due 2027-01-10\nNew task: "Prepare report" owner: Nadia Rahman due 2027-01-12'
                    : 'Paste your document or verified transcription…'
                }
              />
            </Field>
          )}
          {mode === 'transcript' && (
            <div className="callout">
              The demo parser accepts one explicit line in the format{' '}
              <code>TASK-101 due YYYY-MM-DD</code> or{' '}
              <code>New task: "Title" owner: Name due YYYY-MM-DD</code>. Unknown owners and
              ambiguous dates require review. It does not perform AI transcription or infer
              commitments.
            </div>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button className="button secondary" type="button" onClick={closeAdding}>
              Cancel
            </button>
            <button className="button primary" disabled={busy}>
              {busy
                ? 'Reading file…'
                : mode === 'transcript'
                  ? 'Save & prepare proposals'
                  : 'Save source'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
