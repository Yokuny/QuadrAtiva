import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// The router scrolls to the top on every navigation, and jsdom has no scroll.
vi.stubGlobal('scrollTo', () => {});

// Vitest runs without globals, so Testing Library cannot register this by itself.
afterEach(cleanup);
