import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import App from '../App';

beforeEach(() =>
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=command'),
);

it('opens the pending proposals and active commitments in their own persistent views', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(
    screen.getByRole('button', { name: /proposals awaiting review Review proposals/ }),
  );
  expect(window.location.hash).toContain('view=proposals');
  expect(window.location.hash).toContain('filter=pending');
  expect(screen.getByRole('button', { name: 'Proposals' })).toHaveClass('selected');
  await user.click(screen.getByRole('button', { name: 'Overview' }));
  await user.click(screen.getByRole('button', { name: /commitments still open View commitments/ }));
  expect(window.location.hash).toContain('view=commitments');
  expect(window.location.hash).toContain('filter=active');
  expect(screen.getByRole('button', { name: 'Commitments' })).toHaveClass('selected');
});

it('restores a direct work view and keeps it through nested evidence dialogs', async () => {
  window.history.replaceState(
    null,
    '',
    '/#/workspace?project=proj-alpha&tab=review&view=history&filter=rejected',
  );
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole('button', { name: 'Decision history' })).toHaveClass('selected');
  await user.click(screen.getAllByRole('button', { name: /View decision/ })[0]);
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  await user.keyboard('{Escape}');
  expect(window.location.hash).toContain('view=history');
  expect(window.location.hash).toContain('filter=rejected');
});

it('opens the existing meeting transcript form directly', async () => {
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=review');
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Add meeting notes' }));
  const dialog = screen.getByRole('dialog', { name: 'Add knowledge' });
  expect(within(dialog).getByRole('button', { name: /Meeting transcript/ })).toHaveClass(
    'selected',
  );
});
