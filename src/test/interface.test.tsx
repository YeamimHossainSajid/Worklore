import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});
async function enter() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getAllByRole('button', { name: /Enter Workspace/i })[0]);
  return user;
}
describe('workspace user journeys', () => {
  it('continues from approval to the updated task and a reviewed simulated message', async () => {
    const user = await enter();
    await user.click(screen.getByRole('button', { name: 'Review PROP-201' }));
    await user.click(screen.getByRole('button', { name: 'Approve revision 1' }));
    await user.click(screen.getByRole('button', { name: 'Open approved task' }));
    await user.click(screen.getByRole('button', { name: 'Draft current reminder' }));
    expect((screen.getByLabelText('Message') as HTMLTextAreaElement).value).toContain('2026-12-20');
    await user.click(screen.getByRole('button', { name: 'Mark reviewed' }));
    await user.click(screen.getByRole('button', { name: 'Simulate send' }));
    expect(screen.getByRole('status')).toHaveTextContent('No email was delivered');
    expect(screen.getByText('Attempt 1', { exact: false })).toBeVisible();
  });
  it('opens the precise search result and cited source, with accessible dialogs', async () => {
    const user = await enter();
    await user.click(screen.getByRole('button', { name: 'Search workspace' }));
    await user.type(screen.getByRole('combobox', { name: 'Find a record' }), 'PROP-201');
    await user.click(screen.getByRole('option', { name: /PROP-201.*Compliance/ }));
    let dialog = screen.getByRole('dialog', { name: 'Review proposal' });
    expect(within(dialog).getByText('2026-12-20')).toBeVisible();
    await user.click(within(dialog).getByRole('button', { name: 'Source: SRC-02' }));
    dialog = screen.getByRole('dialog', { name: 'Source details' });
    expect(
      within(dialog).getByText(/Moving the due date from December 18 to December 20/),
    ).toBeVisible();
    expect(window.location.hash).toContain('SRC-02');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('blocks approval while edits are unsaved and shows explicit cleared values', async () => {
    const user = await enter();
    await user.click(screen.getByRole('button', { name: /Review PROP-201/ }));
    const dialog = screen.getByRole('dialog', { name: 'Review proposal' });
    await user.click(within(dialog).getByRole('button', { name: 'Edit proposal' }));
    await user.clear(within(dialog).getByLabelText('Owner'));
    expect(within(dialog).getByRole('button', { name: /Approve revision/ })).toBeDisabled();
    await user.click(within(dialog).getByRole('button', { name: 'Save revision' }));
    expect(within(dialog).getByText('Cleared / missing')).toBeVisible();
    expect(within(dialog).getByRole('button', { name: /Approve revision/ })).toBeDisabled();
  });
  it('uses an empty state for Beta without sample leakage', async () => {
    const user = await enter();
    await user.click(screen.getByRole('combobox', { name: 'Project' }));
    await user.click(screen.getByRole('option', { name: 'Project Beta' }));
    expect(screen.getByText('Start with a source')).toBeVisible();
    expect(screen.queryByText(/Review PROP-201/)).not.toBeInTheDocument();
  });
  it('mobile navigation closes after selecting a destination', async () => {
    const user = await enter();
    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const navigation = screen.getByRole('dialog', { name: 'Workspace navigation' });
    await user.click(within(navigation).getByRole('button', { name: 'Sources' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Knowledge starts here.' })).toBeVisible();
  });
  it('rechecks a restricted deep link after role switching', async () => {
    const user = await enter();
    await user.click(screen.getByRole('combobox', { name: 'Preview role' }));
    await user.click(screen.getByRole('option', { name: 'Member' }));
    window.location.hash = '#/workspace?project=proj-alpha&tab=command&kind=alert&id=DET-01';
    fireEvent(window, new HashChangeEvent('hashchange'));
    expect(screen.getByText('This record is unavailable')).toBeVisible();
    expect(screen.queryByText(/BDT 100/)).not.toBeInTheDocument();
  });
});
