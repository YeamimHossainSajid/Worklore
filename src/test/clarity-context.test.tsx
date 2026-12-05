import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import App from '../App';
import { createSeed } from '../domain/seed';
import { query } from '../domain/projections';

it.each(['SRC-01', 'PROP-202', 'EMP-01', 'OUT-01', 'DET-01'])(
  'answers about the selected record %s without substituting unrelated tasks',
  (id) => {
    const answer = query(
      createSeed(),
      { projectId: 'proj-alpha', role: 'Manager' },
      `Explain record ${id}`,
    );
    expect(answer.citations.some((c) => c.id === id)).toBe(true);
    expect(answer.answer).toContain(id);
    expect(answer.answer).not.toContain('TASK-102');
  },
);
it('never falls back to generic results for unavailable or restricted record IDs', () => {
  for (const id of ['DET-01', 'SRC-03', 'TASK-999']) {
    expect(
      query(
        createSeed(),
        { projectId: 'proj-alpha', role: 'Member' },
        `Explain record ${id} and deadlines`,
      ).status,
    ).toBe('Insufficient Evidence');
  }
});
it('restores search view shortcuts and an explicit Ask action', async () => {
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=command');
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Search workspace/ }));
  await user.type(screen.getByRole('combobox', { name: 'Find a record' }), 'Commitments');
  await user.keyboard('{Enter}');
  expect(window.location.hash).toContain('view=commitments');
  await user.click(screen.getByRole('button', { name: /Search workspace/ }));
  await user.type(screen.getByRole('combobox', { name: 'Find a record' }), 'Explain record EMP-01');
  await user.click(screen.getByRole('option', { name: /Ask company memory/ }));
  expect(screen.getByRole('region', { name: 'Ask company memory' })).toHaveTextContent('EMP-01');
});
it('exposes relationship inspection and scoped Ask without removing graph navigation', async () => {
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=graph');
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /^PROP-202/ }));
  const inspector = screen.getByRole('complementary', { name: 'Record relationships' });
  await user.click(within(inspector).getAllByRole('button', { name: /Inspect relationship/ })[0]);
  expect(within(inspector).getByText('Selected relationship')).toBeInTheDocument();
  await user.click(within(inspector).getByRole('button', { name: 'Ask about this record' }));
  expect(window.location.hash).toContain('section=ask');
  expect(screen.getByRole('region', { name: 'Ask company memory' })).toHaveTextContent('PROP-202');
});
