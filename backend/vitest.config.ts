import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    globalSetup: ['./test/setup/globalSetup.ts'],
    setupFiles: ['./test/setup/env.ts', './test/setup/cleanup.ts'],
    fileParallelism: false,
  },
});
