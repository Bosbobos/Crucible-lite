import {defineConfig} from '@playwright/test';
import base from './playwright.reader.config';

export default defineConfig(base, {
  testMatch: ['atlas.spec.ts','reader.spec.ts','wheel-gesture.spec.ts','callouts.spec.ts','probability.spec.ts'],
  outputDir: '../../.private/evidence/atlas',
});
