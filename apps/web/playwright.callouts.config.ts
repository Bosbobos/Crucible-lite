import {createMockConfig} from './playwright.base.config';

export default createMockConfig({
  testMatch: 'callouts.spec.ts',
  outputDir: '../../.private/evidence/callouts',
  port: 4175,
  allowEnvOrigin: true,
});
