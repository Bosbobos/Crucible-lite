// Изолированная проверка интерфейса: только синтетические ответы API, без входа и БД.
import {createMockConfig} from './playwright.base.config';

export default createMockConfig({
  testMatch: ['reader.spec.ts', 'wheel-gesture.spec.ts', 'curriculum.spec.ts', 'desk-navigation.spec.ts', 'review.spec.ts', 'numeric-parts.spec.ts', 'life.spec.ts', 'mobile.spec.ts'],
  outputDir: '../../.private/evidence/reader',
});
