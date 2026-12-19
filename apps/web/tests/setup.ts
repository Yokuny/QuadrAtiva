import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// The router scrolls to the top on every navigation, and jsdom has no scroll.
vi.stubGlobal('scrollTo', () => {});

// Vitest runs without globals, so Testing Library cannot register this by itself.
afterEach(cleanup);

// jsdom has the <dialog> element without its methods. In the browser, Esc closes it through the same `close` event.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close() {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event('close'));
};
