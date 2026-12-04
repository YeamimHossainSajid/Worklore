import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { Badge } from '../ui/primitives';
import { createSeed } from '../domain/seed';
import { execute } from '../domain/commands';
import { STORAGE_KEY } from '../store/WorkloreContext';

beforeEach(() =>
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=people'),
);

describe('semantic work cues', () => {
  it('distinguishes progress, pending, completed and critical states without mislabeling history', () => {
    render(
      <>
        {[
          'In Progress',
          'Not Started',
          'Done',
          'Blocked',
          'Rejected History',
          'Ready to Send',
          'Outdated',
          'Outdated draft',
        ].map((s) => (
          <Badge key={s}>{s}</Badge>
        ))}
      </>,
    );
    expect(screen.getByText('In Progress')).toHaveClass('badge-progress');
    expect(screen.getByText('Not Started')).toHaveClass('badge-warn');
    expect(screen.getByText('Done')).toHaveClass('badge-good');
    expect(screen.getByText('Blocked')).toHaveClass('badge-danger');
    expect(screen.getByText('Rejected History')).toHaveClass('badge-neutral');
    expect(screen.getByText('Ready to Send')).toHaveClass('badge-warn');
    expect(screen.getByText('Outdated')).toHaveClass('badge-warn');
    expect(screen.getByText('Outdated draft')).toHaveClass('badge-warn');
  });
  it('keeps historical execution states neutral while retaining the recorded result', () => {
    window.history.replaceState(
      null,
      '',
      '/#/workspace?project=proj-alpha&tab=review&kind=proposal&id=PROP-204',
    );
    render(<App />);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Rejected', { exact: true })).toHaveClass('badge-neutral');
    expect(within(dialog).getByText('Blocked', { exact: true })).toHaveClass('badge-neutral');
  });
  it('finds people by department and exposes task states separately from task titles', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox', { name: 'Find a person' }), 'Platform');
    expect(screen.getByRole('heading', { name: 'Nadia Rahman' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Tariq Hasan' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'View work & history' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Done', { exact: true })).toHaveClass('badge-good');
    expect(within(dialog).getByText('In Progress', { exact: true })).toHaveClass('badge-progress');
    await user.click(within(dialog).getByRole('button', { name: /TASK-100.*Provision/ }));
    expect(screen.getByRole('dialog', { name: 'Approved task' })).toHaveTextContent('TASK-100');
  });
  it.each([
    'Commendation Email',
    '1-on-1 Check-In Invite',
    'Task Load Rebalance',
    'Reconciliation Email',
  ])('keeps %s editable and unsent', async (action) => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getAllByRole('button', { name: 'View work & history' })[0]);
    const button = screen.getByRole('button', { name: new RegExp(action) });
    expect(button.querySelector('small')?.textContent).toBeTruthy();
    await user.click(button);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('textbox', { name: 'Message' })).toBeVisible();
    expect(within(dialog).getByText('Draft', { exact: true })).toBeVisible();
    expect(within(dialog).getByRole('button', { name: 'Simulate send' })).toBeDisabled();
  });
});

describe('graph recovery and direct zoom', () => {
  it('zooms on wheel without scrolling the page and restores the full graph after isolation', async () => {
    window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=graph');
    render(<App />);
    const user = userEvent.setup();
    const canvas = screen.getByRole('region', { name: 'Graph canvas' });
    const wheel = new WheelEvent('wheel', {
      deltaY: -100,
      clientX: 200,
      clientY: 100,
      cancelable: true,
      bubbles: true,
    });
    fireEvent(canvas, wheel);
    expect(wheel.defaultPrevented).toBe(true);
    expect(screen.getByRole('button', { name: 'Reset graph zoom' })).not.toHaveTextContent('100%');
    await user.click(within(canvas).getByRole('button', { name: /PROP-201/ }));
    await user.click(screen.getByRole('button', { name: 'Isolate connections' }));
    expect(within(canvas).queryByRole('button', { name: /OUT-01/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset view' }));
    expect(
      screen.queryByRole('complementary', { name: 'Record relationships' }),
    ).not.toBeInTheDocument();
    expect(within(canvas).getByRole('button', { name: /OUT-01/ })).toBeVisible();
    expect(screen.getByRole('button', { name: 'All records' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(canvas.querySelector('[aria-pressed="true"]')).toBeNull();
  });
});

describe('landing workflow examples', () => {
  it('explains unavailable examples after source removal without resetting the workspace', async () => {
    const state = execute(
      createSeed(),
      { projectId: 'proj-alpha', role: 'Manager' },
      { type: 'removeSource', id: 'SRC-02' },
    ).state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.history.replaceState(null, '', '/#/');
    render(<App />);
    const user = userEvent.setup();
    for (const name of ['Change a deadline', 'Resolve a missing owner', 'Handle a changed task']) {
      await user.click(screen.getByRole('button', { name }));
      const example = screen.getByRole('region', { name: 'Workflow example' });
      expect(within(example).getByRole('button', { name: 'Explore this example' })).toBeDisabled();
      expect(within(example).getByText(/record is unavailable/i)).toBeVisible();
    }
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(state));
  });
  it.each([
    ['Change a deadline', 'PROP-201'],
    ['Resolve a missing owner', 'PROP-202'],
    ['Handle a changed task', 'DEC-003'],
  ])('opens the existing %s example without executing it', async (name, id) => {
    window.history.replaceState(null, '', '/#/');
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name }));
    const workspaceBeforeOpening = localStorage.getItem('worklore_workspace_v4');
    const example = screen.getByRole('region', { name: 'Workflow example' });
    expect(within(example).getByText('You')).toBeVisible();
    expect(within(example).getByText('Worklore')).toBeVisible();
    expect(within(example).getByText('Outcome')).toBeVisible();
    expect(within(example).getByText('Example starting state')).toBeVisible();
    await user.click(within(example).getByRole('button', { name: /Explore this example/ }));
    expect(screen.getByRole('dialog')).toHaveTextContent(id);
    expect(localStorage.getItem('worklore_workspace_v4')).toBe(workspaceBeforeOpening);
  });
});
