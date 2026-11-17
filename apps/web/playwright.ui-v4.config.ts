import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig(base,{
 globalSetup:'./e2e/ui-v4-auth-setup.ts',
 testMatch:['ui-v4.spec.ts','loadout.spec.ts','character.spec.ts','workflow.spec.ts','storage.spec.ts'],outputDir:'../../.private/evidence/ui-v4/traces',
 use:{storageState:'../../.private/evidence/ui-v4/auth-state.json',baseURL:'http://127.0.0.1:4175',viewport:{width:1280,height:800},trace:'on',launchOptions:{executablePath:process.env.CRUCIBLE_TEST_BROWSER_EXECUTABLE||'/Applications/Chromium.app/Contents/MacOS/Chromium'}},
 webServer:{command:'CHOKIDAR_USEPOLLING=true CRUCIBLE_DEV_API=http://127.0.0.1:28083 npm run dev -- --port 4175 --strictPort',url:'http://127.0.0.1:4175',reuseExistingServer:!process.env.CI},
});
