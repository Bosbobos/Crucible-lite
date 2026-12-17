import {createMockConfig} from './playwright.base.config';

export default createMockConfig({
  testMatch: ['atlas.spec.ts', 'reader.spec.ts', 'wheel-gesture.spec.ts', 'callouts.spec.ts', 'probability.spec.ts', 'tracks-contest.spec.ts'],
  outputDir: '../../.private/evidence/atlas',
});
