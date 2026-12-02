import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      'react-native': 'react-native-web',
      '@bawantharajapaksha/purenative': fileURLToPath(new URL('./packages/core/src/index.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['packages/core/tests/**/*.test.ts', 'apps/example/**/*.test.ts'],
    setupFiles: ['packages/core/tests/setup.ts'],
    clearMocks: true,
  },
});
