import { defineConfig } from 'vitest/config';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.js'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      include: ['src/game/**/*.js']
    }
  },
  resolve: {
    alias: [
      {
        find: /^(\.\.\/){2}src\/game\/(.*)$/,
        replacement: resolve(__dirname, 'src/game/$2')
      }
    ]
  },
  root: __dirname
});