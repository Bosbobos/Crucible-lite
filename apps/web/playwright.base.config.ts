// Общая фабрика Playwright-конфигов для изолированных мок-прогонов веб-интерфейса.
import {defineConfig, type PlaywrightTestConfig} from '@playwright/test';
import base from './playwright.config';

export interface MockSuiteOptions {
  testMatch: string | string[];
  outputDir: string;
  port?: number;
  timeout?: number;
  allowEnvOrigin?: boolean;
}

export function createMockConfig({
  testMatch,
  outputDir,
  port = 4174,
  timeout,
  allowEnvOrigin = false,
}: MockSuiteOptions): PlaywrightTestConfig {
  const envOrigin = allowEnvOrigin ? process.env.CRUCIBLE_TEST_ORIGIN : undefined;
  const localUrl = `http://127.0.0.1:${port}`;
  return defineConfig(base, {
    testMatch,
    outputDir,
    ...(timeout !== undefined ? {timeout} : {}),
    use: {
      baseURL: envOrigin || localUrl,
      launchOptions: process.env.CRUCIBLE_TEST_BROWSER_EXECUTABLE
        ? {executablePath: process.env.CRUCIBLE_TEST_BROWSER_EXECUTABLE}
        : {},
    },
    webServer: envOrigin ? [] : {
      command: `npm run dev -- --port ${port} --strictPort`,
      url: localUrl,
      reuseExistingServer: !process.env.CI,
    },
  });
}
