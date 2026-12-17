import {createMockConfig} from './playwright.base.config';

export default createMockConfig({
  testMatch: ['today.spec.ts'],
  outputDir: '../../.private/evidence/today-out',
});
