import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import App from '../App';

it('shows evidence, owner, changes and all three state tracks together for pending proposals', () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=review&view=proposals&filter=pending',
  );
  render(<App />);
  const table = screen.getByRole('table');
  expect(table).toHaveTextContent('Nadia Rahman');
  expect(table).toHaveTextContent('2026-12-18');
  expect(table).toHaveTextContent('2026-12-20');
  expect(table).toHaveTextContent('Review');
  expect(table).toHaveTextContent('Execution');
  expect(table).toHaveTextContent('Validity');
  expect(within(table).getAllByRole('button', { name: 'SRC-02' }).length).toBeGreaterThan(0);
  expect(table).not.toHaveTextContent('DEC-003');
});

it('filters active commitments and keeps external progress and reference visible', async () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=review&view=commitments&filter=active',
  );
  const user = userEvent.setup();
  render(<App />);
  const table = screen.getByRole('table');
  expect(table).not.toHaveTextContent('TASK-100');
  expect(table).toHaveTextContent('External progress');
  expect(table).toHaveTextContent('Simulation');
  await user.click(screen.getByRole('button', { name: 'All commitments' }));
  expect(table).toHaveTextContent('TASK-100');
});

it('filters the immutable decision history by rejected and superseded outcomes', async () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=review&view=history&filter=rejected',
  );
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole('table')).toHaveTextContent('Rejected History');
  expect(screen.getByRole('table')).not.toHaveTextContent('DEC-003');
  await user.click(screen.getByRole('button', { name: 'Superseded' }));
  expect(screen.getByRole('table')).not.toHaveTextContent('Rejected History');
});
