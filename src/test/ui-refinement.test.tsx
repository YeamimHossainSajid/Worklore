import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

beforeEach(() =>
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=command'),
);
describe('refined workspace interactions', () => {
  it('offers themed owner suggestions while preserving free entry and dialog Escape behavior', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Review PROP-201' }));
    await user.click(screen.getByRole('button', { name: 'Edit proposal' }));
    const owner = screen.getByRole('combobox', { name: 'Owner' });
    await user.clear(owner);
    await user.keyboard('{ArrowUp}{Enter}');
    expect(owner).toHaveValue('Elena Vance');
    await user.clear(owner);
    await user.type(owner, 'Tariq');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(owner).toHaveValue('Tariq Hasan');
    await user.clear(owner);
    await user.type(owner, 'New colleague');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(owner).toHaveValue('New colleague');
    await user.clear(owner);
    expect(owner).toHaveValue('');
    await user.keyboard('{Escape}{Escape}');
  });
  it('keeps keyboard focus visible when isolating an unconnected record in the maximized graph', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Knowledge graph' }));
    await user.click(screen.getByRole('button', { name: 'Maximize graph' }));
    await user.click(screen.getByRole('combobox', { name: 'Browse graph records' }));
    await user.click(screen.getByRole('option', { name: /SRC-04/ }));
    await user.click(screen.getByRole('button', { name: 'Isolate connections' }));
    expect(screen.getByRole('button', { name: 'Show full view' })).toHaveFocus();
    screen.getByRole('button', { name: 'Open record' }).focus();
    await user.keyboard('{Tab}');
    expect(screen.getByRole('button', { name: 'All records' })).toHaveFocus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('button', { name: 'Open record' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Close inspector' }));
    expect(screen.getByRole('button', { name: 'Show inspector' })).toHaveFocus();
  });
  it('isolates a decision and its direct connections, then restores every record', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Knowledge graph' }));
    await user.click(screen.getByRole('button', { name: /PROP-201.*Finalize Q4/ }));
    await user.click(screen.getByRole('button', { name: 'Isolate connections' }));
    const canvas = screen.getByRole('region', { name: 'Graph canvas' });
    expect(within(canvas).getByRole('button', { name: /SRC-02/ })).toBeVisible();
    expect(within(canvas).queryByRole('button', { name: /OUT-01/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show full view' }));
    expect(within(canvas).getByRole('button', { name: /OUT-01/ })).toBeVisible();
  });
  it('maximizes, restores and minimizes the graph without losing record navigation', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Knowledge graph' }));
    await user.click(screen.getByRole('button', { name: 'Maximize graph' }));
    expect(screen.getByRole('button', { name: 'Restore graph size' })).toBeVisible();
    screen.getByRole('button', { name: 'Fit all records' }).focus();
    await user.keyboard('{Tab}');
    expect(screen.getByRole('button', { name: 'All records' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Maximize graph' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Minimize graph' }));
    expect(screen.queryByRole('region', { name: 'Graph canvas' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Expand graph' }));
    await user.click(screen.getByRole('button', { name: 'Fit all records' }));
    await user.click(screen.getByRole('combobox', { name: 'Browse graph records' }));
    await user.click(screen.getByRole('option', { name: /SRC-01/ }));
    expect(screen.getByRole('button', { name: 'Reset graph zoom' })).toHaveTextContent('100%');
    await user.click(screen.getByRole('button', { name: 'Open record' }));
    expect(screen.getByRole('dialog', { name: 'Source details' })).toHaveTextContent('SRC-01');
    await user.keyboard('{Escape}');
  });
  it('keeps navigation accessible when collapsed and separates settings from account', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Knowledge graph' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Account' }));
    expect(screen.getByRole('dialog', { name: 'Account' })).toHaveTextContent(
      'No account or sign-in is connected',
    );
    await user.keyboard('{Escape}');
  });
  it('focuses keyboard search, moves between matches and opens the selected record', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.keyboard('{Control>}k{/Control}');
    const search = screen.getByRole('combobox', { name: 'Find a record' });
    expect(search).toHaveFocus();
    await user.type(search, 'SRC-0');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('dialog')).toHaveTextContent('SRC-02');
    expect(screen.queryByRole('dialog', { name: 'Search workspace' })).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
  });
  it('clears prior search after changing to an empty project', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Search workspace' }));
    await user.type(screen.getByRole('combobox', { name: 'Find a record' }), 'SRC-01');
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('combobox', { name: 'Project' }));
    await user.click(screen.getByRole('option', { name: 'Project Beta' }));
    await user.click(screen.getByRole('button', { name: 'Search workspace' }));
    expect(screen.getByRole('combobox', { name: 'Find a record' })).toHaveValue('');
    expect(screen.getByText('No matching records')).toBeVisible();
    await user.keyboard('{Escape}');
  });
  it('offers a themed project listbox with keyboard selection and return focus', async () => {
    render(<App />);
    const user = userEvent.setup();
    const trigger = screen.getByRole('combobox', { name: 'Project' });
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeVisible();
    await user.keyboard('{End}{Enter}');
    expect(screen.getByText('Start with a source')).toBeVisible();
    expect(trigger).toHaveFocus();
    await user.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
  it('selects task status inside the proposal editor without closing the dialog', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Review PROP-201' }));
    await user.click(screen.getByRole('button', { name: 'Edit proposal' }));
    const dialog = screen.getByRole('dialog');
    const status = within(dialog).getByRole('combobox', { name: 'Status' });
    status.focus();
    await user.keyboard('{ArrowDown}');
    await user.click(screen.getByRole('option', { name: 'Blocked' }));
    expect(dialog).toBeVisible();
    expect(status).toHaveTextContent('Blocked');
    await user.click(screen.getByRole('button', { name: 'Save revision' }));
    expect(within(dialog).getByText('Blocked')).toBeVisible();
  });
});
