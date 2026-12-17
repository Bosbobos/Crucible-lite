import {createMockConfig} from './playwright.base.config';

export default createMockConfig({
  testMatch: ['side-quests.spec.ts'],
  outputDir: '../../.private/evidence/side-quests-out',
});
