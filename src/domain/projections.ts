import { projectView, sourceDependencies } from './access';
import { isOpen, newId, stamp, type Actor, type WorkspaceState } from './model';
import type { ScopedAnswer } from '../types';

export function query(s: WorkspaceState, actor: Actor, question: string): ScopedAnswer {
  const v = projectView(s, actor);
  const q = question.toLowerCase();
  const citations: ScopedAnswer['citations'] = [];
  const lines: string[] = [];
  const cite = (
    id: string,
    kind: NonNullable<ScopedAnswer['citations'][number]['kind']>,
    tab: ScopedAnswer['citations'][number]['tab'],
  ) => citations.push({ label: id, tab, kind, id, projectId: actor.projectId });
  if (/risk|finance|financial|petty|legal|bdt/.test(q)) {
    const alerts = v.alerts.filter((a) =>
      /finance|financial|petty|bdt/.test(q)
        ? a.category === 'FINANCIAL RISK'
        : /legal/.test(q)
          ? a.category === 'LEGAL RISK'
          : true,
    );
    alerts.forEach((a) => {
      lines.push(`${a.title}: ${a.impact}`);
      cite(a.id, 'alert', 'command');
    });
  } else if (/blocked|blocker|failed/.test(q)) {
    v.tasks
      .filter((t) => t.fields.status === 'Blocked')
      .forEach((t) => {
        lines.push(`${t.id}: ${t.fields.title} is blocked. Owner: ${t.fields.owner}.`);
        cite(t.id, 'task', 'review');
      });
    v.proposals
      .filter(
        (p) =>
          (isOpen(p) && p.uncertaintyFlags.length > 0) ||
          (p.proposalState === 'Approved' &&
            p.executionState === 'Failed' &&
            p.validity === 'Current'),
      )
      .forEach((p) => {
        lines.push(`${p.id}: ${p.executionError ?? p.uncertaintyFlags.join(', ')}`);
        cite(p.id, 'proposal', 'review');
      });
  } else if (/change|deadline|due|task|owner|status/.test(q)) {
    const requested = q.match(/task-[\w-]+/i)?.[0].toUpperCase();
    const tasks = v.tasks.filter((t) => !requested || t.id.toUpperCase() === requested);
    tasks.forEach((t) => {
      lines.push(
        `${t.id}: ${t.fields.title}. Approved owner: ${t.fields.owner ?? 'Unassigned'}. Due: ${t.fields.dueDate ?? 'Unspecified'}. ${t.fields.status}.`,
      );
      cite(t.id, 'task', 'review');
      v.proposals
        .filter((p) => isOpen(p) && p.targetTaskId === t.id)
        .forEach((p) => {
          lines.push(
            `${p.id} proposes ${p.proposedValues.dueDate ?? 'a change'}; ${p.proposalState.toLowerCase()}. The approved task above is unchanged until approval.`,
          );
          cite(p.id, 'proposal', 'review');
        });
    });
  } else {
    const terms = q.split(/\W+/).filter((word) => word.length > 3);
    for (const source of v.sources.filter((src) => src.ingestionStatus === 'Ready')) {
      const matches = source.content
        .split('\n')
        .map((text, i) => ({ text, i }))
        .filter((line) => terms.some((term) => line.text.toLowerCase().includes(term)))
        .slice(0, 3);
      for (const match of matches) {
        lines.push(`Source excerpt, not an approved decision: ${match.text}`);
        citations.push({
          label: `${source.id} · line ${match.i + 1}`,
          tab: 'knowledge',
          kind: 'source',
          id: source.id,
          locator: `line ${match.i + 1}`,
          projectId: actor.projectId,
        });
      }
    }
  }
  return {
    id: newId('QA'),
    question,
    timestamp: stamp(),
    status: lines.length ? 'Answered' : 'Insufficient Evidence',
    answer:
      lines.join('\n\n') ||
      'Insufficient evidence in the records available to this project and role. Try a more specific question or add a source. No answer has been inferred.',
    role: actor.role,
    sourceIds: [...new Set(citations.flatMap((c) => sourceDependencies(s, c.id!)))],
    citations,
  };
}
