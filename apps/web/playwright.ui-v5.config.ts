import {defineConfig} from '@playwright/test';
import base from './playwright.reader.config';
export default defineConfig(base, {
  testMatch: ['atlas.spec.ts','v5-workspace.spec.ts','reader.spec.ts','wheel-gesture.spec.ts','callouts.spec.ts','probability.spec.ts','loadout.spec.ts','theory-notes.spec.ts'],
  outputDir: '../../.private/evidence/ui-v5/traces',
});
