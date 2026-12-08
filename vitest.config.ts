import { defineConfig } from 'vitest/config';

// Unit-Tests der reinen Konfigurator-Module (state, templates, prompt, export-svg).
// Die node:test-Dateien in tests/*.test.ts laufen weiter über `node --test`.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
