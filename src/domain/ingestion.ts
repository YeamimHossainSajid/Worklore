import type { ProjectSource, Proposal, UncertaintyFlag } from '../types';
import { canAccess, projectView } from './access';
import { newId, stamp, validDate, type Actor, type WorkspaceState } from './model';

export async function readLocalFile(
  file: File,
): Promise<{ kind: ProjectSource['kind']; content: string; unsupported: boolean }> {
  if (file.size > 1_000_000)
    throw new Error('Choose a file smaller than 1 MB for this local demo.');
  const extension = file.name.split('.').at(-1)?.toLowerCase();
  if (extension === 'pdf') return { kind: 'pdf', content: '', unsupported: true };
  if (extension !== 'txt' && extension !== 'md')
    throw new Error('Supported uploads: TXT, Markdown, or PDF (recorded as unsupported).');
  return {
    kind: extension === 'md' ? 'markdown' : 'text',
    content: await file.text(),
    unsupported: false,
  };
}

export function extractProposals(
  s: WorkspaceState,
  actor: Actor,
  source: ProjectSource,
): Proposal[] {
  const v = projectView(s, actor);
  const names = [...v.employees.map((e) => e.name), 'Elena Vance'];
  const found: Proposal[] = [];
  source.content.split('\n').forEach((line, index) => {
    // This is an explicit-format demo parser, not natural-language understanding.
    // Whole-line matching prevents negation, questions and multiple targets being guessed.
    const update = line.trim().match(/^(TASK-[\w-]+)\s+(?:owner:\s*(.+?)\s+)?due\s+(\S+)$/i);
    const create = line
      .trim()
      .match(/^New task:\s*["“]([^"”]+)["”](?:\s+owner:\s*(.+?))?\s+due\s+(\S+)$/i);
    if (!update && !create) return;
    const taskId = update?.[1].toUpperCase();
    const task = taskId ? v.tasks.find((t) => t.id.toUpperCase() === taskId) : undefined;
    if (
      taskId &&
      (!task ||
        !canAccess(s, actor, task.id) ||
        (source.visibility === 'Project Members' &&
          !canAccess(s, { ...actor, role: 'Member' }, task.id)))
    )
      return;
    const title = create?.[1];
    if (!task && !title) return;
    const dateText = update?.[3] ?? create?.[3];
    const date = validDate(dateText) ? dateText! : null;
    const explicitOwner = (update?.[2] ?? create?.[2])?.trim();
    const owner = explicitOwner
      ? (names.find((name) => name.toLowerCase() === explicitOwner.toLowerCase()) ?? null)
      : (task?.fields.owner ?? null);
    const flags: UncertaintyFlag[] = [
      ...(!owner ? ['Missing Owner' as const] : []),
      ...(!date ? ['Ambiguous Date' as const] : []),
      ...(/deprecat|contract|liability/i.test(line) ? ['Potential Legal Risk' as const] : []),
    ];
    found.push({
      id: newId('PROP'),
      projectId: actor.projectId,
      revision: 1,
      sourceId: source.id,
      sourceLocator: `${source.title} · line ${index + 1}`,
      citedPassage: line,
      priorEvidence: task?.sourceId
        ? {
            sourceId: task.sourceId,
            locator: 'Approved task baseline',
            excerpt: `${task.fields.title}; owner ${task.fields.owner}; due ${task.fields.dueDate}`,
          }
        : undefined,
      operation: task ? 'update_task' : 'create_task',
      targetTaskId: task?.id ?? null,
      targetTaskVersionAtProposal: task?.version ?? null,
      currentApprovedValues: task ? { ...task.fields } : null,
      proposedValues: task
        ? { dueDate: date, ...(explicitOwner ? { owner } : {}) }
        : { title: title!, owner, dueDate: date, status: 'Not Started' },
      uncertaintyFlags: flags,
      proposalState: flags.length ? 'Needs Clarification' : 'Awaiting Review',
      executionState: flags.length ? 'Blocked' : 'Pending',
      validity: 'Current',
      supersedesDecisionId: task?.approvingDecisionId ?? undefined,
      createdAt: stamp(),
      updatedAt: stamp(),
    });
  });
  return found;
}
