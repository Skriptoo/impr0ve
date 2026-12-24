import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: ['./test/globalSetup.ts'],
    setupFiles: ['./test/env.ts', './test/cleanup.ts'],
    fileParallelism: false,
  },
});
