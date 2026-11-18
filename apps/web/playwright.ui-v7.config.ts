import {defineConfig} from '@playwright/test';
import base from './playwright.reader.config';

export default defineConfig(base, {
  testMatch: ['identity.spec.ts','atlas.spec.ts','v5-workspace.spec.ts','reader.spec.ts','loadout.spec.ts','wheel-gesture.spec.ts','callouts.spec.ts','probability.spec.ts'],
  outputDir: '../../.private/evidence/ui-v7/traces',
});
