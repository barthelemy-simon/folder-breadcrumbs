import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The `obsidian` package only holds types: the tests use a small stand-in.
export default defineConfig({
    test: {
        include: ['tests/**/*.test.ts'],
        alias: { obsidian: fileURLToPath(new URL('./tests/obsidian.ts', import.meta.url)) },
    },
});
