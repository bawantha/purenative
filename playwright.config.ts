import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './apps/example/e2e',
  fullyParallel: true,
  use: {
    baseURL: 'http://127.0.0.1:8081',
    trace: 'retain-on-failure',
    ...(process.env.PLAYWRIGHT_BROWSER_CHANNEL ? { channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL } : {}),
  },
  webServer: {
    command: 'npm run web --workspace=@purenative/example -- --port 8081',
    url: 'http://127.0.0.1:8081',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { CI: '1', EXPO_NO_TELEMETRY: '1' },
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
});
