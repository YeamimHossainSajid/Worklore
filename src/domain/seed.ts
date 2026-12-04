import * as original from '../data/projectAlphaSeed';
import type { WorkspaceState } from './model';
import { evidenceVersion, refsIn } from './access';

export const projects = original.SEED_PROJECTS;
export function createSeed(): WorkspaceState {
  const raw = {
    schema: 4,
    sources: original.SEED_SOURCES,
    tasks: original.SEED_TASKS,
    proposals: original.SEED_PROPOSALS,
    alerts: original.SEED_DETECTIVE_ALERTS,
    outbox: original.SEED_OUTBOX,
    traces: original.SEED_TRACES,
    employees: original.SEED_EMPLOYEES,
    pmConnectors: original.SEED_PM_CONNECTORS,
    qaByProject: {},
  };
  const s: WorkspaceState = JSON.parse(
    JSON.stringify(raw)
      .replaceAll('Maya Lin', 'Nadia Rahman')
      .replaceAll('Priya Nair', 'Samiul Karim')
      .replaceAll('Devon Park', 'Tariq Hasan')
      .replaceAll('LIN-401', 'JIRA-ALPHA-12')
      .replaceAll('LIN-402', 'CLICKUP-#108')
      .replaceAll('Linear ', 'Jira ')
      .replaceAll('JIRA-103', 'JIRA-ALPHA-15')
      .replaceAll('JIRA-104', 'JIRA-ALPHA-19'),
  );
  s.sources[0].content =
    s.sources[0].content.replace(
      'Tariq Hasan owns provisioning',
      'Nadia Rahman owns provisioning',
    ) +
    '\n\n§2.3 Amendment, approved 2026-12-02\nPartner feedback requested 48h extension on API Schema Freeze from 2026-12-14 to 2026-12-16.';
  s.sources[1].locator = 'sync_2026-12-03.txt · lines 1–6';
  s.sources[3].errorDetail =
    'PDF parsing and OCR are not implemented in this frontend demo. Paste a verified transcription or upload TXT / Markdown.';
  const locators: Record<string, string> = {
    'PROP-201': 'line 2',
    'PROP-202': 'line 3',
    'PROP-204': 'lines 4–5',
    'DEC-003': 'line 6',
  };
  for (const p of s.proposals)
    if (locators[p.id]) p.sourceLocator = `sync_2026-12-03.txt · ${locators[p.id]}`;
  s.proposals.find((p) => p.id === 'PROP-202')!.citedPassage = s.sources[1].content.split('\n')[2];
  s.proposals.find((p) => p.id === 'PROP-204')!.citedPassage = s.sources[1].content
    .split('\n')
    .slice(3, 5)
    .join('\n');
  s.proposals.find((p) => p.id === 'DEC-003')!.executionError =
    'Stale task version: review a new amendment against TASK-103 v2 before applying.';
  s.tasks.find((t) => t.id === 'TASK-103')!.approvingDecisionId = 'DEC-BASE-103';
  s.tasks.find((t) => t.id === 'TASK-103')!.pmSync.syncError =
    'Sample version conflict. Refresh the review before another sync.';
  s.proposals.push({
    ...s.proposals[0],
    id: 'DEC-BASE-103',
    sourceLocator: 'charter_v1.md · §2.4',
    targetTaskId: 'TASK-103',
    citedPassage: s.sources[0].content.split('\n')[12],
    proposedValues: { ...s.tasks.find((t) => t.id === 'TASK-103')!.fields },
  });
  for (const a of s.alerts) {
    const p = s.proposals.find((p) => p.id === a.linkedProposalId);
    if (p) a.sourceLocator = p.sourceLocator;
    if (a.id === 'DET-03')
      a.impact =
        'The approved update targeted an older task version. A refreshed amendment needs review before execution.';
  }
  for (const o of s.outbox) {
    o.state = 'Draft';
    o.attempts = [];
    const task = s.tasks.find((t) => t.id === o.linkedTaskId);
    if (task) {
      o.recipient = task.fields.owner ?? 'Unassigned';
      o.taskVersion = task.version;
      o.subject = `Task reminder: ${task.fields.title}`;
      o.body = `Hi ${o.recipient},\n\n${task.id} (${task.pmSync.externalId}) is ${task.fields.status.toLowerCase()}. Its approved due date is ${task.fields.dueDate}. Please confirm the next step.\n\nThis draft uses approved task version ${task.version}; proposed dates are not commitments.`;
      o.citations = [task.id];
      o.linkedAlertId = undefined;
    }
    o.body = o.body.replace('lines 28–32', 'lines 4–5');
  }
  s.pmConnectors = s.pmConnectors.map((c) => ({
    ...c,
    projectId: 'proj-alpha',
    tierLabel: 'Local simulation · no API connection',
    connectionStatus: 'Simulated Sync',
  }));
  s.employees.forEach((e) => {
    e.timeline = e.timeline.filter(
      (event) => event.category !== 'Onboarding' && !['TL-S3', 'TL-T2'].includes(event.id),
    );
    const conflict = e.timeline.find((event) => event.id === 'TL-T3');
    if (conflict)
      conflict.detail =
        'The approved vendor review update targeted an older task version. A refreshed amendment is required.';
  });
  // Supply the baseline decision that the original TASK-100 already referenced.
  s.proposals.unshift({
    ...s.proposals[0],
    id: 'DEC-000',
    sourceLocator: 'charter_v1.md · section 2.1',
    targetTaskId: 'TASK-100',
    citedPassage: s.sources[0].content.split('\n')[3],
    proposedValues: { ...s.tasks[0].fields },
  });
  s.outbox.forEach((o) => {
    o.evidenceVersion = evidenceVersion(s, o.citations.flatMap(refsIn));
  });
  return s;
}
