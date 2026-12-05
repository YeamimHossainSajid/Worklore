import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

beforeEach(() =>
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=command'),
);

describe('Overview risk navigation', () => {
  it.each([
    /^\d+ proposals awaiting review Review proposals$/,
    /^\d+ commitments still open View commitments$/,
    /^\d+ risk signals to look into Inspect risks$/,
    /^\d+ sources with readable text Browse sources$/,
  ])('exposes the visible metric message for voice control: %s', (name) => {
    render(<App />);
    expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });

  it.each(['pointer', 'keyboard'])('opens the risk list with %s activation', async (input) => {
    render(<App />);
    const user = userEvent.setup();
    const metric = screen.getByRole('button', { name: /risk signals/ });
    if (input === 'pointer') await user.click(metric);
    else {
      metric.focus();
      await user.keyboard('{Enter}');
    }

    const risks = screen.getByRole('region', { name: 'Risk signals' });
    expect(risks).toHaveFocus();
    await user.keyboard('{Tab}');
    expect(
      within(risks).getByRole('button', { name: 'BDT 100 Unapproved Petty Cash Discrepancy' }),
    ).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toHaveTextContent('BDT 100');
    await user.keyboard('{Escape}');
  });

  it('does not offer an inactive link when the project has no risks', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('combobox', { name: 'Project' }));
    await user.click(screen.getByRole('option', { name: 'Project Beta' }));
    const metric = screen.getByRole('button', { name: /risk signals/ });
    expect(metric).toBeDisabled();
    expect(metric).toHaveTextContent('No open signals');
    expect(metric).not.toHaveTextContent('View records');
  });
});
