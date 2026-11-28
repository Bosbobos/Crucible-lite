import {defineConfig} from '@playwright/test';
import base from './playwright.reader.config';

export default defineConfig(base, {
  testMatch: ['today.spec.ts'],
  outputDir: '../../.private/evidence/today-out',
});
