import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

let width = 0;
let height = 0;
let resize: () => void;

beforeEach(() => {
  width = 0;
  height = 0;
  resize = () => {};
  window.history.replaceState(null, '', '/#/workspace?project=proj-alpha&tab=graph');
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('graph-viewport') ? width : 0;
  });
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('graph-viewport') ? height : 0;
  });
  // jsdom has no layout; only the browser's measurement boundary is substituted.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function measure(w: number, h: number) {
  act(() => {
    width = w;
    height = h;
    resize();
  });
}

function expectRecordsInsideCanvas() {
  const plane = document.querySelector<HTMLElement>('.graph-plane')!;
  const values = plane.style.transform.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/g)!.map(Number);
  const [x, y, scale] = values;
  expect(scale).toBeGreaterThan(0);
  for (const node of document.querySelectorAll<HTMLElement>('.map-node')) {
    const left = x + parseFloat(node.style.left) * scale;
    const top = y + parseFloat(node.style.top) * scale;
    expect(left).toBeGreaterThanOrEqual(19);
    expect(top).toBeGreaterThanOrEqual(57);
    expect(left + parseFloat(node.style.width) * scale).toBeLessThanOrEqual(width - 19);
    expect(top + parseFloat(node.style.height) * scale).toBeLessThanOrEqual(height - 79);
  }
}

describe('initial graph framing', () => {
  it('keeps the overview fitted when the already-active view is clicked again', () => {
    render(<App />);
    measure(1000, 600);
    fireEvent.click(screen.getByRole('button', { name: 'All records' }));
    expectRecordsInsideCanvas();
  });
  it('fits every record after the first real measurement and keeps the overview fitted on resize', () => {
    render(<App />);
    measure(1000, 600);
    expectRecordsInsideCanvas();
    measure(1300, 700);
    expectRecordsInsideCanvas();
  });

  it('preserves manual navigation on resize and allows Reset to restore the fitted overview', () => {
    render(<App />);
    measure(1000, 600);
    const canvas = screen.getByRole('region', { name: 'Graph canvas' });
    fireEvent.keyDown(canvas, { key: 'ArrowLeft' });
    const before = document.querySelector<HTMLElement>('.graph-plane')!.style.transform;
    measure(1100, 650);
    expect(document.querySelector<HTMLElement>('.graph-plane')!.style.transform).toBe(before);
    fireEvent.click(screen.getByRole('button', { name: 'Reset view' }));
    expectRecordsInsideCanvas();
  });
});
