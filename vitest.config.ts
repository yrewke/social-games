import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { exclude: ['native/**', '**/node_modules/**'] } });
