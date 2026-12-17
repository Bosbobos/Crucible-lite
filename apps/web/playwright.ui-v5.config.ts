import {createMockConfig} from './playwright.base.config';

export default createMockConfig({
  testMatch: ['atlas.spec.ts', 'v5-workspace.spec.ts', 'reader.spec.ts', 'wheel-gesture.spec.ts', 'callouts.spec.ts', 'probability.spec.ts', 'loadout.spec.ts', 'theory-notes.spec.ts', 'motion-events.spec.ts'],
  outputDir: '../../.private/evidence/ui-v5/traces',
});
