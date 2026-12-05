import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import App from '../App';
import { createSeed } from '../domain/seed';
import { execute } from '../domain/commands';
import { projectView } from '../domain/access';
const member = { projectId: 'proj-alpha', role: 'Member' as const };

it('allows current accessible Member draft edits without finalization authority', () => {
  const seed = createSeed();
  const result = execute(seed, member, {
    type: 'edit',
    id: 'PROP-201',
    values: { owner: null },
    expectedRevision: 1,
  });
  expect(result.ok).toBe(true);
  expect(result.state.proposals.find((p) => p.id === 'PROP-201')?.proposedValues.owner).toBeNull();
  expect(seed.tasks).toEqual(result.state.tasks);
  for (const action of [
    { type: 'approve', id: 'PROP-201' },
    { type: 'reject', id: 'PROP-201', note: 'No' },
    { type: 'retry', id: 'DEC-003' },
    { type: 'edit', id: 'DEC-001', values: { owner: null } },
  ] as const)
    expect(execute(seed, member, action).ok).toBe(false);
  expect(
    execute(
      seed,
      { ...member, projectId: 'proj-beta' },
      { type: 'edit', id: 'PROP-201', values: { owner: null } },
    ).ok,
  ).toBe(false);
  seed.sources.find((s) => s.id === 'SRC-02')!.visibility = 'Manager / Restricted';
  expect(execute(seed, member, { type: 'edit', id: 'PROP-201', values: { owner: null } }).ok).toBe(
    false,
  );
});

it('keeps fixed historical profiles out of Member projections and live counts', () => {
  const seed = createSeed();
  const manager = projectView(seed, { ...member, role: 'Manager' }).employees[0];
  expect(manager).toHaveProperty('sampleHistoricalProfile.metrics.tasksAssigned', 34);
  expect(manager.metrics.tasksAssigned).toBe(2);
  expect(projectView(seed, member).employees[0]).not.toHaveProperty('sampleHistoricalProfile');
});

it('starts People in a scannable table and preserves the existing cards and profile actions', async () => {
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=people');
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole('table')).toHaveTextContent('Joined');
  await user.click(screen.getByRole('button', { name: 'Cards' }));
  expect(screen.getAllByRole('button', { name: 'View work & history' })).toHaveLength(3);
  await user.click(screen.getAllByRole('button', { name: 'View work & history' })[0]);
  expect(screen.getByText('Sample historical profile')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Commendation Email/ })).toBeInTheDocument();
});

it('keeps the resolved legal risk accessible from its decision without reopening it', async () => {
  const seed = createSeed();
  const legal = seed.alerts.find((a) => a.category === 'LEGAL RISK')!;
  window.history.replaceState(
    null,
    '',
    `/#/workspace?project=proj-alpha&tab=review&kind=proposal&id=${legal.linkedProposalId}`,
  );
  render(<App />);
  expect(screen.getByRole('button', { name: legal.title })).toBeInTheDocument();
  expect(projectView(seed, { ...member, role: 'Manager' }).alerts).not.toContainEqual(legal);
});
