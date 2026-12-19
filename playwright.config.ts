import { defineConfig, devices } from '@playwright/test';

// Ports of their own, so the tests run with `pnpm dev` open.
const WEB = 'http://localhost:15274';
const API = 'http://localhost:18181';

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: WEB, contextOptions: { reducedMotion: 'reduce' } },
  // The widths of FND-02.13: entry-level Android, common iPhone and computer.
  projects: [
    { name: '360px', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 } } },
    { name: '390px', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
    { name: '1280px', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    {
      name: 'api',
      command: 'node tests/e2e/api.ts',
      url: `${API}/health`,
      env: { API_PORT: new URL(API).port, CORS_ORIGINS: WEB },
    },
    {
      name: 'web',
      // The app as it is published. Its folder is not `dist`, which the gate rewrites at the same time.
      command: `pnpm run build --outDir node_modules/.e2e && pnpm exec vite preview --outDir node_modules/.e2e --port ${new URL(WEB).port} --strictPort`,
      cwd: 'apps/web',
      url: WEB,
      env: { VITE_API_URL: API },
    },
  ],
});
