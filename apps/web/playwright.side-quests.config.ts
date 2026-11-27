import {defineConfig} from '@playwright/test';
import base from './playwright.reader.config';

export default defineConfig(base, {
  testMatch: ['side-quests.spec.ts'],
  outputDir: '../../.private/evidence/side-quests-out',
});
