import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import App from '../App';
import { createSeed } from '../domain/seed';
import { projectView } from '../domain/access';
import { execute } from '../domain/commands';
import { STORAGE_KEY } from '../store/WorkloreContext';
const manager = { projectId: 'proj-alpha', role: 'Manager' as const };

it('does not expose historical assessment metadata to a Member', () => {
  const people = projectView(createSeed(), { ...manager, role: 'Member' }).employees;
  for (const person of people) {
    expect(person).not.toHaveProperty('impactBadge');
    expect(person).not.toHaveProperty('daysTenure');
    expect(person).not.toHaveProperty('sampleHistoricalProfile');
  }
});
it('removes unavailable evidence from historical narrative while preserving independent fixture figures', () => {
  const seed = execute(createSeed(), manager, { type: 'removeSource', id: 'SRC-03' }).state;
  const person = projectView(seed, manager).employees.find((e) => e.id === 'EMP-02')!;
  expect(person.sampleHistoricalProfile?.valueSummary).not.toContain('BDT 100');
  expect(person.sampleHistoricalProfile?.timeline.some((e) => e.refId === 'DET-01')).toBe(false);
  expect(person.sampleHistoricalProfile?.metrics.tasksAssigned).toBe(21);
});
it('closes the routed transcript form when history moves to plain Sources', () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=knowledge&section=meeting-notes',
  );
  render(<App />);
  expect(screen.getByRole('dialog', { name: 'Add knowledge' })).toBeInTheDocument();
  window.history.pushState(null, '', '/#/workspace?project=proj-alpha&tab=knowledge');
  fireEvent(window, new PopStateEvent('popstate'));
  expect(screen.queryByRole('dialog', { name: 'Add knowledge' })).not.toBeInTheDocument();
});
it('submits meeting notes without retaining the add-form route behind source details', async () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=knowledge&section=meeting-notes',
  );
  const user = userEvent.setup();
  const view = render(<App />);
  await user.type(screen.getByRole('textbox', { name: 'Source title' }), 'Review follow-up');
  await user.type(
    screen.getByRole('textbox', { name: 'Transcript text' }),
    'TASK-101 due 2026-12-21',
  );
  await user.click(screen.getByRole('button', { name: 'Save & prepare proposals' }));
  expect(window.location.hash).not.toContain('section=meeting-notes');
  expect(screen.getByRole('dialog', { name: 'Source details' })).toBeInTheDocument();
  view.unmount();
  render(<App />);
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: 'Close dialog' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
it('labels a historical risk and omits actions that require an open risk', () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=command&kind=alert&id=DET-02',
  );
  render(<App />);
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByText('Historical signal')).toBeInTheDocument();
  expect(within(dialog).getByText('High')).toHaveClass('badge-neutral');
  expect(within(dialog).queryByRole('button', { name: 'Draft email' })).not.toBeInTheDocument();
  expect(within(dialog).queryByRole('button', { name: 'Draft reminder' })).not.toBeInTheDocument();
});
it('uses linked task identity for partial baselines while preserving explicit clears', () => {
  const seed = createSeed();
  const proposal = seed.proposals.find((p) => p.id === 'DEC-003')!;
  proposal.proposedValues.owner = null;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=review');
  render(<App />);
  const row = screen.getAllByRole('row').find((r) => r.textContent?.includes('DEC-003'))!;
  expect(row).toHaveTextContent('Vendor Security Review Packet');
  expect(row).toHaveTextContent('Unassigned');
  expect(row).toHaveTextContent('Cleared / missing');
});
it('announces selected work views and carries evidence locators', async () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=review&view=proposals&filter=pending',
  );
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole('button', { name: 'Proposals', pressed: true })).toBeInTheDocument();
  await user.click(screen.getAllByRole('button', { name: 'SRC-02' })[0]);
  expect(window.location.hash).toContain('locator=');
});
it('provides a meaningful empty destination for a direct Risk signals shortcut', () => {
  window.history.replaceState(null, '', '/#/workspace?project=proj-beta&tab=command&section=risks');
  render(<App />);
  expect(screen.getByRole('region', { name: 'Risk signals' })).toHaveTextContent(
    'No open risk signals',
  );
});
it('opens the same pending view from the landing Review proposals action', async () => {
  window.history.replaceState(null, '', '/#/');
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Review proposals' }));
  expect(window.location.hash).toContain('view=proposals');
  expect(window.location.hash).toContain('filter=pending');
});
