import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
window.scrollTo = () => {};
// jsdom has no layout or pointer capture; the browser supplies these to Radix.
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;
Element.prototype.setPointerCapture = () => {};
Element.prototype.releasePointerCapture = () => {};
beforeEach(() => localStorage.clear());
afterEach(cleanup);
