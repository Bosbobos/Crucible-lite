import {createMockConfig} from './playwright.base.config';

export default createMockConfig({
  testMatch: 'probability.spec.ts',
  outputDir: '../../.private/evidence/probability-browser',
  port: 4176,
  timeout: 180000,
  allowEnvOrigin: true,
});
