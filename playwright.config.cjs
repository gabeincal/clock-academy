// End-to-end tests: npm run test:e2e
// First time on a Mac: npx playwright install chromium
const { defineConfig } = require('@playwright/test');

const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
const device = (width, height, extra = {}) => ({
  viewport: { width, height },
  isMobile: true,
  hasTouch: true,
  launchOptions,
  ...extra,
});

module.exports = defineConfig({
  testDir: 'tests/e2e',
  timeout: 120000,
  use: { baseURL: 'http://localhost:4173' },
  webServer: {
    command: 'node tests/serve.cjs 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'iphone', use: device(390, 844) },
    { name: 'ipad', use: device(820, 1180) },
    { name: 'iphone-dark', use: device(390, 844, { colorScheme: 'dark' }) },
  ],
});
