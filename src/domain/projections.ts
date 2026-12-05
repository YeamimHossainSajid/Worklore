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
  const requested = question
    .match(/\b(?:SRC|TASK|PROP|DEC|DET|OUT|TRC|EMP)-[\w-]+/i)?.[0]
    .toUpperCase();
  if (requested) {
    const source = v.sources.find((r) => r.id.toUpperCase() === requested);
    const task = v.tasks.find((r) => r.id.toUpperCase() === requested);
    const proposal = v.proposals.find((r) => r.id.toUpperCase() === requested);
    const alert = v.allAlerts.find((r) => r.id.toUpperCase() === requested);
    const person = v.employees.find((r) => r.id.toUpperCase() === requested);
    const outbox = v.outbox.find((r) => r.id.toUpperCase() === requested);
    const trace = v.traces.find((r) => r.id.toUpperCase() === requested);
    if (source) {
      lines.push(
        `${source.id}: ${source.title}. ${source.ingestionStatus}. Original evidence, not an approved decision.`,
        source.ingestionStatus === 'Ready'
          ? source.content.slice(0, 900)
          : 'No readable text is available. Add a verified transcription.',
      );
      cite(source.id, 'source', 'knowledge');
    } else if (task) {
      lines.push(
        `${task.id}: ${task.fields.title}. Approved owner: ${task.fields.owner ?? 'Unassigned'}. Due: ${task.fields.dueDate ?? 'Unspecified'}. ${task.fields.status}.`,
      );
      cite(task.id, 'task', 'review');
      v.proposals
        .filter((p) => isOpen(p) && p.targetTaskId === task.id)
        .forEach((p) => {
          lines.push(
            `${p.id}: ${p.proposalState}. Proposed changes: ${JSON.stringify(p.proposedValues)}. These are not approved commitments.`,
          );
          cite(p.id, 'proposal', 'review');
        });
    } else if (proposal) {
      lines.push(
        `${proposal.id}: ${proposal.proposedValues.title ?? proposal.currentApprovedValues?.title ?? 'Commitment change'}. Review: ${proposal.proposalState}. Execution: ${proposal.executionState}. Validity: ${proposal.validity}.`,
        `Proposed values: ${JSON.stringify(proposal.proposedValues)}.`,
        `Evidence: ${proposal.citedPassage}`,
        proposal.uncertaintyFlags.length
          ? `Needs clarification: ${proposal.uncertaintyFlags.join(', ')}.`
          : 'No recorded uncertainty flags.',
      );
      cite(proposal.id, 'proposal', 'review');
      cite(proposal.sourceId, 'source', 'knowledge');
    } else if (alert) {
      lines.push(
        `${alert.id}: ${alert.title}. ${alert.impact}`,
        `Owner: ${alert.affectedOwner}. ${v.alerts.some((r) => r.id === alert.id) ? 'Open signal requiring human investigation.' : 'Historical signal; not included in open risks.'}`,
      );
      cite(alert.id, 'alert', 'command');
    } else if (person) {
      lines.push(`${person.id}: ${person.name}, ${person.role}. ${person.valueSummary}`);
      cite(person.id, 'person', 'people');
      v.tasks
        .filter((t) => t.fields.owner === person.name)
        .forEach((t) => cite(t.id, 'task', 'review'));
    } else if (outbox) {
      lines.push(
        `${outbox.id}: ${outbox.subject}. ${outbox.state}. ${outbox.stale ? 'Evidence changed; prepare a fresh draft.' : `Recipient: ${outbox.recipient}. ${outbox.body}`}`,
        'Delivery is simulated.',
      );
      cite(outbox.id, 'outbox', 'outbox');
    } else if (trace) {
      lines.push(
        `${trace.id}: ${trace.label}. Reviewer: ${trace.reviewerRef}. Recorded outcome: ${trace.outcomeRef}.`,
      );
      cite(trace.id, 'trace', 'outbox');
    }
  } else if (/risk|finance|financial|petty|legal|bdt/.test(q)) {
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
