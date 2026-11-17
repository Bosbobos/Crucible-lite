import {defineConfig} from '@playwright/test';
import base from './playwright.callouts.config';

export default defineConfig({
  ...base,
  testMatch: 'probability.spec.ts',
  timeout: 180000,
  outputDir: '../../.private/evidence/probability-browser',
  use: {...base.use, baseURL: process.env.CRUCIBLE_TEST_ORIGIN || 'http://127.0.0.1:4176'},
  webServer: process.env.CRUCIBLE_TEST_ORIGIN ? [] : {
    command: 'npm run dev -- --port 4176 --strictPort',
    url: 'http://127.0.0.1:4176',
    reuseExistingServer: !process.env.CI,
  },
});
